import express from 'express';
import { body, param, query } from 'express-validator';
import {
    estadoSistema, listarErrores, limpiarErrores,
    crearRespaldo, listarRespaldos, descargarRespaldo, cronRespaldo, listarActividad, listarModulos
} from '../controladores/programadorControlador.js';
import {
    listarTabla, crearRegistro, editarRegistro, alternarEstado, exportarTabla,
    crearUsuario, desbloquearUsuario, cambiarPasswordUsuario, TABLAS
} from '../controladores/baseDatosControlador.js';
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

// Bitácora de actividad y módulos
rutas.get('/actividad', [query('limite').optional().isInt({ min: 1, max: 500 }), validar], listarActividad);
rutas.get('/modulos', listarModulos);

// Gestión de tablas (productos, telas, pedidos, usuarios, proveedores, ventas)
const tablaValida = param('tabla').isIn(Object.keys(TABLAS)).withMessage('Tabla no disponible');
rutas.get('/tablas/:tabla', [tablaValida, validar], listarTabla);
rutas.get('/tablas/:tabla/exportar', [tablaValida, validar], exportarTabla);
rutas.post('/tablas/:tabla', [tablaValida, validar], crearRegistro);
rutas.patch('/tablas/:tabla/:id', [tablaValida, param('id').isInt(), validar], editarRegistro);
rutas.delete('/tablas/:tabla/:id', [tablaValida, param('id').isInt(), validar], alternarEstado);

// Usuarios (acciones especiales)
rutas.post('/usuarios', [
    body('nombre').trim().isLength({ min: 3, max: 100 }).withMessage('El nombre debe tener entre 3 y 100 caracteres'),
    body('email').trim().isEmail().withMessage('Correo electrónico inválido'),
    body('celular').optional({ values: 'falsy' }).customSanitizer(v => String(v).replace(/\D/g, '')).matches(/^[67]\d{7}$/).withMessage('Celular inválido: 8 dígitos que empiecen con 6 o 7'),
    body('rol').isIn(['cliente', 'dueno', 'programador']).withMessage('Rol inválido'),
    body('password').isLength({ min: 8, max: 100 }).withMessage('La contraseña debe tener al menos 8 caracteres'),
    validar
], crearUsuario);
rutas.post('/usuarios/:id/desbloquear', [param('id').isInt(), validar], desbloquearUsuario);
rutas.post('/usuarios/:id/password', [param('id').isInt(), body('password').isLength({ min: 8, max: 100 }).withMessage('La contraseña debe tener al menos 8 caracteres'), validar], cambiarPasswordUsuario);

export default rutas;
