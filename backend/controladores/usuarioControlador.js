import { Usuario } from '../modelo/usuarioModelo.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { Op } from 'sequelize';
import { LogAcceso } from '../modelo/logAccesoModelo.js';

const SECRET_KEY = 'secret_key_pollereria';

export const login = async (req, res) => {
    const { email, password, captchaEscrito, captchaGenerado } = req.body;
    
    if (!captchaEscrito || !captchaGenerado || captchaEscrito.toUpperCase() !== captchaGenerado.toUpperCase()) {
        return res.status(400).json({ mensaje: 'Código de seguridad incorrecto' });
    }
    
    try {
        const usuario = await Usuario.findOne({ where: { email } });
        if (!usuario || !usuario.estado) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

        if (usuario.bloqueado_hasta && new Date(usuario.bloqueado_hasta) > new Date()) {
            const tiempoRestante = Math.ceil((new Date(usuario.bloqueado_hasta) - new Date()) / 1000);
            return res.status(403).json({ mensaje: `Cuenta bloqueada. Intente en ${tiempoRestante} segundos.`, tiempoRestante });
        }

        // COMPARACIÓN EN TEXTO PLANO (Sin bcrypt)
        if (password !== usuario.password) {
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

        const token = jwt.sign({ id: usuario.id, rol: usuario.rol, nombre: usuario.nombre }, SECRET_KEY, { expiresIn: '2h' });
        res.json({ mensaje: 'Ingreso exitoso', token, rol: usuario.rol, nombre: usuario.nombre });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error en el servidor' });
    }
};

export const registrar = async (req, res) => {
    const { nombre, email, password } = req.body;
    try {
        const existe = await Usuario.findOne({ where: { email } });
        if (existe) return res.status(400).json({ mensaje: 'El correo ya está registrado' });
        
        // GUARDAR CONTRASEÑA EN TEXTO PLANO (Sin bcrypt)
        await Usuario.create({ nombre, email, password: password, rol: 'cliente' });
        
        res.status(201).json({ mensaje: 'Usuario registrado exitosamente' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error en el servidor' });
    }
};

export const solicitarRecuperacion = async (req, res) => {
    const { email } = req.body;
    try {
        const usuario = await Usuario.findOne({ where: { email } });
        if (!usuario) return res.status(200).json({ mensaje: 'Si el correo existe, recibirás un enlace' });

        const tokenRecuperacion = crypto.randomBytes(20).toString('hex');
        const expiracion = new Date(Date.now() + 3600000);

        await usuario.update({ reset_token: tokenRecuperacion, reset_token_expira: expiracion });
        console.log(`Enlace: http://localhost:5173/restablecer/${tokenRecuperacion}`);

        res.status(200).json({ mensaje: 'Si el correo existe, recibirás un enlace' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al procesar la solicitud' });
    }
};

export const restablecerPassword = async (req, res) => {
    const { token, nuevaPassword } = req.body;
    try {
        const usuario = await Usuario.findOne({
            where: { reset_token: token, reset_token_expira: { [Op.gt]: new Date() } }
        });
        if (!usuario) return res.status(400).json({ mensaje: 'Token inválido o expirado' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(nuevaPassword, salt);

        await usuario.update({ password: hashedPassword, reset_token: null, reset_token_expira: null });
        res.json({ mensaje: 'Contraseña actualizada' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al restablecer' });
    }
};

export const logout = async (req, res) => {
    try {
        await LogAcceso.create({
            usuario_id: req.usuario.id,
            ip: req.ip,
            evento: 'salida',
            browser: req.headers['user-agent']
        });
        res.json({ mensaje: 'Sesión cerrada' });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error al cerrar sesión' });
    }
};