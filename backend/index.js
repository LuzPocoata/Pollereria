import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import path from 'path';
import { fileURLToPath } from 'url';

import { conectaDB } from './config/bd.js';
import usuarioRutas from './rutas/usuarioRutas.js';
import productoRutas from './rutas/productoRutas.js';
import cotizacionRutas from './rutas/cotizacionRutas.js';
import { swaggerSpec } from './swagger.js';

// Obtener la ruta absoluta del directorio actual (necesario en ES Modules)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Hacer pública la carpeta 'uploads' para que el frontend pueda ver las imágenes
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Conectar a la base de datos
conectaDB();

// Rutas de la API
app.use('/usuarios', usuarioRutas);
app.use('/productos', productoRutas);
app.use('/cotizaciones', cotizacionRutas);

// Documentación Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

const PUERTO = 3001;
app.listen(PUERTO, () => {
    console.log(`Servidor backend en http://localhost:${PUERTO}`);
    console.log(`Documentación Swagger en http://localhost:${PUERTO}/api-docs`);
});