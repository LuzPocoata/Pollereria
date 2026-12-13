import axios from 'axios';
import { API_URL } from './config';

// Cliente HTTP con el token de sesión. Si el token venció, vuelve al login.
const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

api.interceptors.response.use(
    (res) => res,
    (err) => {
        if (err.response?.status === 401 && localStorage.getItem('token')) {
            localStorage.clear();
            window.location.href = '/login';
        }
        return Promise.reject(err);
    }
);

export const mensajeError = (err, porDefecto = 'Ocurrió un error') =>
    err.response?.data?.mensaje || (err.request ? 'No se pudo conectar con el servidor' : porDefecto);

export default api;
