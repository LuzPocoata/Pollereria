import { Op } from 'sequelize';
import bcrypt from 'bcryptjs';
import { Usuario } from '../modelo/usuarioModelo.js';
import { Producto } from '../modelo/productoModelo.js';
import { Tela } from '../modelo/telaModelo.js';
import { Cotizacion } from '../modelo/cotizacionModelo.js';
import { Proveedor } from '../modelo/proveedorModelo.js';
import { Venta } from '../modelo/ventaModelo.js';
import { seguro } from '../middleware/manejoErrores.js';
import { registrarActividad } from '../utilidades/bitacora.js';
import { fuerzaPassword } from './usuarioControlador.js';

// ---------- Definición de las tablas que el Programador puede gestionar ----------
// t: str | email | cel | int | num | bool | enum
const ESTADOS_PEDIDO = ['pendiente', 'en_proceso', 'entregado', 'cancelado'];

export const TABLAS = {
    usuarios: {
        titulo: 'Usuarios', modelo: Usuario, buscar: ['nombre', 'email', 'celular'], toggle: 'estado', crear: false,
        columnas: [['id', 'N°'], ['nombre', 'Nombre'], ['email', 'Correo'], ['celular', 'Celular'], ['rol', 'Rol'], ['estado', 'Activo'], ['cintura_habitual', 'Cintura'], ['bloqueado_hasta', 'Bloqueado hasta']],
        campos: {
            nombre: { t: 'str', min: 3, max: 100, etiqueta: 'Nombre' },
            email: { t: 'email', etiqueta: 'Correo' },
            celular: { t: 'cel', nulo: true, etiqueta: 'Celular' },
            rol: { t: 'enum', valores: ['cliente', 'dueno', 'programador'], etiqueta: 'Rol' },
            estado: { t: 'bool', etiqueta: 'Activo' },
            cintura_habitual: { t: 'num', min: 40, max: 200, nulo: true, etiqueta: 'Cintura (cm)' }
        }
    },
    productos: {
        titulo: 'Productos', modelo: Producto, buscar: ['nombre', 'tipo_tela', 'color_tela'], toggle: 'estado', crear: true,
        requeridos: ['nombre', 'tipo_tela', 'color_tela', 'precio_base'],
        columnas: [['id', 'N°'], ['nombre', 'Nombre'], ['tipo_tela', 'Tela'], ['color_tela', 'Color'], ['precio_base', 'Base'], ['precio_metro', 'Metro'], ['precio_vasta', 'Vasta'], ['estado', 'Activo']],
        campos: {
            nombre: { t: 'str', min: 3, max: 100, etiqueta: 'Nombre' },
            tipo_tela: { t: 'str', min: 2, max: 50, etiqueta: 'Tipo de tela' },
            color_tela: { t: 'str', min: 2, max: 50, etiqueta: 'Color' },
            descripcion: { t: 'str', max: 500, nulo: true, etiqueta: 'Descripción' },
            precio_base: { t: 'num', min: 1, max: 100000, etiqueta: 'Precio base' },
            precio_metro: { t: 'num', min: 0, max: 10000, etiqueta: 'Precio por metro' },
            precio_vasta: { t: 'num', min: 0, max: 10000, etiqueta: 'Precio por vasta' },
            estado: { t: 'bool', etiqueta: 'Activo' }
        }
    },
    telas: {
        titulo: 'Telas', modelo: Tela, buscar: ['nombre', 'descripcion'], toggle: 'estado', crear: true, requeridos: ['nombre'],
        columnas: [['id', 'N°'], ['nombre', 'Nombre'], ['descripcion', 'Descripción'], ['estado', 'Activa']],
        campos: {
            nombre: { t: 'str', min: 3, max: 50, etiqueta: 'Nombre' },
            descripcion: { t: 'str', max: 200, nulo: true, etiqueta: 'Descripción' },
            estado: { t: 'bool', etiqueta: 'Activa' }
        }
    },
    cotizaciones: {
        titulo: 'Pedidos', modelo: Cotizacion, buscar: [], toggle: null, crear: false,
        columnas: [['id', 'N°'], ['usuario_id', 'Cliente (id)'], ['producto_id', 'Producto (id)'], ['metros', 'Metros'], ['vastas', 'Vastas'], ['alto_falda', 'Alto'], ['cintura', 'Cintura'], ['cantidad_adornos', 'Adornos'], ['total', 'Total'], ['estado', 'Estado'], ['fecha', 'Fecha']],
        campos: { estado: { t: 'enum', valores: ESTADOS_PEDIDO, etiqueta: 'Estado' } }
    },
    proveedores: {
        titulo: 'Proveedores', modelo: Proveedor, buscar: ['nombre', 'contacto', 'tipos_tela'], toggle: 'estado', crear: true,
        requeridos: ['nombre', 'tipos_tela', 'precio_compra_metro', 'tiempo_entrega_dias'],
        columnas: [['id', 'N°'], ['nombre', 'Nombre'], ['contacto', 'Contacto'], ['telefono', 'Teléfono'], ['tipos_tela', 'Telas'], ['precio_compra_metro', 'Compra/m'], ['tiempo_entrega_dias', 'Entrega (días)'], ['estado', 'Activo']],
        campos: {
            nombre: { t: 'str', min: 3, max: 100, etiqueta: 'Nombre' },
            contacto: { t: 'str', max: 100, nulo: true, etiqueta: 'Contacto' },
            telefono: { t: 'str', max: 20, nulo: true, etiqueta: 'Teléfono' },
            tipos_tela: { t: 'str', min: 3, max: 200, etiqueta: 'Tipos de tela' },
            precio_compra_metro: { t: 'num', min: 0, max: 10000, etiqueta: 'Precio de compra por metro' },
            tiempo_entrega_dias: { t: 'int', min: 0, max: 365, etiqueta: 'Entrega (días)' },
            estado: { t: 'bool', etiqueta: 'Activo' }
        }
    },
    ventas: {
        titulo: 'Ventas', modelo: Venta, buscar: ['descripcion'], toggle: 'estado', crear: false,
        columnas: [['id', 'N°'], ['tipo', 'Tipo'], ['descripcion', 'Descripción'], ['cantidad', 'Cant.'], ['total', 'Total'], ['fecha', 'Fecha'], ['estado', 'Vigente']],
        campos: { descripcion: { t: 'str', max: 200, nulo: true, etiqueta: 'Descripción' }, estado: { t: 'bool', etiqueta: 'Vigente' } }
    }
};

// ---------- Validación genérica de campos ----------
export const validarCampos = (cfg, body, crear) => {
    const datos = {};
    const faltantes = (crear ? cfg.requeridos || [] : []).filter(c => body[c] === undefined || body[c] === '' || body[c] === null);
    if (faltantes.length) return { error: `Faltan campos obligatorios: ${faltantes.map(c => cfg.campos[c].etiqueta).join(', ')}` };

    for (const [campo, def] of Object.entries(cfg.campos)) {
        if (body[campo] === undefined) continue;
        let v = body[campo];
        const nombre = def.etiqueta;
        if ((v === '' || v === null) && def.nulo) { datos[campo] = null; continue; }
        if (v === '' || v === null) return { error: `${nombre} no puede estar vacío` };

        switch (def.t) {
            case 'str':
                v = String(v).trim();
                if (def.min && v.length < def.min) return { error: `${nombre}: mínimo ${def.min} caracteres` };
                if (def.max && v.length > def.max) return { error: `${nombre}: máximo ${def.max} caracteres` };
                break;
            case 'email':
                v = String(v).trim().toLowerCase();
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || v.length > 100) return { error: `${nombre} inválido` };
                break;
            case 'cel':
                v = String(v).replace(/\D/g, '');
                if (!/^[67]\d{7}$/.test(v)) return { error: `${nombre} inválido: 8 dígitos que empiecen con 6 o 7` };
                break;
            case 'int':
            case 'num': {
                v = Number(v);
                if (!Number.isFinite(v) || (def.t === 'int' && !Number.isInteger(v))) return { error: `${nombre} debe ser un número${def.t === 'int' ? ' entero' : ''}` };
                if (def.min !== undefined && v < def.min) return { error: `${nombre}: mínimo ${def.min}` };
                if (def.max !== undefined && v > def.max) return { error: `${nombre}: máximo ${def.max}` };
                break;
            }
            case 'bool':
                if (typeof v === 'string') v = v === 'true';
                v = Boolean(v);
                break;
            case 'enum':
                if (!def.valores.includes(v)) return { error: `${nombre}: valor no permitido` };
                break;
        }
        datos[campo] = v;
    }
    return { datos };
};

const obtenerTabla = (req, res) => {
    const cfg = TABLAS[req.params.tabla];
    if (!cfg) { res.status(404).json({ mensaje: 'Tabla no disponible' }); return null; }
    return cfg;
};

// ¿Quedaría al menos un programador activo si se aplica este cambio? (evita quedarse sin acceso)
const protegerProgramador = async (req, usuario, cambios) => {
    if (usuario.rol !== 'programador') return null;
    const pierde = (cambios.rol !== undefined && cambios.rol !== 'programador') || cambios.estado === false;
    if (!pierde) return null;
    if (usuario.id === req.usuario.id) return 'No puedes quitarte tu propio acceso de programador.';
    const otros = await Usuario.count({ where: { rol: 'programador', estado: true, id: { [Op.ne]: usuario.id } } });
    return otros === 0 ? 'Debe quedar al menos un programador activo.' : null;
};

// ---------- Listar ----------
export const listarTabla = seguro('Error al consultar la tabla', async (req, res) => {
    const cfg = obtenerTabla(req, res); if (!cfg) return;
    const limite = Math.min(parseInt(req.query.limite) || 15, 100);
    const pagina = Math.max(parseInt(req.query.pagina) || 1, 1);
    const where = {};
    const q = String(req.query.buscar || '').trim();
    if (q) {
        const condiciones = cfg.buscar.map(c => ({ [c]: { [Op.iLike]: `%${q}%` } }));
        if (/^\d+$/.test(q)) condiciones.push({ id: Number(q) });
        if (condiciones.length) where[Op.or] = condiciones;
    }
    const { rows, count } = await cfg.modelo.findAndCountAll({
        where, attributes: cfg.columnas.map(c => c[0]), order: [['id', 'DESC']], limit: limite, offset: (pagina - 1) * limite, raw: true
    });
    res.json({
        tabla: req.params.tabla, titulo: cfg.titulo,
        columnas: cfg.columnas.map(([campo, etiqueta]) => ({ campo, etiqueta })),
        campos: Object.entries(cfg.campos).map(([campo, d]) => ({ campo, etiqueta: d.etiqueta, tipo: d.t, valores: d.valores || null, requerido: (cfg.requeridos || []).includes(campo) })),
        puedeCrear: cfg.crear, puedeInhabilitar: Boolean(cfg.toggle),
        filas: rows, total: count, pagina, paginas: Math.max(Math.ceil(count / limite), 1)
    });
});

// ---------- Crear ----------
export const crearRegistro = seguro('Error al crear el registro', async (req, res) => {
    const cfg = obtenerTabla(req, res); if (!cfg) return;
    if (!cfg.crear) return res.status(400).json({ mensaje: 'En esta tabla no se pueden crear registros desde aquí' });
    const { datos, error } = validarCampos(cfg, req.body, true);
    if (error) return res.status(400).json({ mensaje: error });
    try {
        const nuevo = await cfg.modelo.create(datos);
        await registrarActividad(req, 'crear', req.params.tabla, nuevo.id, JSON.stringify(datos).slice(0, 300));
        res.status(201).json({ mensaje: 'Registro creado', id: nuevo.id });
    } catch (e) {
        if (e.name === 'SequelizeUniqueConstraintError') return res.status(400).json({ mensaje: 'Ya existe un registro con ese valor único (por ejemplo, el nombre)' });
        throw e;
    }
});

// ---------- Editar ----------
export const editarRegistro = seguro('Error al editar el registro', async (req, res) => {
    const cfg = obtenerTabla(req, res); if (!cfg) return;
    const registro = await cfg.modelo.findByPk(req.params.id);
    if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
    const { datos, error } = validarCampos(cfg, req.body, false);
    if (error) return res.status(400).json({ mensaje: error });
    if (!Object.keys(datos).length) return res.status(400).json({ mensaje: 'No hay cambios para guardar' });

    if (req.params.tabla === 'usuarios') {
        const bloqueo = await protegerProgramador(req, registro, datos);
        if (bloqueo) return res.status(400).json({ mensaje: bloqueo });
    }
    try {
        await registro.update(datos);
    } catch (e) {
        if (e.name === 'SequelizeUniqueConstraintError') return res.status(400).json({ mensaje: 'Ese valor ya está en uso (correo, celular o nombre repetido)' });
        throw e;
    }
    await registrarActividad(req, 'editar', req.params.tabla, registro.id, JSON.stringify(datos).slice(0, 300));
    res.json({ mensaje: 'Registro actualizado' });
});

// ---------- Inhabilitar / habilitar (eliminación lógica) ----------
export const alternarEstado = seguro('Error al cambiar el estado', async (req, res) => {
    const cfg = obtenerTabla(req, res); if (!cfg) return;
    if (!cfg.toggle) return res.status(400).json({ mensaje: 'Esta tabla no se inhabilita; edita el estado del registro' });
    const registro = await cfg.modelo.findByPk(req.params.id);
    if (!registro) return res.status(404).json({ mensaje: 'Registro no encontrado' });
    const nuevo = !registro[cfg.toggle];
    if (req.params.tabla === 'usuarios') {
        const bloqueo = await protegerProgramador(req, registro, { estado: nuevo });
        if (bloqueo) return res.status(400).json({ mensaje: bloqueo });
    }
    await registro.update({ [cfg.toggle]: nuevo });
    await registrarActividad(req, nuevo ? 'habilitar' : 'inhabilitar', req.params.tabla, registro.id);
    res.json({ mensaje: nuevo ? 'Registro habilitado' : 'Registro inhabilitado', estado: nuevo });
});

// ---------- Exportar a CSV ----------
export const exportarTabla = seguro('Error al exportar la tabla', async (req, res) => {
    const cfg = obtenerTabla(req, res); if (!cfg) return;
    const filas = await cfg.modelo.findAll({ attributes: cfg.columnas.map(c => c[0]), order: [['id', 'ASC']], raw: true });
    const esc = (v) => {
        if (v === null || v === undefined) return '';
        const s = v instanceof Date ? v.toISOString() : String(v);
        return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [cfg.columnas.map(c => esc(c[1])).join(';'), ...filas.map(f => cfg.columnas.map(c => esc(f[c[0]])).join(';'))].join('\r\n');
    await registrarActividad(req, 'exportar', req.params.tabla, null, `${filas.length} filas`);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${req.params.tabla}.csv"`);
    res.send('\ufeff' + csv);
});

// ---------- Usuarios: crear cuentas de cualquier rol, desbloquear y cambiar contraseña ----------
export const crearUsuario = seguro('Error al crear el usuario', async (req, res) => {
    const { nombre, rol, password } = req.body;
    const email = String(req.body.email).trim().toLowerCase();
    const celular = req.body.celular ? String(req.body.celular).replace(/\D/g, '') : null;
    if (fuerzaPassword(password) < 3) return res.status(400).json({ mensaje: 'La contraseña debe ser Fuerte: 8+ caracteres, mayúsculas y minúsculas, un número y un símbolo.' });
    if (await Usuario.findOne({ where: { email } })) return res.status(400).json({ mensaje: 'El correo ya está registrado' });
    if (celular && await Usuario.findOne({ where: { celular } })) return res.status(400).json({ mensaje: 'El celular ya está registrado' });
    const nuevo = await Usuario.create({ nombre: nombre.trim(), email, celular, rol, password: await bcrypt.hash(password, 10) });
    await registrarActividad(req, 'crear', 'usuarios', nuevo.id, `Cuenta ${rol}: ${email}`);
    res.status(201).json({ mensaje: 'Usuario creado', id: nuevo.id });
});

export const desbloquearUsuario = seguro('Error al desbloquear', async (req, res) => {
    const u = await Usuario.findByPk(req.params.id);
    if (!u) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    await u.update({ intentos_fallidos: 0, bloqueado_hasta: null, reset_token: null, reset_token_expira: null, reset_intentos: 0 });
    await registrarActividad(req, 'desbloquear', 'usuarios', u.id, u.email);
    res.json({ mensaje: 'Usuario desbloqueado' });
});

export const cambiarPasswordUsuario = seguro('Error al cambiar la contraseña', async (req, res) => {
    const u = await Usuario.findByPk(req.params.id);
    if (!u) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    const { password } = req.body;
    if (fuerzaPassword(password) < 3) return res.status(400).json({ mensaje: 'La contraseña debe ser Fuerte: 8+ caracteres, mayúsculas y minúsculas, un número y un símbolo.' });
    await u.update({ password: await bcrypt.hash(password, 10), intentos_fallidos: 0, bloqueado_hasta: null });
    await registrarActividad(req, 'cambiar_password', 'usuarios', u.id, u.email);
    res.json({ mensaje: 'Contraseña actualizada' });
});
