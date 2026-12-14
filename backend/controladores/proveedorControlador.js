import { Proveedor } from '../modelo/proveedorModelo.js';
import { seguro } from '../middleware/manejoErrores.js';
import { registrarActividad } from '../utilidades/bitacora.js';

const CAMPOS = ['nombre', 'contacto', 'telefono', 'tipos_tela', 'precio_compra_metro', 'tiempo_entrega_dias'];
const datos = (b) => Object.fromEntries(CAMPOS.filter(c => b[c] !== undefined).map(c => [c, b[c] === '' ? null : b[c]]));

export const listarProveedores = seguro('Error al obtener proveedores', async (req, res) => {
    res.json(await Proveedor.findAll({ order: [['estado', 'DESC'], ['nombre', 'ASC']] }));
});

export const crearProveedor = seguro('Error al crear el proveedor', async (req, res) => {
    const nuevo = await Proveedor.create({ ...datos(req.body), estado: true });
    await registrarActividad(req, 'crear', 'proveedores', nuevo.id, nuevo.nombre);
    res.status(201).json(nuevo);
});

export const actualizarProveedor = seguro('Error al actualizar el proveedor', async (req, res) => {
    const p = await Proveedor.findByPk(req.params.id);
    if (!p) return res.status(404).json({ mensaje: 'Proveedor no encontrado' });
    await p.update(datos(req.body));
    await registrarActividad(req, 'editar', 'proveedores', p.id, p.nombre);
    res.json(p);
});

// Eliminación lógica: da de baja / reactiva
export const cambiarEstadoProveedor = seguro('Error al cambiar el estado', async (req, res) => {
    const p = await Proveedor.findByPk(req.params.id);
    if (!p) return res.status(404).json({ mensaje: 'Proveedor no encontrado' });
    await p.update({ estado: !p.estado });
    await registrarActividad(req, p.estado ? 'reactivar' : 'dar_de_baja', 'proveedores', p.id, p.nombre);
    res.json({ mensaje: p.estado ? 'Proveedor reactivado' : 'Proveedor dado de baja', estado: p.estado });
});
