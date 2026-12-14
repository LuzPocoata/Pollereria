import { useNavigate } from 'react-router-dom';
import api from '../api';
import NavbarLiquido from './NavbarLiquido';

export default function DuenoLayout({ children }) {
    const navigate = useNavigate();

    const cerrarSesion = async () => {
        try { await api.post('/usuarios/logout'); }
        catch (err) { console.error(err); }
        finally { localStorage.clear(); navigate('/login'); }
    };

    const items = [
        { clave: 'productos', texto: 'Productos', icono: 'productos', to: '/dashboard-dueno', exacto: true },
        { clave: 'pedidos', texto: 'Pedidos', icono: 'pedidos', to: '/dashboard-dueno/pedidos' },
        { clave: 'proveedores', texto: 'Proveedores', icono: 'proveedores', to: '/dashboard-dueno/proveedores' },
        { clave: 'ventas', texto: 'Ventas', icono: 'ventas', to: '/dashboard-dueno/ventas' },
        { clave: 'reportes', texto: 'Reportes', icono: 'reportes', to: '/dashboard-dueno/reportes' },
        { clave: 'estadisticas', texto: 'Estadísticas', icono: 'estadisticas', to: '/dashboard-dueno/estadisticas' },
        { clave: 'accesos', texto: 'Accesos', icono: 'accesos', to: '/dashboard-dueno/accesos' },
        { clave: 'salir', texto: 'Salir', icono: 'salir', onClick: cerrarSesion }
    ];

    return (
        <div>
            <NavbarLiquido items={items} tema="verde" titulo="Panel de Administración" ancho />
            <div style={{minHeight: '80vh', backgroundColor: '#f4f4f9'}}>{children}</div>
        </div>
    );
}
