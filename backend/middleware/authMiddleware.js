import jwt from 'jsonwebtoken';

export const SECRET_KEY = process.env.JWT_SECRET;

// Verifica el token (header Authorization: Bearer <token>)
export const verificarToken = (req, res, next) => {
    const token = req.headers['authorization'];

    if (!token) {
        return res.status(403).json({ mensaje: 'Token requerido' });
    }

    try {
        const tokenLimpio = token.split(' ')[1];
        req.usuario = jwt.verify(tokenLimpio, SECRET_KEY);
        next();
    } catch (error) {
        return res.status(401).json({ mensaje: 'Token inválido o expirado' });
    }
};

const soloRol = (rol, nombre) => (req, res, next) => {
    if (req.usuario.rol !== rol) {
        return res.status(403).json({ mensaje: `Acceso denegado. Se requiere rol de ${nombre}.` });
    }
    next();
};

export const soloDueno = soloRol('dueno', 'dueño');
export const soloProgramador = soloRol('programador', 'programador');
export const soloCliente = soloRol('cliente', 'cliente');
