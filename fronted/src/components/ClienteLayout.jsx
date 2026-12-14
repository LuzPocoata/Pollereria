import { useNavigate } from 'react-router-dom';
import api from '../api';
import NavbarLiquido from './NavbarLiquido';

export default function ClienteLayout({ children }) {
    const navigate = useNavigate();

    const cerrarSesion = async () => {
        try {
            await api.post('/usuarios/logout');
        } catch (err) { console.error(err); }
        finally {
            localStorage.clear();
            navigate('/login');
        }
    };

    const items = [
        { clave: 'catalogo', texto: 'Catálogo', icono: 'catalogo', to: '/catalogo', match: ['/cotizador'] },
        { clave: 'pedidos', texto: 'Mis Pedidos', icono: 'pedidos', to: '/mis-pedidos' },
        { clave: 'contacto', texto: 'Contacto', icono: 'contacto', to: '/contacto-dueno' },
        { clave: 'salir', texto: 'Salir', icono: 'salir', onClick: cerrarSesion }
    ];

    return (
        <div>
            <NavbarLiquido items={items} tema="rosa" />
            <div style={{minHeight: '80vh'}}>{children}</div>
        </div>
    );
}
