import express from 'express';
import { body, param } from 'express-validator';
import { listarProveedores, crearProveedor, actualizarProveedor, cambiarEstadoProveedor } from '../controladores/proveedorControlador.js';
import { verificarToken, soloDueno } from '../middleware/authMiddleware.js';
import { validar } from '../middleware/validar.js';

const rutas = express.Router();
rutas.use(verificarToken, soloDueno);

const validaciones = (esNuevo) => {
    const opc = (c) => (esNuevo ? c : c.optional());
    return [
        opc(body('nombre')).trim().isLength({ min: 3, max: 100 }).withMessage('El nombre debe tener entre 3 y 100 caracteres'),
        body('contacto').optional({ values: 'falsy' }).trim().isLength({ max: 100 }).withMessage('Contacto demasiado largo'),
        body('telefono').optional({ values: 'falsy' }).matches(/^[0-9+\s-]{7,20}$/).withMessage('Teléfono inválido'),
        opc(body('tipos_tela')).trim().isLength({ min: 3, max: 200 }).withMessage('Indica los tipos de tela que ofrece'),
        opc(body('precio_compra_metro')).isFloat({ min: 0, max: 10000 }).withMessage('Precio de compra por metro inválido'),
        opc(body('tiempo_entrega_dias')).isInt({ min: 0, max: 365 }).withMessage('Tiempo de entrega inválido (0 a 365 días)'),
        validar
    ];
};

rutas.get('/', listarProveedores);
rutas.post('/', validaciones(true), crearProveedor);
rutas.patch('/:id', [param('id').isInt(), ...validaciones(false)], actualizarProveedor);
rutas.delete('/:id', [param('id').isInt(), validar], cambiarEstadoProveedor);

export default rutas;
