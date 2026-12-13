import { validationResult } from 'express-validator';

// Corta la petición con 400 si alguna validación (express-validator) falló
export const validar = (req, res, next) => {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
        return res.status(400).json({
            mensaje: errores.array()[0].msg,
            errores: errores.array().map(e => ({ campo: e.path, mensaje: e.msg }))
        });
    }
    next();
};
