import { Configuracion } from '../modelo/configuracionModelo.js';

const OFFSET_MS = 4 * 3600 * 1000;

export const inicioPeriodo = (periodo, ahora = new Date()) => {
    const local = new Date(ahora.getTime() - OFFSET_MS);
    const y = local.getUTCFullYear(), m = local.getUTCMonth(), d = local.getUTCDate();
    let inicioLocal;
    if (periodo === 'dia') inicioLocal = Date.UTC(y, m, d);
    else if (periodo === 'semana') {
        const diaSemana = (local.getUTCDay() + 6) % 7;
        inicioLocal = Date.UTC(y, m, d - diaSemana);
    } else if (periodo === 'mes') inicioLocal = Date.UTC(y, m, 1);
    else return null;
    return new Date(inicioLocal + OFFSET_MS);
};

export const limiteSemanal = async () => {
    const fila = await Configuracion.findByPk('limite_semanal');
    const n = parseInt(fila?.valor);
    return Number.isFinite(n) && n > 0 ? n : 15;
};
