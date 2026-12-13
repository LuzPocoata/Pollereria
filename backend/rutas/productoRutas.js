import express from 'express';
import multer from 'multer';
import { body, param } from 'express-validator';
import {
    obtProductos, obtTodosProductos, insertaProducto, actualizaProducto, eliminaProducto
} from '../controladores/productoControlador.js';
import { verificarToken, soloDueno } from '../middleware/authMiddleware.js';
import { validar } from '../middleware/validar.js';

const rutas = express.Router();

// Multer en memoria (Vercel no permite escribir en disco). La imagen se guarda en la BD como data URL.
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 2 * 1024 * 1024 },
    fileFilter: (req, file, cb) => cb(null, /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype))
});

const validaciones = (esNuevo) => {
    const opc = (c) => (esNuevo ? c : c.optional());
    return [
        opc(body('nombre')).trim().isLength({ min: 3, max: 100 }).withMessage('El nombre debe tener entre 3 y 100 caracteres'),
        opc(body('tipo_tela')).trim().isLength({ min: 2, max: 50 }).withMessage('Indica el tipo de tela (2 a 50 caracteres)'),
        opc(body('color_tela')).trim().isLength({ min: 2, max: 50 }).withMessage('Indica el color (2 a 50 caracteres)'),
        opc(body('precio_base')).isFloat({ min: 1, max: 100000 }).withMessage('Precio base inválido'),
        body('precio_metro').optional({ values: 'falsy' }).isFloat({ min: 0, max: 10000 }).withMessage('Precio por metro inválido'),
        body('precio_vasta').optional({ values: 'falsy' }).isFloat({ min: 0, max: 10000 }).withMessage('Precio por vasta inválido'),
        body('descripcion').optional().isLength({ max: 500 }).withMessage('La descripción admite hasta 500 caracteres'),
        validar
    ];
};

rutas.get('/', obtProductos);
rutas.get('/todos', verificarToken, soloDueno, obtTodosProductos);
rutas.post('/', verificarToken, soloDueno, upload.single('imagen'), validaciones(true), insertaProducto);
rutas.patch('/:id', verificarToken, soloDueno, upload.single('imagen'), [param('id').isInt(), ...validaciones(false)], actualizaProducto);
rutas.delete('/:id', verificarToken, soloDueno, [param('id').isInt(), validar], eliminaProducto);

export default rutas;
