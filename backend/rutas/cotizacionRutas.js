import express from 'express';
import { 
    crearCotizacion, 
    obtCotizaciones, 
    generarPDF, 
    obtenerGrafico, 
    obtenerEstadisticas, 
    obtCotizacionesPorUsuario,
    confirmarCotizacion,
    actualizarEstadoCotizacion,
    obtTodasCotizacionesDueno
} from '../controladores/cotizacionControlador.js';
import { verificarToken, soloDueno } from '../middleware/authMiddleware.js';

const rutas = express.Router();

// ==========================================
// 1. RUTAS ESPECÍFICAS (Deben ir primero)
// ==========================================

// --- Cliente ---
rutas.post('/', verificarToken, crearCotizacion);
rutas.get('/mis-pedidos', verificarToken, obtCotizacionesPorUsuario);

// --- Dueño ---
rutas.get('/', verificarToken, soloDueno, obtCotizaciones);
rutas.get('/todos-pedidos', verificarToken, soloDueno, obtTodasCotizacionesDueno);
rutas.get('/grafico', verificarToken, soloDueno, obtenerGrafico);
rutas.get('/estadisticas', verificarToken, soloDueno, obtenerEstadisticas);


// ==========================================
// 2. RUTAS DINÁMICAS (Deben ir al final)
// ==========================================

// --- Cliente ---
rutas.get('/:id/pdf', verificarToken, generarPDF);
rutas.patch('/:id/confirmar', verificarToken, confirmarCotizacion);

// --- Dueño ---
rutas.patch('/:id/estado', verificarToken, soloDueno, actualizarEstadoCotizacion);

export default rutas;