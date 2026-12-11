import jwt from 'jsonwebtoken';

const SECRET_KEY = 'secret_key_pollereria';

export const verificarToken = (req, res, next) => {
    let token = req.headers['authorization'];

    // Si no viene en el header, buscar en la URL (para el PDF)
    if (!token && req.query.token) {
        token = `Bearer ${req.query.token}`;
    }

    if (!token) {
        return res.status(403).json({ mensaje: 'Token requerido' });
    }

    try {
        // Extraemos el token quitando la palabra "Bearer "
        const tokenLimpio = token.split(' ')[1];
        const decoded = jwt.verify(tokenLimpio, SECRET_KEY);
        req.usuario = decoded; // Guardamos los datos (id, rol, nombre)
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