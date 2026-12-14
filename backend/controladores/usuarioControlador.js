import { Usuario } from '../modelo/usuarioModelo.js';
import { LogAcceso } from '../modelo/logAccesoModelo.js';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { Op } from 'sequelize';
import { SECRET_KEY } from '../middleware/authMiddleware.js';
import { seguro } from '../middleware/manejoErrores.js';
import { registrarActividad } from '../utilidades/bitacora.js';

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

// ---------- REGISTRO TÉCNICO (rol Programador) ----------
// Requiere el código técnico configurado en Vercel (CODIGO_TECNICO) y el CAPTCHA.
export const registrarTecnico = seguro('Error en el servidor', async (req, res) => {
    const esperado = process.env.CODIGO_TECNICO;
    if (!esperado) return res.status(503).json({ mensaje: 'El registro técnico no está habilitado en este sistema.' });

    const { nombre, password, codigoTecnico, captchaEscrito, captchaToken } = req.body;
    if (!captchaValido(captchaToken, captchaEscrito)) return res.status(400).json({ mensaje: 'Código de seguridad (captcha) incorrecto o vencido' });

    const a = crypto.createHash('sha256').update(String(codigoTecnico || '')).digest();
    const b = crypto.createHash('sha256').update(esperado).digest();
    if (!crypto.timingSafeEqual(a, b)) return res.status(403).json({ mensaje: 'El código técnico no es correcto.' });

    if (fuerzaPassword(password) < 3) return res.status(400).json({ mensaje: 'La contraseña debe ser Fuerte: 8+ caracteres, mayúsculas y minúsculas, un número y un símbolo.' });

    const email = String(req.body.email).trim().toLowerCase();
    const celular = req.body.celular ? String(req.body.celular).replace(/\D/g, '') : null;
    if (await Usuario.findOne({ where: { email } })) return res.status(400).json({ mensaje: 'El correo ya está registrado' });
    if (celular && await Usuario.findOne({ where: { celular } })) return res.status(400).json({ mensaje: 'El celular ya está registrado' });

    const nuevo = await Usuario.create({ nombre: nombre.trim(), email, celular, password: await bcrypt.hash(password, 10), rol: 'programador' });
    await registrarActividad({ headers: req.headers, ip: req.ip, usuario: { id: nuevo.id, rol: 'programador', nombre: nuevo.nombre } }, 'registro_tecnico', 'usuarios', nuevo.id, email);
    res.status(201).json({ mensaje: 'Cuenta de programador creada. Ya puedes iniciar sesión.' });
});

// ---------- RECUPERAR CONTRASEÑA (código de seguridad de 6 dígitos por correo) ----------
const CODIGO_MINUTOS = 15;      // vigencia del código
const CODIGO_MAX_INTENTOS = 5;  // intentos equivocados antes de invalidarlo
const REENVIO_SEGUNDOS = 60;    // espera mínima entre un código y otro

const hashCodigo = (email, codigo) =>
    crypto.createHmac('sha256', SECRET_KEY || 'x').update(`${email}:${codigo}`).digest('hex');

const smtpConfigurado = () => Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const enviarCodigo = async (usuario, codigo) => {
    const puerto = Number(process.env.SMTP_PORT || 465);
    const transporte = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: puerto,
        secure: puerto === 465, // 465 = SSL directo; 587 = STARTTLS
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000
    });
    await transporte.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: usuario.email,
        subject: `${codigo} es tu código de seguridad - Pollería La Paz`,
        text: `Hola ${usuario.nombre}, tu código de seguridad es ${codigo}. Vence en ${CODIGO_MINUTOS} minutos. Si no lo solicitaste, ignora este mensaje.`,
        html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;border:1px solid #e5e5e5;border-radius:10px;overflow:hidden">
  <div style="background:#0056b3;color:#fff;padding:16px 22px;font-size:18px;font-weight:bold">Pollería La Paz</div>
  <div style="padding:24px 22px;color:#333">
    <p>Hola <strong>${usuario.nombre}</strong>,</p>
    <p>Usa este código de seguridad para restablecer tu contraseña:</p>
    <p style="font-size:34px;letter-spacing:8px;font-weight:bold;text-align:center;background:#f4f7fb;border-radius:8px;padding:14px 0;margin:18px 0;color:#0056b3">${codigo}</p>
    <p style="font-size:14px;color:#666">El código vence en ${CODIGO_MINUTOS} minutos y solo sirve una vez. Si no lo solicitaste, ignora este mensaje: tu contraseña no cambiará.</p>
  </div></div>`
    });
};

export const solicitarRecuperacion = seguro('No se pudo enviar el código. Inténtalo de nuevo en unos minutos.', async (req, res) => {
    const email = String(req.body.email).trim().toLowerCase();
    // Respuesta idéntica exista o no el correo (así no se puede averiguar quién está registrado)
    const respuesta = { mensaje: `Si el correo está registrado, te enviamos un código de seguridad de 6 dígitos. Revisa tu bandeja de entrada o spam. Vence en ${CODIGO_MINUTOS} minutos.` };

    if (!smtpConfigurado()) {
        return res.status(503).json({ mensaje: 'El envío de correos aún no está configurado. Avisa al administrador del sistema.' });
    }

    const usuario = await Usuario.findOne({ where: { email } });
    if (!usuario || !usuario.estado) return res.json(respuesta);

    // Evita enviar códigos seguidos (spam): si ya se mandó uno hace menos de 60 s, no se reenvía
    if (usuario.reset_token_expira) {
        const enviadoHace = Date.now() - (new Date(usuario.reset_token_expira).getTime() - CODIGO_MINUTOS * 60000);
        if (enviadoHace >= 0 && enviadoHace < REENVIO_SEGUNDOS * 1000) return res.json(respuesta);
    }

    const codigo = String(crypto.randomInt(100000, 1000000));
    await usuario.update({
        reset_token: hashCodigo(email, codigo), // en la base solo se guarda el hash, nunca el código
        reset_token_expira: new Date(Date.now() + CODIGO_MINUTOS * 60000),
        reset_intentos: 0
    });

    try {
        await enviarCodigo(usuario, codigo);
    } catch (error) {
        await usuario.update({ reset_token: null, reset_token_expira: null });
        throw error; // queda registrado en la bitácora de errores del programador
    }
    res.json(respuesta);
});

export const restablecerPassword = seguro('Error al restablecer la contraseña', async (req, res) => {
    const email = String(req.body.email).trim().toLowerCase();
    const codigo = String(req.body.codigo).trim();
    const { nuevaPassword } = req.body;

    if (fuerzaPassword(nuevaPassword) < 3) {
        return res.status(400).json({ mensaje: 'La contraseña debe ser Fuerte: 8+ caracteres, mayúsculas y minúsculas, un número y un símbolo.' });
    }

    const usuario = await Usuario.findOne({ where: { email } });
    const vigente = usuario && usuario.reset_token && usuario.reset_token_expira && new Date(usuario.reset_token_expira) > new Date();
    if (!vigente) return res.status(400).json({ mensaje: 'El código no es válido o ya venció. Solicita uno nuevo.' });

    if (usuario.reset_intentos >= CODIGO_MAX_INTENTOS) {
        await usuario.update({ reset_token: null, reset_token_expira: null, reset_intentos: 0 });
        return res.status(400).json({ mensaje: 'Demasiados intentos. Solicita un código nuevo.' });
    }

    const esperado = Buffer.from(usuario.reset_token, 'hex');
    const recibido = Buffer.from(hashCodigo(email, codigo), 'hex');
    const correcto = esperado.length === recibido.length && crypto.timingSafeEqual(esperado, recibido);

    if (!correcto) {
        const intentos = usuario.reset_intentos + 1;
        if (intentos >= CODIGO_MAX_INTENTOS) {
            await usuario.update({ reset_token: null, reset_token_expira: null, reset_intentos: 0 });
            return res.status(400).json({ mensaje: 'Demasiados intentos. Solicita un código nuevo.' });
        }
        await usuario.update({ reset_intentos: intentos });
        return res.status(400).json({ mensaje: `Código incorrecto. Intentos restantes: ${CODIGO_MAX_INTENTOS - intentos}.` });
    }

    const hash = await bcrypt.hash(nuevaPassword, 10);
    await usuario.update({
        password: hash, reset_token: null, reset_token_expira: null, reset_intentos: 0,
        intentos_fallidos: 0, bloqueado_hasta: null
    });
    res.json({ mensaje: 'Contraseña actualizada. Ya puedes iniciar sesión.' });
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
