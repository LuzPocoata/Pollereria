import { Cotizacion } from '../modelo/cotizacionModelo.js';
import { Producto } from '../modelo/productoModelo.js';
import PDFDocument from 'pdfkit';
import { sequelize } from '../config/bd.js';
import { Usuario } from '../modelo/usuarioModelo.js';

// ==========================================
// CREAR COTIZACIÓN (Cliente)
// ==========================================
export const crearCotizacion = async (req, res) => {
    const { producto_id, metros, vastas, alto_falda, cintura, cantidad_adornos } = req.body;
    
    try {
        const producto = await Producto.findByPk(producto_id);
        if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });

        let total = parseFloat(producto.precio_base);
        let metrosNum = parseInt(metros);
        let vastasNum = parseInt(vastas);
        let adornosNum = parseInt(cantidad_adornos) || 0;

        let precioMetro = parseFloat(producto.precio_metro) || 0;
        let precioVasta = parseFloat(producto.precio_vasta) || 0;

        // 1. Sumar metros extra (si pasa de 6)
        if (metrosNum > 6) {
            total += (metrosNum - 6) * precioMetro;
        }

        // 2. Sumar vastas extra (por cada bloque de 5 a partir de 10)
        if (vastasNum > 10) {
            let bloquesExtra = Math.floor((vastasNum - 10) / 5);
            total += bloquesExtra * precioVasta;
        }

        // 3. Sumar adornos
        if (adornosNum > 0) {
            let costoAdorno = (metrosNum === 6 || metrosNum === 7) ? 20 : 25;
            total += (adornosNum * costoAdorno);
        }

        // Creamos la cotización
        const cotizacion = await Cotizacion.create({
            usuario_id: req.usuario.id, 
            producto_id: producto_id, 
            metros: metrosNum, 
            vastas: vastasNum, 
            alto_falda: parseFloat(alto_falda), 
            cintura: parseFloat(cintura),       
            cantidad_adornos: adornosNum, 
            total
        });

        res.status(201).json({ mensaje: 'Cotización generada', cotizacion });
    } catch (error) {
        console.error("ERROR DETALLADO AL CREAR COTIZACION:", error); 
        res.status(500).json({ mensaje: 'Error al crear cotización', detalle: error.message });
    }
};

// ==========================================
// OBTENER TODAS LAS COTIZACIONES (Dueño)
// ==========================================
export const obtCotizaciones = async (req, res) => {
    try {
        const cotizaciones = await Cotizacion.findAll();
        res.json(cotizaciones);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener cotizaciones' });
    }
};

// ==========================================
// OBTENER COTIZACIONES DEL USUARIO (Cliente)
// ==========================================
export const obtCotizacionesPorUsuario = async (req, res) => {
    try {
        const cotizaciones = await Cotizacion.findAll({ where: { usuario_id: req.usuario.id } });
        res.json(cotizaciones);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener pedidos' });
    }
};

// ==========================================
// GENERAR PDF DE COTIZACIÓN
// ==========================================
export const generarPDF = async (req, res) => {
    const { id } = req.params;
    try {
        const cotizacion = await Cotizacion.findByPk(id);
        if (!cotizacion) return res.status(404).json({ mensaje: 'Cotización no encontrada' });

        const doc = new PDFDocument({ margin: 50 });
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename=cotizacion-${id}.pdf`);
        doc.pipe(res);

        // --- DISEÑO DEL PDF ---
        doc.rect(0, 0, 612, 100).fill('#0056b3');
        doc.fillColor('white').fontSize(24).font('Helvetica-Bold').text('Pollería La Paz', 50, 40, { align: 'center' });
        doc.fontSize(12).font('Helvetica').text('Detalle de Cotización', 50, 70, { align: 'center' });
        doc.moveDown(3);

        doc.fillColor('#333').fontSize(12).font('Helvetica-Bold').text(`Cotización Nº: ${cotizacion.id}`);
        doc.fontSize(10).font('Helvetica').text(`Fecha: ${new Date(cotizacion.fecha).toLocaleDateString()}`);
        doc.moveDown(1);

        doc.fontSize(12).font('Helvetica-Bold').text('Detalles de la Prenda:');
        doc.fontSize(10).font('Helvetica');
        doc.text(`• Metros de tela: ${cotizacion.metros} metros`);
        doc.text(`• Vastas: ${cotizacion.vastas}`);
        doc.text(`• Alto de falda: ${cotizacion.alto_falda} cm`);
        doc.text(`• Cintura: ${cotizacion.cintura} cm`);
        doc.text(`• Cantidad de adornos: ${cotizacion.cantidad_adornos}`);
        doc.moveDown(2);

        // Cuadro del total
        doc.rect(350, doc.y, 200, 40).fill('#f4f4f9');
        doc.fillColor('#28a745').fontSize(16).font('Helvetica-Bold').text(`Total: Bs ${cotizacion.total}`, 360, doc.y + 10);
        
        doc.moveDown(3);
        doc.fillColor('#999').fontSize(9).font('Helvetica').text('Gracias por preferirnos. Para más información, contacte con nosotros al +591 71234567.', { align: 'center' });

        doc.end();
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al generar PDF' });
    }
};

// ==========================================
// OBTENER GRÁFICO DE METROS
// ==========================================
export const obtenerGrafico = async (req, res) => {
    try {
        const data = await Cotizacion.findAll({
            attributes: ['metros', [sequelize.fn('COUNT', sequelize.col('id')), 'cantidad']],
            group: ['metros']
        });
        res.json(data.map(d => ({ ...d.toJSON(), cantidad: Number(d.get('cantidad')) })));
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener datos del gráfico' });
    }
};

// ==========================================
// OBTENER ESTADÍSTICAS PARA EL DUEÑO
// ==========================================
export const obtenerEstadisticas = async (req, res) => {
    try {
        // 1. Gráfico de Estados (Esta consulta es directa y siempre funciona)
        const estadosRaw = await Cotizacion.findAll({
            attributes: ['estado', [sequelize.fn('COUNT', sequelize.col('id')), 'cantidad']],
            group: ['estado'],
            raw: true
        });

        // 2. Gráfico de Telas (Hacemos la consulta manual para evitar errores de relación)
        const cotizaciones = await Cotizacion.findAll({ raw: true });
        const productos = await Producto.findAll({ raw: true });
        
        const conteoTelas = {};
        cotizaciones.forEach(cot => {
            // Buscamos el producto de esta cotización
            const prod = productos.find(p => p.id === cot.producto_id);
            if (prod && prod.tipo_tela) {
                conteoTelas[prod.tipo_tela] = (conteoTelas[prod.tipo_tela] || 0) + 1;
            }
        });

        const telasRaw = Object.keys(conteoTelas).map(key => ({
            tela: key,
            cantidad: conteoTelas[key]
        }));

        res.json({ 
            pedidosPorEstado: (estadosRaw || []).map(e => ({ ...e, cantidad: Number(e.cantidad) })), 
            telasMasCotizadas: telasRaw || [] 
        });
    } catch (error) {
        console.error("Error en estadísticas:", error);
        res.status(500).json({ mensaje: 'Error al obtener estadísticas' });
    }
};

// ==========================================
// CONFIRMAR COTIZACIÓN (Cliente)
// ==========================================
export const confirmarCotizacion = async (req, res) => {
    const { id } = req.params;
    try {
        const cotizacion = await Cotizacion.findByPk(id);
        if (!cotizacion) return res.status(404).json({ mensaje: 'Pedido no encontrado' });
        
        if (cotizacion.usuario_id !== req.usuario.id) {
            return res.status(403).json({ mensaje: 'No autorizado' });
        }

        await cotizacion.update({ estado: 'completado' }); 
        res.json({ mensaje: 'Pedido confirmado exitosamente', cotizacion });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al confirmar el pedido' });
    }
};

// ==========================================
// OBTENER TODAS LAS COTIZACIONES CON DATOS DEL CLIENTE (Dueño)
// ==========================================
export const obtTodasCotizacionesDueno = async (req, res) => {
    try {
        // Buscamos todas las cotizaciones
        const cotizaciones = await Cotizacion.findAll({
            order: [['fecha', 'DESC']] // Las más recientes primero
        });

        // Para cada cotización, buscamos los datos del usuario (cliente)
        // Esto es para que el dueño vea QUIÉN hizo el pedido
        const cotizacionesConCliente = await Promise.all(cotizaciones.map(async (cot) => {
            // Asumiendo que importaste el modelo Usuario
            const usuario = await Usuario.findByPk(cot.usuario_id);
            return {
                ...cot.toJSON(),
                clienteNombre: usuario ? usuario.nombre : 'Cliente Desconocido',
                clienteEmail: usuario ? usuario.email : 'Sin correo'
            };
        }));

        res.json(cotizacionesConCliente);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al obtener los pedidos de los clientes' });
    }
};

// ==========================================
// ACTUALIZAR ESTADO (Solo Dueño)
// ==========================================
export const actualizarEstadoCotizacion = async (req, res) => {
    const { id } = req.params;
    const { estado } = req.body; // 'en_confeccion', 'terminado', 'cancelado'

    try {
        const cotizacion = await Cotizacion.findByPk(id);
        if (!cotizacion) return res.status(404).json({ mensaje: 'Pedido no encontrado' });

        await cotizacion.update({ estado });
        res.json({ mensaje: 'Estado actualizado', cotizacion });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al actualizar el estado' });
    }
};