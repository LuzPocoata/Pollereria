import { Op } from 'sequelize';
import { Cotizacion } from '../modelo/cotizacionModelo.js';
import { Producto } from '../modelo/productoModelo.js';
import { Usuario } from '../modelo/usuarioModelo.js';
import { Venta } from '../modelo/ventaModelo.js';
import { Configuracion } from '../modelo/configuracionModelo.js';
import { sequelize } from '../config/bd.js';
import { seguro } from '../middleware/manejoErrores.js';
import { registrarActividad } from '../utilidades/bitacora.js';
import { inicioPeriodo, limiteSemanal } from '../utilidades/periodos.js';

export const ESTADOS = ['pendiente', 'en_proceso', 'entregado', 'cancelado'];

// Cuenta los pedidos de la semana que ocupan cupo (los cancelados no cuentan)
const pedidosDeLaSemana = () => Cotizacion.count({
    where: { fecha: { [Op.gte]: inicioPeriodo('semana') }, estado: { [Op.ne]: 'cancelado' } }
});

const calcularTotal = (producto, metros, vastas, adornos) => {
    let total = parseFloat(producto.precio_base);
    const precioMetro = parseFloat(producto.precio_metro) || 0;
    const precioVasta = parseFloat(producto.precio_vasta) || 0;
    if (metros > 6) total += (metros - 6) * precioMetro;
    if (vastas > 10) total += Math.floor((vastas - 10) / 5) * precioVasta;
    if (adornos > 0) total += adornos * ((metros === 6 || metros === 7) ? 20 : 25);
    return total;
};

// ---------- CLIENTE: crear pedido (ya confirmado en el resumen) ----------
export const crearCotizacion = seguro('Error al crear el pedido', async (req, res) => {
    const { producto_id, alto_falda, cintura } = req.body;
    const metros = parseInt(req.body.metros);
    const vastas = parseInt(req.body.vastas);
    const adornos = parseInt(req.body.cantidad_adornos) || 0;

    const producto = await Producto.findByPk(producto_id);
    if (!producto || !producto.estado) return res.status(404).json({ mensaje: 'Producto no disponible' });

    // Límite semanal de pedidos configurado por el dueño
    const [limite, usados] = await Promise.all([limiteSemanal(), pedidosDeLaSemana()]);
    if (usados >= limite) {
        return res.status(409).json({
            mensaje: 'Por ahora no podemos aceptar más pedidos esta semana (límite alcanzado). Vuelve a intentarlo la próxima semana.'
        });
    }

    const cotizacion = await Cotizacion.create({
        usuario_id: req.usuario.id,
        producto_id,
        metros, vastas,
        alto_falda: parseFloat(alto_falda),
        cintura: parseFloat(cintura),
        cantidad_adornos: adornos,
        total: calcularTotal(producto, metros, vastas, adornos),
        estado: 'pendiente'
    });
    await registrarActividad(req, 'crear', 'cotizaciones', cotizacion.id, `Pedido de Bs ${cotizacion.total}`);
    res.status(201).json({ mensaje: 'Pedido enviado', cotizacion });
});

// ---------- CLIENTE: historial de sus pedidos ----------
export const obtCotizacionesPorUsuario = seguro('Error al obtener pedidos', async (req, res) => {
    const cotizaciones = await Cotizacion.findAll({ where: { usuario_id: req.usuario.id }, order: [['fecha', 'DESC']], raw: true });
    const productos = await Producto.findAll({ attributes: ['id', 'nombre', 'tipo_tela', 'color_tela'], raw: true });
    const mapa = Object.fromEntries(productos.map(p => [p.id, p]));
    res.json(cotizaciones.map(c => ({
        ...c,
        productoNombre: mapa[c.producto_id]?.nombre || 'Producto',
        tipoTela: mapa[c.producto_id]?.tipo_tela || ''
    })));
});

// ---------- CLIENTE: cancelar su pedido mientras esté pendiente ----------
export const cancelarCotizacion = seguro('Error al cancelar el pedido', async (req, res) => {
    const cotizacion = await Cotizacion.findByPk(req.params.id);
    if (!cotizacion) return res.status(404).json({ mensaje: 'Pedido no encontrado' });
    if (cotizacion.usuario_id !== req.usuario.id) return res.status(403).json({ mensaje: 'No autorizado' });
    if (cotizacion.estado !== 'pendiente') return res.status(400).json({ mensaje: 'Solo se pueden cancelar pedidos pendientes' });
    await cotizacion.update({ estado: 'cancelado' });
    await registrarActividad(req, 'cancelar', 'cotizaciones', cotizacion.id, `Pedido #${cotizacion.id} cancelado por la clienta`);
    res.json({ mensaje: 'Pedido cancelado', cotizacion });
});

// ---------- DUEÑO: lista de pedidos filtrable por periodo (dia | semana | mes | todos) ----------
export const obtTodasCotizacionesDueno = seguro('Error al obtener los pedidos de los clientes', async (req, res) => {
    const periodo = ['dia', 'semana', 'mes'].includes(req.query.periodo) ? req.query.periodo : 'todos';
    const where = {};
    const desde = inicioPeriodo(periodo);
    if (desde) where.fecha = { [Op.gte]: desde };
    if (ESTADOS.includes(req.query.estado)) where.estado = req.query.estado;

    const cotizaciones = await Cotizacion.findAll({ where, order: [['fecha', 'DESC']], raw: true });
    const usuarios = await Usuario.findAll({ attributes: ['id', 'nombre', 'email', 'celular'], raw: true });
    const productos = await Producto.findAll({ attributes: ['id', 'nombre', 'tipo_tela'], raw: true });
    const um = Object.fromEntries(usuarios.map(u => [u.id, u]));
    const pm = Object.fromEntries(productos.map(p => [p.id, p]));

    res.json(cotizaciones.map(c => ({
        ...c,
        clienteNombre: um[c.usuario_id]?.nombre || 'Cliente desconocido',
        clienteEmail: um[c.usuario_id]?.email || '',
        clienteCelular: um[c.usuario_id]?.celular || '',
        productoNombre: pm[c.producto_id]?.nombre || 'Producto',
        tipoTela: pm[c.producto_id]?.tipo_tela || ''
    })));
});

// ---------- DUEÑO: cambiar estado (si se entrega, se registra la venta a medida) ----------
export const actualizarEstadoCotizacion = seguro('Error al actualizar el estado', async (req, res) => {
    const { estado } = req.body;
    if (!ESTADOS.includes(estado)) return res.status(400).json({ mensaje: 'Estado inválido' });

    const cotizacion = await Cotizacion.findByPk(req.params.id);
    if (!cotizacion) return res.status(404).json({ mensaje: 'Pedido no encontrado' });

    await cotizacion.update({ estado });
    await registrarActividad(req, 'cambiar_estado', 'cotizaciones', cotizacion.id, `Pedido #${cotizacion.id} → ${estado}`);

    const venta = await Venta.findOne({ where: { cotizacion_id: cotizacion.id } });
    if (estado === 'entregado') {
        if (venta) await venta.update({ estado: true });
        else {
            const producto = await Producto.findByPk(cotizacion.producto_id);
            await Venta.create({
                tipo: 'a_medida',
                cotizacion_id: cotizacion.id,
                producto_id: cotizacion.producto_id,
                descripcion: `Pedido #${cotizacion.id} - ${producto?.nombre || 'Pollera a medida'}`,
                cantidad: 1,
                total: cotizacion.total
            });
        }
    } else if (venta) {
        await venta.update({ estado: false }); // ya no está entregado: la venta se anula
    }
    res.json({ mensaje: 'Estado actualizado', cotizacion });
});

// ---------- DUEÑO: contador y límite semanal ----------
export const resumenSemanal = seguro('Error al obtener el resumen semanal', async (req, res) => {
    const [limite, usados] = await Promise.all([limiteSemanal(), pedidosDeLaSemana()]);
    res.json({ limite, usados, restantes: Math.max(limite - usados, 0), alcanzado: usados >= limite });
});

export const configurarLimite = seguro('Error al guardar el límite', async (req, res) => {
    const limite = parseInt(req.body.limite);
    await Configuracion.upsert({ clave: 'limite_semanal', valor: String(limite) });
    await registrarActividad(req, 'editar', 'configuracion', null, `Límite semanal = ${limite}`);
    res.json({ mensaje: 'Límite semanal actualizado', limite });
});

// ---------- DUEÑO: estadísticas (gráficos) ----------
export const obtenerEstadisticas = seguro('Error al obtener estadísticas', async (req, res) => {
    const estadosRaw = await Cotizacion.findAll({
        attributes: ['estado', [sequelize.fn('COUNT', sequelize.col('id')), 'cantidad']],
        group: ['estado'], raw: true
    });
    const cotizaciones = await Cotizacion.findAll({ where: { estado: { [Op.ne]: 'cancelado' } }, raw: true });
    const productos = await Producto.findAll({ raw: true });

    const conteoTelas = {};
    cotizaciones.forEach(cot => {
        const prod = productos.find(p => p.id === cot.producto_id);
        if (prod?.tipo_tela) conteoTelas[prod.tipo_tela] = (conteoTelas[prod.tipo_tela] || 0) + 1;
    });

    res.json({
        pedidosPorEstado: estadosRaw.map(e => ({ ...e, cantidad: Number(e.cantidad) })),
        telasMasCotizadas: Object.entries(conteoTelas).map(([tela, cantidad]) => ({ tela, cantidad }))
            .sort((a, b) => b.cantidad - a.cantidad)
    });
});
