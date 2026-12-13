import { Usuario } from '../modelo/usuarioModelo.js';
import { LogAcceso } from '../modelo/logAccesoModelo.js';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { Op } from 'sequelize';
import { SECRET_KEY } from '../middleware/authMiddleware.js';
import { seguro } from '../middleware/manejoErrores.js';

const FRONTEND_URL = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',')[0].trim();

const ipDe = (req) => req.headers['x-forwarded-for']?.split(',')[0].trim() || req.ip || '0.0.0.0';
const uaDe = (req) => (req.headers['user-agent'] || 'desconocido').slice(0, 255);

// Nivel de seguridad de la contraseña: 0 muy débil .. 3 fuerte
export const fuerzaPassword = (p = '') => {
    const cumple = [
        p.length >= 8,
        /[A-Z]/.test(p) && /[a-z]/.test(p),
        /[0-9]/.test(p) && /[^A-Za-z0-9]/.test(p)
    ].filter(Boolean).length;
    return cumple;
};

// ---------- CAPTCHA (se valida en el servidor) ----------
const hashCaptcha = (codigo) => crypto.createHmac('sha256', SECRET_KEY || 'x').update(codigo.toUpperCase()).digest('hex');

export const generarCaptcha = (req, res) => {
    const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let codigo = '';
    for (let i = 0; i < 5; i++) codigo += letras[crypto.randomInt(letras.length)];

    const r = (a, b) => a + crypto.randomInt(b - a + 1);
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="170" height="54" viewBox="0 0 170 54"><rect width="170" height="54" fill="#f1f1f1"/>`;
    for (let i = 0; i < 5; i++) svg += `<line x1="${r(0, 170)}" y1="${r(0, 54)}" x2="${r(0, 170)}" y2="${r(0, 54)}" stroke="#999" stroke-width="1.2"/>`;
    [...codigo].forEach((c, i) => {
        svg += `<text x="${14 + i * 30}" y="${r(34, 42)}" font-size="${r(26, 32)}" font-family="Verdana,sans-serif" font-weight="bold" fill="#0056b3" transform="rotate(${r(-18, 18)} ${14 + i * 30} 30)">${c}</text>`;
    });
    svg += `</svg>`;

    const captchaToken = jwt.sign({ h: hashCaptcha(codigo) }, SECRET_KEY, { expiresIn: '5m' });
    res.json({ captchaToken, imagen: `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}` });
};

const captchaValido = (token, escrito) => {
    try {
        const { h } = jwt.verify(token, SECRET_KEY);
        return typeof escrito === 'string' && h === hashCaptcha(escrito.trim());
    } catch { return false; }
};

// ---------- LOGIN: correo o celular ----------
export const login = seguro('Error en el servidor', async (req, res) => {
    const { identificador, email, password, captchaEscrito, captchaToken } = req.body;
    const dato = String(identificador || email || '').trim();

    if (!captchaValido(captchaToken, captchaEscrito)) {
        return res.status(400).json({ mensaje: 'Código de seguridad incorrecto o vencido' });
    }

    const usuario = await Usuario.findOne({
        where: { [Op.or]: [{ email: dato.toLowerCase() }, { celular: dato.replace(/\D/g, '') || '__ninguno__' }] }
    });
    if (!usuario || !usuario.estado) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

    if (usuario.bloqueado_hasta && new Date(usuario.bloqueado_hasta) > new Date()) {
        const tiempoRestante = Math.ceil((new Date(usuario.bloqueado_hasta) - new Date()) / 1000);
        return res.status(403).json({ mensaje: `Cuenta bloqueada. Intente en ${tiempoRestante} segundos.`, tiempoRestante });
    }

    const passwordValida = await bcrypt.compare(password || '', usuario.password);
    if (!passwordValida) {
        usuario.intentos_fallidos += 1;
        if (usuario.intentos_fallidos >= 3) {
            usuario.bloqueado_hasta = new Date(Date.now() + 20 * 1000);
            usuario.intentos_fallidos = 0;
            await usuario.save();
            return res.status(403).json({ mensaje: 'Demasiados intentos. Cuenta bloqueada por 20 segundos.', tiempoRestante: 20 });
        }
        await usuario.save();
        return res.status(401).json({ mensaje: `Contraseña incorrecta. Intentos restantes: ${3 - usuario.intentos_fallidos}` });
    }

    usuario.intentos_fallidos = 0;
    usuario.bloqueado_hasta = null;
    await usuario.save();

    await LogAcceso.create({ usuario_id: usuario.id, ip: ipDe(req), evento: 'ingreso', browser: uaDe(req) });

    const token = jwt.sign({ id: usuario.id, rol: usuario.rol, nombre: usuario.nombre }, SECRET_KEY, { expiresIn: '2h' });
    res.json({
        mensaje: 'Ingreso exitoso', token, rol: usuario.rol, nombre: usuario.nombre,
        cintura_habitual: usuario.cintura_habitual
    });
});

// ---------- REGISTRO de la clienta ----------
export const registrar = seguro('Error en el servidor', async (req, res) => {
    const { nombre, password, cintura_habitual } = req.body;
    const email = String(req.body.email).trim().toLowerCase();
    const celular = String(req.body.celular).replace(/\D/g, '');

    if (fuerzaPassword(password) < 3) {
        return res.status(400).json({ mensaje: 'La contraseña debe ser Fuerte: 8+ caracteres, mayúsculas y minúsculas, un número y un símbolo.' });
    }
    if (await Usuario.findOne({ where: { email } })) return res.status(400).json({ mensaje: 'El correo ya está registrado' });
    if (await Usuario.findOne({ where: { celular } })) return res.status(400).json({ mensaje: 'El celular ya está registrado' });

    const hash = await bcrypt.hash(password, 10);
    await Usuario.create({
        nombre: nombre.trim(), email, celular, password: hash, rol: 'cliente',
        cintura_habitual: cintura_habitual ? Number(cintura_habitual) : null
    });
    res.status(201).json({ mensaje: 'Usuario registrado exitosamente' });
});

// ---------- RECUPERAR CONTRASEÑA (enlace por correo) ----------
export const solicitarRecuperacion = seguro('Error al procesar la solicitud', async (req, res) => {
    const email = String(req.body.email).trim().toLowerCase();
    const respuesta = { mensaje: 'Si el correo existe, recibirás un enlace para restablecer tu contraseña' };

    const usuario = await Usuario.findOne({ where: { email } });
    if (!usuario) return res.status(200).json(respuesta);

    const tokenRecuperacion = crypto.randomBytes(20).toString('hex');
    await usuario.update({ reset_token: tokenRecuperacion, reset_token_expira: new Date(Date.now() + 3600000) });
    const enlace = `${FRONTEND_URL}/restablecer/${tokenRecuperacion}`;

    if (process.env.SMTP_HOST) {
        const transporte = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT || 587),
            secure: Number(process.env.SMTP_PORT) === 465,
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        });
        await transporte.sendMail({
            from: process.env.SMTP_FROM || process.env.SMTP_USER,
            to: usuario.email,
            subject: 'Restablecer contraseña - Pollería La Paz',
            html: `<p>Hola ${usuario.nombre},</p><p>Para restablecer tu contraseña haz clic aquí (válido 1 hora):</p><p><a href="${enlace}">${enlace}</a></p><p>Si no lo solicitaste, ignora este mensaje.</p>`
        });
    } else {
        console.log(`SMTP no configurado. Enlace de recuperación: ${enlace}`);
    }
    res.status(200).json(respuesta);
});

export const restablecerPassword = seguro('Error al restablecer', async (req, res) => {
    const { token, nuevaPassword } = req.body;
    if (fuerzaPassword(nuevaPassword) < 3) {
        return res.status(400).json({ mensaje: 'La contraseña debe ser Fuerte: 8+ caracteres, mayúsculas y minúsculas, un número y un símbolo.' });
    }
    const usuario = await Usuario.findOne({
        where: { reset_token: token, reset_token_expira: { [Op.gt]: new Date() } }
    });
    if (!usuario) return res.status(400).json({ mensaje: 'Token inválido o expirado' });

    const hash = await bcrypt.hash(nuevaPassword, 10);
    await usuario.update({ password: hash, reset_token: null, reset_token_expira: null, intentos_fallidos: 0, bloqueado_hasta: null });
    res.json({ mensaje: 'Contraseña actualizada' });
});

// ---------- LOGOUT (registra la salida) ----------
export const logout = seguro('Error al cerrar sesión', async (req, res) => {
    await LogAcceso.create({ usuario_id: req.usuario.id, ip: ipDe(req), evento: 'salida', browser: uaDe(req) });
    res.json({ mensaje: 'Sesión cerrada' });
});

// ---------- LOG DE ACCESO (solo Dueño) ----------
const nombreNavegador = (ua = '') => {
    if (/Edg\//i.test(ua)) return 'Edge';
    if (/OPR\/|Opera/i.test(ua)) return 'Opera';
    if (/Firefox\//i.test(ua)) return 'Firefox';
    if (/Chrome\//i.test(ua)) return 'Chrome';
    if (/Safari\//i.test(ua)) return 'Safari';
    return 'Otro';
};

export const obtenerLogsAcceso = seguro('Error al obtener el log de acceso', async (req, res) => {
    const { evento, buscar } = req.query;
    const limite = Math.min(parseInt(req.query.limite) || 200, 500);
    const where = {};
    if (evento === 'ingreso' || evento === 'salida') where.evento = evento;

    const logs = await LogAcceso.findAll({ where, order: [['fecha_hora', 'DESC']], limit: limite, raw: true });
    const ids = [...new Set(logs.map(l => l.usuario_id).filter(Boolean))];
    const usuarios = ids.length ? await Usuario.findAll({ where: { id: ids }, attributes: ['id', 'email', 'nombre', 'rol'], raw: true }) : [];
    const mapa = Object.fromEntries(usuarios.map(u => [u.id, u]));

    let filas = logs.map(l => ({
        id: l.id,
        usuario: mapa[l.usuario_id]?.email || 'Desconocido',
        nombre: mapa[l.usuario_id]?.nombre || '',
        rol: mapa[l.usuario_id]?.rol || '',
        ip: l.ip,
        evento: l.evento,
        navegador: nombreNavegador(l.browser),
        dispositivo: /Mobile|Android|iPhone/i.test(l.browser) ? 'Móvil' : 'PC',
        fecha_hora: l.fecha_hora
    }));
    if (buscar) {
        const q = String(buscar).toLowerCase();
        filas = filas.filter(f => `${f.usuario} ${f.ip} ${f.navegador}`.toLowerCase().includes(q));
    }
    res.json(filas);
});
