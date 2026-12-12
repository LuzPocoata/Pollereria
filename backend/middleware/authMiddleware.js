import jwt from 'jsonwebtoken';

export const SECRET_KEY = process.env.JWT_SECRET;

export const verificarToken = (req, res, next) => {
    let token = req.headers['authorization'];

    // Si no viene en el header, buscar en la URL (para abrir PDFs en otra pestaña)
    if (!token && req.query.token) {
        token = `Bearer ${req.query.token}`;
    }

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

export const soloDueno = (req, res, next) => {
    if (req.usuario.rol !== 'dueno') {
        return res.status(403).json({ mensaje: 'Acceso denegado. Se requiere rol de dueño.' });
    }
    next();
};
