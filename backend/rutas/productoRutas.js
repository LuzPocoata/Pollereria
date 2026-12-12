import express from 'express';
import multer from 'multer';
import { 
    obtProductos, 
    obtTodosProductos, 
    insertaProducto, 
    actualizaProducto, 
    eliminaProducto,
    generarPDFProductos,
    generarPDFCatalogoCliente
} from '../controladores/productoControlador.js';
import { verificarToken, soloDueno } from '../middleware/authMiddleware.js';


const rutas = express.Router();

// Multer en memoria (Vercel no permite escribir en disco). La imagen se guarda en la BD como data URL.
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => cb(null, /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype))
});

// --- RUTAS ---
rutas.get('/', obtProductos);
rutas.get('/catalogo/pdf', verificarToken, generarPDFCatalogoCliente);
rutas.get('/todos', verificarToken, soloDueno, obtTodosProductos);
rutas.get('/pdf', verificarToken, soloDueno, generarPDFProductos);

// POST y PATCH ahora aceptan archivos (imagen)
rutas.post('/', verificarToken, soloDueno, upload.single('imagen'), insertaProducto);
rutas.patch('/:id', verificarToken, soloDueno, upload.single('imagen'), actualizaProducto);

rutas.delete('/:id', verificarToken, soloDueno, eliminaProducto);

export default rutas;