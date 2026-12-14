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
import { registrarActividad } from '../utilidades/bitacora.js';
import { Bitacora } from '../modelo/bitacoraModelo.js';
import { Tela } from '../modelo/telaModelo.js';
import { Op } from 'sequelize';
import fs from 'fs';
import path from 'path';
import pkg from '../package.json' with { type: 'json' };

const TABLAS = [
    ['usuarios', Usuario], ['productos', Producto], ['cotizaciones', Cotizacion], ['ventas', Venta],
    ['proveedores', Proveedor], ['logs_acceso', LogAcceso], ['logs_errores', LogError],
    ['configuracion', Configuracion], ['respaldos', Respaldo], ['telas', Tela], ['bitacora', Bitacora]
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
    const inicioPing = Date.now();
    const [[version]] = await sequelize.query('select version() as v');
    const latenciaMs = Date.now() - inicioPing;

    res.json({
        servidor: { node: process.version, entorno: process.env.VERCEL ? 'Vercel' : 'Local', hora: new Date().toISOString() },
        baseDatos: { motor: version.v.split(' on ')[0], latenciaMs, tablas },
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
    await registrarActividad(req, 'limpiar', 'logs_errores', null, `${n} registros`);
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
    await registrarActividad(req, 'crear', 'respaldos', r.id, 'Respaldo manual');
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


// ---- Bitácora de actividad del sistema ----
export const listarActividad = seguro('Error al obtener la bitácora de actividad', async (req, res) => {
    const limite = Math.min(parseInt(req.query.limite) || 200, 500);
    const where = {};
    if (req.query.entidad) where.entidad = String(req.query.entidad).slice(0, 30);
    if (req.query.accion) where.accion = String(req.query.accion).slice(0, 40);
    const q = String(req.query.buscar || '').trim();
    if (q) where[Op.or] = [{ usuario: { [Op.iLike]: `%${q}%` } }, { detalle: { [Op.iLike]: `%${q}%` } }];
    res.json(await Bitacora.findAll({ where, order: [['fecha', 'DESC']], limit: limite }));
});

// ---- Módulos del sistema: versión instalada vs. última disponible en npm ----
const versionInstalada = (nombre) => {
    try {
        const ruta = path.join(process.cwd(), 'node_modules', nombre, 'package.json');
        return JSON.parse(fs.readFileSync(ruta, 'utf8')).version;
    } catch { return null; }
};
const partes = (v) => String(v || '').replace(/^[^\d]*/, '').split('.').map(n => parseInt(n) || 0);
const diferencia = (actual, ultima) => {
    if (!actual || !ultima) return 'desconocido';
    const a = partes(actual), u = partes(ultima);
    if (u[0] > a[0]) return 'mayor';
    if (u[0] === a[0] && u[1] > a[1]) return 'menor';
    if (u[0] === a[0] && u[1] === a[1] && u[2] > a[2]) return 'parche';
    return 'al_dia';
};

export const listarModulos = seguro('Error al consultar los módulos', async (req, res) => {
    const lista = await Promise.all(Object.entries(pkg.dependencies).map(async ([nombre, rango]) => {
        const instalada = versionInstalada(nombre);
        let ultima = null;
        try {
            const r = await fetch(`https://registry.npmjs.org/${nombre.replace('/', '%2F')}/latest`, { signal: AbortSignal.timeout(6000) });
            if (r.ok) ultima = (await r.json()).version;
        } catch { /* sin conexión al registro: se muestra "desconocido" */ }
        return { nombre, rango, instalada: instalada || String(rango).replace(/^[^\d]*/, ''), ultima, estado: diferencia(instalada || rango, ultima) };
    }));
    lista.sort((a, b) => a.nombre.localeCompare(b.nombre));
    res.json({
        node: process.version,
        consultado: new Date().toISOString(),
        pendientes: lista.filter(m => ['parche', 'menor', 'mayor'].includes(m.estado)).length,
        modulos: lista
    });
});
