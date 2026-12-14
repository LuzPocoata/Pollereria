import express from 'express';
import { body } from 'express-validator';
import {
    login, registrar, solicitarRecuperacion, restablecerPassword, logout,
    generarCaptcha, obtenerLogsAcceso, registrarTecnico
} from '../controladores/usuarioControlador.js';
import { verificarToken, soloDueno } from '../middleware/authMiddleware.js';
import { validar } from '../middleware/validar.js';

const rutas = express.Router();

rutas.get('/captcha', generarCaptcha);

rutas.post('/login', [
    body('password').notEmpty().withMessage('La contraseña es obligatoria'),
    body().custom(b => (b.identificador || b.email) ? true : Promise.reject('Ingresa tu correo o celular')),
    body('captchaEscrito').notEmpty().withMessage('Escribe el código de seguridad'),
    validar
], login);

rutas.post('/registrar', [
    body('nombre').trim().isLength({ min: 3, max: 100 }).withMessage('El nombre debe tener entre 3 y 100 caracteres')
        .matches(/^[A-Za-zÁÉÍÓÚáéíóúÑñÜü' .-]+$/).withMessage('El nombre solo puede tener letras'),
    body('email').trim().isEmail().withMessage('Correo electrónico inválido').isLength({ max: 100 }),
    body('celular').customSanitizer(v => String(v ?? '').replace(/\D/g, ''))
        .matches(/^[67]\d{7}$/).withMessage('Celular inválido: 8 dígitos que empiecen con 6 o 7'),
    body('cintura_habitual').optional({ values: 'falsy' }).isFloat({ min: 40, max: 200 }).withMessage('La cintura debe estar entre 40 y 200 cm'),
    body('password').isLength({ min: 8, max: 100 }).withMessage('La contraseña debe tener al menos 8 caracteres'),
    validar
], registrar);

rutas.post('/registrar-tecnico', [
    body('nombre').trim().isLength({ min: 3, max: 100 }).withMessage('El nombre debe tener entre 3 y 100 caracteres'),
    body('email').trim().isEmail().withMessage('Correo electrónico inválido').isLength({ max: 100 }),
    body('celular').optional({ values: 'falsy' }).customSanitizer(v => String(v).replace(/\D/g, '')).matches(/^[67]\d{7}$/).withMessage('Celular inválido: 8 dígitos que empiecen con 6 o 7'),
    body('password').isLength({ min: 8, max: 100 }).withMessage('La contraseña debe tener al menos 8 caracteres'),
    body('codigoTecnico').notEmpty().withMessage('Ingresa el código técnico'),
    body('captchaEscrito').notEmpty().withMessage('Escribe el código de seguridad'),
    validar
], registrarTecnico);

rutas.post('/solicitar-recuperacion', [body('email').trim().isEmail().withMessage('Correo electrónico inválido'), validar], solicitarRecuperacion);
rutas.post('/restablecer-password', [
    body('email').trim().isEmail().withMessage('Correo electrónico inválido'),
    body('codigo').trim().matches(/^\d{6}$/).withMessage('El código de seguridad tiene 6 dígitos'),
    body('nuevaPassword').isLength({ min: 8, max: 100 }).withMessage('La contraseña debe tener al menos 8 caracteres'),
    validar
], restablecerPassword);

rutas.post('/logout', verificarToken, logout);

// Req. 13: log de acceso, visible solo para el Dueño
rutas.get('/logs', verificarToken, soloDueno, obtenerLogsAcceso);

export default rutas;
