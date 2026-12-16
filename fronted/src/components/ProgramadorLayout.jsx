import { useNavigate } from 'react-router-dom';
import api from '../api';
import { API_URL } from '../config';
import NavbarLiquido from './NavbarLiquido';

export default function ProgramadorLayout({ children }) {
    const navigate = useNavigate();

    const cerrarSesion = async () => {
        try { await api.post('/usuarios/logout'); }
        catch (err) { console.error(err); }
        finally { localStorage.clear(); navigate('/login'); }
    };

    const items = [
        { clave: 'panel', texto: 'Panel', icono: 'panel', to: '/programador', exacto: true },
        { clave: 'api', texto: 'API (Swagger)', icono: 'api', href: `${API_URL}/docs` },
        { clave: 'salir', texto: 'Salir', icono: 'salir', onClick: cerrarSesion }
    ];

    const nombre = localStorage.getItem('nombre');

    return (
        <div>
            <NavbarLiquido items={items} tema="oscuro" titulo={nombre ? `Panel del Programador · ${nombre}` : 'Panel del Programador'} />
            <div style={{minHeight: '80vh', backgroundColor: '#f4f4f9'}}>{children}</div>
        </div>
    );
}
