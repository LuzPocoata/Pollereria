import { Bitacora } from '../modelo/bitacoraModelo.js';
import { Usuario } from '../modelo/usuarioModelo.js';

// Registra una acción importante en la bitácora. Nunca interrumpe la operación principal.
export const registrarActividad = async (req, accion, entidad, entidadId = null, detalle = '') => {
    try {
        let correo = null;
        if (req.usuario?.id) {
            const u = await Usuario.findByPk(req.usuario.id, { attributes: ['email'], raw: true });
            correo = u?.email || req.usuario.nombre;
        }
        await Bitacora.create({
            usuario_id: req.usuario?.id || null,
            usuario: correo,
            rol: req.usuario?.rol || null,
            accion, entidad,
            entidad_id: entidadId,
            detalle: String(detalle).slice(0, 500),
            ip: (req.headers['x-forwarded-for']?.split(',')[0].trim() || req.ip || '').slice(0, 45)
        });
    } catch (e) {
        console.error('No se pudo registrar la actividad:', e.message);
    }
};
