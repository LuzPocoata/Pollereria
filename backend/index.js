import express from 'express';
import cors from 'cors';

import usuarioRutas from './rutas/usuarioRutas.js';
import productoRutas from './rutas/productoRutas.js';
import cotizacionRutas from './rutas/cotizacionRutas.js';
import proveedorRutas from './rutas/proveedorRutas.js';
import ventaRutas from './rutas/ventaRutas.js';
import programadorRutas from './rutas/programadorRutas.js';
import telaRutas from './rutas/telaRutas.js';
import { openapi } from './docs/openapi.js';
import { rutaNoEncontrada, errorGlobal } from './middleware/manejoErrores.js';

const app = express();

// CORS: en producción define FRONTEND_URL (ej: https://pollereria-frontend.vercel.app)
const origen = process.env.FRONTEND_URL;
app.use(cors(origen ? { origin: origen.split(',').map(o => o.trim()) } : undefined));
app.use(express.json());

app.get('/', (req, res) => res.json({ ok: true, servicio: 'API Pollería La Paz', documentacion: '/docs' }));

// Documentación de la API (Scalar)
app.get('/openapi.json', (req, res) => res.json(openapi));
app.get('/docs', (req, res) => {
    res.type('html').send(`<!doctype html>
<html lang="es"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>API Pollería La Paz</title></head>
<body>
<script id="api-reference" data-url="/openapi.json"></script>
<script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
</body></html>`);
});

app.use('/usuarios', usuarioRutas);
app.use('/productos', productoRutas);
app.use('/cotizaciones', cotizacionRutas);
app.use('/proveedores', proveedorRutas);
app.use('/ventas', ventaRutas);
app.use('/programador', programadorRutas);
app.use('/telas', telaRutas);

app.use(rutaNoEncontrada);
app.use(errorGlobal);

// Solo para desarrollo local; en Vercel se exporta la app
if (!process.env.VERCEL) {
    const PUERTO = process.env.PORT || 3001;
    app.listen(PUERTO, () => console.log(`Servidor backend en http://localhost:${PUERTO}`));
}

export default app;
