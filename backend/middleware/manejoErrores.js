import { LogError } from '../modelo/logErrorModelo.js';

// Registra un error en la bitácora de errores (visible para el Programador)
export const registrarError = async (req, error, estado = 500) => {
    try {
        await LogError.create({
            metodo: req.method,
            ruta: (req.originalUrl || '').slice(0, 255),
            estado_http: estado,
            mensaje: String(error?.message || error).slice(0, 2000),
            usuario_id: req.usuario?.id || null
        });
    } catch (e) {
        console.error('No se pudo guardar el error en la bitácora:', e.message);
    }
};

// Envuelve un controlador async: cualquier error se registra y responde 500
export const seguro = (mensaje, fn) => async (req, res) => {
    try {
        await fn(req, res);
    } catch (error) {
        console.error(mensaje, error);
        await registrarError(req, error);
        if (!res.headersSent) res.status(500).json({ mensaje });
    }
};

export const rutaNoEncontrada = (req, res) => res.status(404).json({ mensaje: 'Ruta no encontrada' });

export const errorGlobal = async (err, req, res, next) => { // eslint-disable-line no-unused-vars
    console.error(err);
    await registrarError(req, err);
    if (res.headersSent) return next(err);
    res.status(err.status || 500).json({ mensaje: err.status ? err.message : 'Error interno del servidor' });
};
