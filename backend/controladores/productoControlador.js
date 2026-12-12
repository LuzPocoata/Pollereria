import { Producto } from '../modelo/productoModelo.js';
import { check, validationResult } from 'express-validator';
import PDFDocument from 'pdfkit';

// ==========================================
// RUTAS PARA EL CLIENTE (Catálogo público)
// ==========================================
const archivoADataUrl = (file) => `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;

export const obtProductos = async (req, res) => {
    try {
        const productos = await Producto.findAll({ where: { estado: true } });
        res.json(productos);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener productos' });
    }
};

// PDF del catálogo para el cliente (Visualización en tabla)
export const generarPDFCatalogoCliente = async (req, res) => {
    try {
        const productos = await Producto.findAll({ where: { estado: true } });
        
        const doc = new PDFDocument({ margin: 50 });
        res.setHeader('Content-Type', 'application/pdf');
        // 'inline' para que se visualice en el navegador en vez de descargarse
        res.setHeader('Content-Disposition', 'inline; filename=catalogo-pollerias.pdf');
        doc.pipe(res);

        // --- ENCABEZADO ---
        doc.rect(0, 0, 612, 100).fill('#0056b3');
        doc.fillColor('white').fontSize(24).font('Helvetica-Bold').text('Pollería La Paz', 50, 40, { align: 'center' });
        doc.fontSize(12).font('Helvetica').text('Catálogo Oficial de Polleras', 50, 70, { align: 'center' });
        doc.moveDown(3);
        
        doc.fillColor('#333').fontSize(10).text('A continuación, presentamos nuestra exclusiva colección de polleras, confeccionadas a mano con los mejores materiales para resaltar la elegancia paceña.', { align: 'justify' });
        doc.moveDown(2);

        // --- CONFIGURACIÓN DE LA TABLA ---
        const tableTop = doc.y;
        const col1 = 50;  // Nº
        const col2 = 100; // Nombre
        const col3 = 280; // Tela
        const col4 = 380; // Color
        const col5 = 480; // Precio

        // Cabecera de la tabla
        doc.fontSize(12).font('Helvetica-Bold').fillColor('#0056b3');
        doc.text('Nº', col1, tableTop);
        doc.text('Nombre', col2, tableTop);
        doc.text('Tela', col3, tableTop);
        doc.text('Color', col4, tableTop);
        doc.text('Precio', col5, tableTop);
        
        doc.moveDown(0.5);
        doc.strokeColor('#0056b3').lineWidth(2).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown(0.5);

        // --- FILAS DE LA TABLA ---
        doc.font('Helvetica').fontSize(10).fillColor('#333');
        let yPosition = doc.y;

        productos.forEach((p, index) => {
            // Si llegamos al final de la página, creamos una nueva
            if (yPosition > 700) {
                doc.addPage();
                yPosition = 50; // Reiniciar posición en la nueva página
                
                // Repetir cabecera en nueva página
                doc.fontSize(12).font('Helvetica-Bold').fillColor('#0056b3');
                doc.text('Nº', col1, yPosition);
                doc.text('Nombre', col2, yPosition);
                doc.text('Tela', col3, yPosition);
                doc.text('Color', col4, yPosition);
                doc.text('Precio', col5, yPosition);
                
                doc.moveDown(0.5);
                doc.strokeColor('#0056b3').lineWidth(2).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
                doc.moveDown(0.5);
                
                doc.font('Helvetica').fontSize(10).fillColor('#333');
                yPosition = doc.y;
            }

            // Imprimir datos (usando index + 1 para el número correlativo)
            doc.text((index + 1).toString(), col1, yPosition);
            doc.text(p.nombre, col2, yPosition);
            doc.text(p.tipo_tela, col3, yPosition);
            doc.text(p.color_tela, col4, yPosition);
            doc.text(`Bs ${p.precio_base}`, col5, yPosition);
            
            yPosition += 20; // Espacio entre filas

            // Línea divisoria gris clara
            doc.strokeColor('#eee').lineWidth(1).moveTo(50, yPosition - 5).lineTo(550, yPosition - 5).stroke();
        });

        // --- PIE DE PÁGINA ---
        doc.fontSize(9).fillColor('#999').text('Gracias por preferirnos. Para más información, contacte con nosotros al +591 71234567.', 50, 750, { align: 'center' });

        doc.end();
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al generar PDF' });
    }
};

// ==========================================
// RUTAS PARA EL DUEÑO
// ==========================================

// Obtener todos los productos (activos e inactivos)
export const obtTodosProductos = async (req, res) => {
    try {
        const productos = await Producto.findAll();
        res.json(productos);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al obtener productos' });
    }
};

// PDF de productos habilitados (para el dueño)
export const generarPDFProductos = async (req, res) => {
    try {
        const productos = await Producto.findAll({ where: { estado: true } });
        
        const doc = new PDFDocument();
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'inline; filename=productos-habilitados.pdf');
        doc.pipe(res);

        doc.fontSize(20).text('Pollería La Paz', { align: 'center' });
        doc.fontSize(16).text('Lista de Productos Habilitados', { align: 'center' });
        doc.moveDown();

        productos.forEach((p, index) => {
            doc.fontSize(12).text(`${index + 1}. ${p.nombre} | Tela: ${p.tipo_tela} | Color: ${p.color_tela} | Precio: Bs ${p.precio_base}`);
            doc.moveDown(0.5);
        });

        doc.end();
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: 'Error al generar PDF' });
    }
};

// Insertar producto
export const insertaProducto = async (req, res) => {
    await check('nombre').notEmpty().withMessage('El Nombre no puede ir Vacio').run(req);
    await check('precio_base').isNumeric().withMessage('Precio inválido').run(req);
    const errores = validationResult(req);
    if (!errores.isEmpty()) return res.status(400).json({ mensaje: errores.array() });
    
    try {
        let imagen_url = req.body.imagen_url; // Por si envían una URL
        if (req.file) {
            imagen_url = archivoADataUrl(req.file);
        }

        const producto = await Producto.create({ 
            ...req.body, 
            imagen_url: imagen_url, 
            estado: true 
        });
        res.status(201).json(producto);
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al crear producto' });
    }
};

// Actualizar producto
export const actualizaProducto = async (req, res) => {
    const id = req.params.id;
    try {
        const producto = await Producto.findByPk(id);
        if (!producto) return res.status(404).json({ mensaje: "Producto no Encontrado" });
        
        // Preparamos los datos
        let datosActualizados = { ...req.body };
        
        // Si se subió una imagen nueva con multer, la guardamos
        if (req.file) {
            datosActualizados.imagen_url = archivoADataUrl(req.file);
        }

        // Convertimos el precio a número por si las dudas
        if (datosActualizados.precio_base) {
            datosActualizados.precio_base = parseFloat(datosActualizados.precio_base);
        }

        await Producto.update(datosActualizados, { where: { id } });
        const { imagen_url, ...resto } = datosActualizados;
        res.json({ mensaje: "Producto actualizado", producto: resto });
    } catch (error) {
        console.error("Error al actualizar:", error); // Esto te dirá en la consola qué falla exactamente
        res.status(500).json({ mensaje: 'Error interno al actualizar producto' });
    }
};

// Inhabilitar / Habilitar producto (Eliminación lógica)
export const eliminaProducto = async (req, res) => {
    const id = req.params.id;
    const producto = await Producto.findByPk(id);
    if (!producto) return res.status(404).json({ mensaje: "Producto no Encontrado" });
    
    try {
        // Cambiamos el estado (Inhabilitar/Habilitar)
        await Producto.update({ estado: !producto.estado }, { where: { id } });
        res.json({ mensaje: `Producto ${producto.estado ? 'inhabilitado' : 'habilitado'}` });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al cambiar estado del producto' });
    }
};