import { Configuracion } from '../modelo/configuracionModelo.js';

// Bolivia (La Paz) es UTC-4 todo el año, sin horario de verano
const OFFSET_MS = 4 * 3600 * 1000;

// Inicio (instante UTC) del día / semana (lunes) / mes actual en hora de La Paz
export const inicioPeriodo = (periodo, ahora = new Date()) => {
    const local = new Date(ahora.getTime() - OFFSET_MS);
    const y = local.getUTCFullYear(), m = local.getUTCMonth(), d = local.getUTCDate();
    let inicioLocal;
    if (periodo === 'dia') inicioLocal = Date.UTC(y, m, d);
    else if (periodo === 'semana') {
        const diaSemana = (local.getUTCDay() + 6) % 7; // lunes = 0
        inicioLocal = Date.UTC(y, m, d - diaSemana);
    } else if (periodo === 'mes') inicioLocal = Date.UTC(y, m, 1);
    else return null; // 'todos'
    return new Date(inicioLocal + OFFSET_MS);
};

export const limiteSemanal = async () => {
    const fila = await Configuracion.findByPk('limite_semanal');
    const n = parseInt(fila?.valor);
    return Number.isFinite(n) && n > 0 ? n : 15;
};
