import { sequelize } from '../config/bd.js';
import { Usuario } from '../modelo/usuarioModelo.js';
import { Producto } from '../modelo/productoModelo.js';
import { Cotizacion } from '../modelo/cotizacionModelo.js';
import { LogAcceso } from '../modelo/logAccesoModelo.js';
import { Proveedor } from '../modelo/proveedorModelo.js';
import { Venta } from '../modelo/ventaModelo.js';
import { Configuracion } from '../modelo/configuracionModelo.js';
import { LogError } from '../modelo/logErrorModelo.js';
import { Respaldo } from '../modelo/respaldoModelo.js';
import { seguro } from '../middleware/manejoErrores.js';
import pkg from '../package.json' with { type: 'json' };

const TABLAS = [
    ['usuarios', Usuario], ['productos', Producto], ['cotizaciones', Cotizacion], ['ventas', Venta],
    ['proveedores', Proveedor], ['logs_acceso', LogAcceso], ['logs_errores', LogError],
    ['configuracion', Configuracion], ['respaldos', Respaldo]
];

// ---- Estado del sistema y de la base de datos ----
export const estadoSistema = seguro('Error al obtener el estado del sistema', async (req, res) => {
    const [tamanos] = await sequelize.query(
        `select relname as tabla, pg_total_relation_size(relid) as bytes from pg_stat_user_tables where schemaname = 'public'`
    );
    const bytes = Object.fromEntries(tamanos.map(t => [t.tabla, Number(t.bytes)]));

    const tablas = [];
    for (const [nombre, modelo] of TABLAS) {
        tablas.push({ tabla: nombre, registros: await modelo.count(), bytes: bytes[nombre] || 0 });
    }
    const [[version]] = await sequelize.query('select version() as v');

    res.json({
        servidor: { node: process.version, entorno: process.env.VERCEL ? 'Vercel' : 'Local', hora: new Date().toISOString() },
        baseDatos: { motor: version.v.split(' on ')[0], tablas },
        modulos: { ...pkg.dependencies }
    });
});

// ---- Bitácora de errores ----
export const listarErrores = seguro('Error al obtener la bitácora de errores', async (req, res) => {
    const limite = Math.min(parseInt(req.query.limite) || 100, 500);
    res.json(await LogError.findAll({ order: [['fecha', 'DESC']], limit: limite }));
});

export const limpiarErrores = seguro('Error al limpiar la bitácora', async (req, res) => {
    const n = await LogError.destroy({ where: {} });
    res.json({ mensaje: `Se eliminaron ${n} registros de error` });
});

// ---- Respaldos ----
const MAX_RESPALDOS = 8;

export const crearRespaldoInterno = async (tipo) => {
    const contenido = {};
    const resumen = {};
    for (const [nombre, modelo] of TABLAS) {
        if (nombre === 'respaldos') continue; // un respaldo no contiene otros respaldos
        let filas = await modelo.findAll({ raw: true });
        if (nombre === 'usuarios') filas = filas.map(({ reset_token, reset_token_expira, ...u }) => u);
        contenido[nombre] = filas;
        resumen[nombre] = filas.length;
    }
    const respaldo = await Respaldo.create({ tipo, resumen, contenido });

    // Conservar solo los últimos respaldos
    const viejos = await Respaldo.findAll({ attributes: ['id'], order: [['fecha', 'DESC']], offset: MAX_RESPALDOS, raw: true });
    if (viejos.length) await Respaldo.destroy({ where: { id: viejos.map(v => v.id) } });
    return respaldo;
};

export const crearRespaldo = seguro('Error al crear el respaldo', async (req, res) => {
    const r = await crearRespaldoInterno('manual');
    res.status(201).json({ mensaje: 'Respaldo creado', id: r.id, fecha: r.fecha, resumen: r.resumen });
});

export const listarRespaldos = seguro('Error al listar los respaldos', async (req, res) => {
    res.json(await Respaldo.findAll({ attributes: ['id', 'fecha', 'tipo', 'resumen'], order: [['fecha', 'DESC']] }));
});

export const descargarRespaldo = seguro('Error al descargar el respaldo', async (req, res) => {
    const r = await Respaldo.findByPk(req.params.id);
    if (!r) return res.status(404).json({ mensaje: 'Respaldo no encontrado' });
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="respaldo-pollereria-${r.id}.json"`);
    res.send(JSON.stringify({ fecha: r.fecha, tipo: r.tipo, resumen: r.resumen, datos: r.contenido }));
});

// ---- Respaldo automático (Vercel Cron, semanal) ----
export const cronRespaldo = seguro('Error en el respaldo automático', async (req, res) => {
    const secreto = process.env.CRON_SECRET;
    if (!secreto || req.headers.authorization !== `Bearer ${secreto}`) {
        return res.status(401).json({ mensaje: 'No autorizado' });
    }
    const r = await crearRespaldoInterno('automatico');
    res.json({ mensaje: 'Respaldo automático creado', id: r.id });
});
