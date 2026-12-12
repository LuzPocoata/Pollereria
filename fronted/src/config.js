// URL del backend. En Vercel se define con la variable VITE_API_URL (sin "/" final).
export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
