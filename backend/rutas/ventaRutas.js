import express from 'express';
import { body, param, query } from 'express-validator';
import { listarVentas, crearVentaDirecta, anularVenta, telasMasSolicitadas } from '../controladores/ventaControlador.js';
import { verificarToken, soloDueno } from '../middleware/authMiddleware.js';
import { validar } from '../middleware/validar.js';

const rutas = express.Router();
rutas.use(verificarToken, soloDueno);

const periodo = query('periodo').optional().isIn(['dia', 'semana', 'mes', 'todos']).withMessage('Periodo inválido');

rutas.get('/', [periodo, validar], listarVentas);
rutas.get('/telas', [periodo, validar], telasMasSolicitadas);
rutas.post('/directa', [
    body('producto_id').isInt({ min: 1 }).withMessage('Selecciona un producto'),
    body('cantidad').optional().isInt({ min: 1, max: 100 }).withMessage('Cantidad inválida (1 a 100)'),
    body('total').optional({ values: 'falsy' }).isFloat({ min: 0, max: 1000000 }).withMessage('Total inválido'),
    validar
], crearVentaDirecta);
rutas.delete('/:id', [param('id').isInt(), validar], anularVenta);

export default rutas;
