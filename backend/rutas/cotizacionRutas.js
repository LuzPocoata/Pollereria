import express from 'express';
import { body, param, query } from 'express-validator';
import {
    crearCotizacion, obtCotizacionesPorUsuario, cancelarCotizacion,
    obtTodasCotizacionesDueno, actualizarEstadoCotizacion,
    resumenSemanal, configurarLimite, obtenerEstadisticas, ESTADOS
} from '../controladores/cotizacionControlador.js';
import { verificarToken, soloDueno, soloCliente } from '../middleware/authMiddleware.js';
import { validar } from '../middleware/validar.js';

const rutas = express.Router();

// --- Cliente ---
rutas.post('/', verificarToken, soloCliente, [
    body('producto_id').isInt({ min: 1 }).withMessage('Producto inválido'),
    body('metros').isInt({ min: 6, max: 9 }).withMessage('Los metros deben estar entre 6 y 9'),
    body('vastas').isInt({ min: 10, max: 60 }).withMessage('Las vastas deben estar entre 10 y 60'),
    body('alto_falda').isFloat({ min: 30, max: 120 }).withMessage('El alto de la falda debe estar entre 30 y 120 cm'),
    body('cintura').isFloat({ min: 40, max: 200 }).withMessage('La cintura debe estar entre 40 y 200 cm'),
    body('cantidad_adornos').optional().isInt({ min: 0, max: 50 }).withMessage('Cantidad de adornos inválida'),
    validar
], crearCotizacion);
rutas.get('/mis-pedidos', verificarToken, soloCliente, obtCotizacionesPorUsuario);
rutas.patch('/:id/cancelar', verificarToken, soloCliente, [param('id').isInt(), validar], cancelarCotizacion);

// --- Dueño ---
rutas.get('/todos-pedidos', verificarToken, soloDueno, [
    query('periodo').optional().isIn(['dia', 'semana', 'mes', 'todos']).withMessage('Periodo inválido'), validar
], obtTodasCotizacionesDueno);
rutas.get('/resumen-semanal', verificarToken, soloDueno, resumenSemanal);
rutas.put('/limite-semanal', verificarToken, soloDueno, [
    body('limite').isInt({ min: 1, max: 500 }).withMessage('El límite debe ser un número entre 1 y 500'), validar
], configurarLimite);
rutas.get('/estadisticas', verificarToken, soloDueno, obtenerEstadisticas);
rutas.patch('/:id/estado', verificarToken, soloDueno, [
    param('id').isInt(),
    body('estado').isIn(ESTADOS).withMessage('Estado inválido'), validar
], actualizarEstadoCotizacion);

export default rutas;
