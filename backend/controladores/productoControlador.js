import { Producto } from '../modelo/productoModelo.js';
import { seguro } from '../middleware/manejoErrores.js';
import { registrarActividad } from '../utilidades/bitacora.js';

const archivoADataUrl = (file) => `data:${file.mimetype};base64,${file.buffer.toString('base64')}`;

// Campos que el dueño puede escribir (evita que se modifique id o estado por esta vía)
const CAMPOS = ['nombre', 'tipo_tela', 'color_tela', 'descripcion', 'precio_base', 'precio_metro', 'precio_vasta'];
const soloPermitidos = (body) => Object.fromEntries(
    CAMPOS.filter(c => body[c] !== undefined && body[c] !== '').map(c => [c, body[c]])
);

// Catálogo público: solo productos habilitados
export const obtProductos = seguro('Error al obtener productos', async (req, res) => {
    res.json(await Producto.findAll({ where: { estado: true }, order: [['id', 'ASC']] }));
});

// Dueño: todos (habilitados e inhabilitados)
export const obtTodosProductos = seguro('Error al obtener productos', async (req, res) => {
    res.json(await Producto.findAll({ order: [['id', 'ASC']] }));
});

export const insertaProducto = seguro('Error al crear producto', async (req, res) => {
    const datos = soloPermitidos(req.body);
    const imagen_url = req.file ? archivoADataUrl(req.file) : (req.body.imagen_url || null);
    const producto = await Producto.create({ ...datos, imagen_url, estado: true });
    await registrarActividad(req, 'crear', 'productos', producto.id, datos.nombre);
    res.status(201).json(producto);
});

export const actualizaProducto = seguro('Error interno al actualizar producto', async (req, res) => {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });

    const datos = soloPermitidos(req.body);
    if (req.file) datos.imagen_url = archivoADataUrl(req.file);
    await producto.update(datos);
    await registrarActividad(req, 'editar', 'productos', producto.id, Object.keys(datos).join(', '));

    const { imagen_url, ...resto } = producto.toJSON(); // no devolvemos la imagen completa
    res.json({ mensaje: 'Producto actualizado', producto: resto });
});

// Eliminación LÓGICA: habilita / inhabilita (el registro nunca se borra)
export const eliminaProducto = seguro('Error al cambiar estado del producto', async (req, res) => {
    const producto = await Producto.findByPk(req.params.id);
    if (!producto) return res.status(404).json({ mensaje: 'Producto no encontrado' });
    await producto.update({ estado: !producto.estado });
    await registrarActividad(req, producto.estado ? 'habilitar' : 'inhabilitar', 'productos', producto.id, producto.nombre);
    res.json({ mensaje: `Producto ${producto.estado ? 'habilitado' : 'inhabilitado'}`, estado: producto.estado });
});
