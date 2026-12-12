import express from 'express';
import cors from 'cors';

import usuarioRutas from './rutas/usuarioRutas.js';
import productoRutas from './rutas/productoRutas.js';
import cotizacionRutas from './rutas/cotizacionRutas.js';

const app = express();

// CORS: en producción define FRONTEND_URL (ej: https://pollereria.vercel.app)
const origen = process.env.FRONTEND_URL;
app.use(cors(origen ? { origin: origen.split(',').map(o => o.trim()) } : undefined));
app.use(express.json());

app.get('/', (req, res) => res.json({ ok: true, servicio: 'API Pollería La Paz' }));

app.use('/usuarios', usuarioRutas);
app.use('/productos', productoRutas);
app.use('/cotizaciones', cotizacionRutas);

// Solo para desarrollo local; en Vercel se exporta la app
if (!process.env.VERCEL) {
    const PUERTO = process.env.PORT || 3001;
    app.listen(PUERTO, () => console.log(`Servidor backend en http://localhost:${PUERTO}`));
}

export default app;
