import express from 'express';
import { param } from 'express-validator';
import {
    estadoSistema, listarErrores, limpiarErrores,
    crearRespaldo, listarRespaldos, descargarRespaldo, cronRespaldo
} from '../controladores/programadorControlador.js';
import { verificarToken, soloProgramador } from '../middleware/authMiddleware.js';
import { validar } from '../middleware/validar.js';

const rutas = express.Router();

// Lo invoca Vercel Cron (se protege con CRON_SECRET, no con token de usuario)
rutas.get('/cron/respaldo', cronRespaldo);

rutas.use(verificarToken, soloProgramador);
rutas.get('/estado', estadoSistema);
rutas.get('/errores', listarErrores);
rutas.delete('/errores', limpiarErrores);
rutas.get('/respaldos', listarRespaldos);
rutas.post('/respaldos', crearRespaldo);
rutas.get('/respaldos/:id/descargar', [param('id').isInt(), validar], descargarRespaldo);

export default rutas;
