import { Op } from 'sequelize';
import { Venta } from '../modelo/ventaModelo.js';
import { Producto } from '../modelo/productoModelo.js';
import { Cotizacion } from '../modelo/cotizacionModelo.js';
import { seguro } from '../middleware/manejoErrores.js';
import { registrarActividad } from '../utilidades/bitacora.js';
import { inicioPeriodo } from '../utilidades/periodos.js';

const periodoDe = (q) => (['dia', 'semana', 'mes'].includes(q) ? q : 'todos');

// Historial de ventas por periodo + totales + comparación a medida / directa
export const listarVentas = seguro('Error al obtener las ventas', async (req, res) => {
    const periodo = periodoDe(req.query.periodo);
    const where = {};
    const desde = inicioPeriodo(periodo);
    if (desde) where.fecha = { [Op.gte]: desde };

    const ventas = await Venta.findAll({ where, order: [['fecha', 'DESC']], raw: true });

    const validas = ventas.filter(v => v.estado);
    const suma = (arr) => arr.reduce((s, v) => s + Number(v.total), 0);
    const aMedida = validas.filter(v => v.tipo === 'a_medida');
    const directas = validas.filter(v => v.tipo === 'directa');

    res.json({
        periodo,
        ventas,
        resumen: {
            cantidad: validas.length,
            ingresosTotales: suma(validas),
            aMedida: { cantidad: aMedida.length, total: suma(aMedida) },
            directas: { cantidad: directas.length, total: suma(directas) }
        }
    });
});

// Venta directa (en tienda, sin pedido a medida)
export const crearVentaDirecta = seguro('Error al registrar la venta', async (req, res) => {
    const producto = await Producto.findByPk(req.body.producto_id);
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });

    const cantidad = parseInt(req.body.cantidad) || 1;
    const total = req.body.total !== undefined && req.body.total !== ''
        ? parseFloat(req.body.total)
        : parseFloat(producto.precio_base) * cantidad;

    const venta = await Venta.create({
        tipo: 'directa', producto_id: producto.id, cantidad, total,
        descripcion: `Venta directa - ${producto.nombre}`
    });
    await registrarActividad(req, 'crear', 'ventas', venta.id, `${venta.descripcion} - Bs ${venta.total}`);
    res.status(201).json(venta);
});

// Anular / restaurar (eliminación lógica). Las ventas a medida dependen del estado del pedido.
export const anularVenta = seguro('Error al anular la venta', async (req, res) => {
    const venta = await Venta.findByPk(req.params.id);
    if (!venta) return res.status(404).json({ mensaje: 'Venta no encontrada' });
    if (venta.tipo === 'a_medida') {
        return res.status(400).json({ mensaje: 'Las ventas a medida se gestionan cambiando el estado del pedido' });
    }
    await venta.update({ estado: !venta.estado });
    await registrarActividad(req, venta.estado ? 'restaurar' : 'anular', 'ventas', venta.id, venta.descripcion);
    res.json({ mensaje: venta.estado ? 'Venta restaurada' : 'Venta anulada', estado: venta.estado });
});

// Reportes: telas más solicitadas (de los pedidos no cancelados)
export const telasMasSolicitadas = seguro('Error al obtener el reporte de telas', async (req, res) => {
    const periodo = periodoDe(req.query.periodo);
    const where = { estado: { [Op.ne]: 'cancelado' } };
    const desde = inicioPeriodo(periodo);
    if (desde) where.fecha = { [Op.gte]: desde };

    const cotizaciones = await Cotizacion.findAll({ where, raw: true });
    const productos = await Producto.findAll({ attributes: ['id', 'tipo_tela'], raw: true });
    const tela = Object.fromEntries(productos.map(p => [p.id, p.tipo_tela]));

    const conteo = {};
    cotizaciones.forEach(c => {
        const t = tela[c.producto_id] || 'Sin definir';
        conteo[t] = conteo[t] || { tela: t, pedidos: 0, metros: 0 };
        conteo[t].pedidos += 1;
        conteo[t].metros += c.metros;
    });
    res.json({ periodo, telas: Object.values(conteo).sort((a, b) => b.pedidos - a.pedidos) });
});
