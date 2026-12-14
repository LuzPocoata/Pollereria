import express from 'express';
import { Tela } from '../modelo/telaModelo.js';
import { verificarToken } from '../middleware/authMiddleware.js';
import { seguro } from '../middleware/manejoErrores.js';

const rutas = express.Router();

// Telas activas: el dueño las usa como sugerencias al crear productos
rutas.get('/', verificarToken, seguro('Error al obtener las telas', async (req, res) => {
    if (!['dueno', 'programador'].includes(req.usuario.rol)) return res.status(403).json({ mensaje: 'Acceso denegado' });
    res.json(await Tela.findAll({ where: { estado: true }, order: [['nombre', 'ASC']] }));
}));

export default rutas;
