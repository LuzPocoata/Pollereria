import fs from 'fs';
import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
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

// Configuración de Multer
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const dir = path.join(__dirname, '../uploads');
        // Si la carpeta no existe, la crea automáticamente
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname);
    }
});
const upload = multer({ storage: storage });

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