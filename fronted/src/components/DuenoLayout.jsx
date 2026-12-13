import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import api from '../api';

const ENLACES = [
    ['/dashboard-dueno', 'Productos', true],
    ['/dashboard-dueno/pedidos', 'Pedidos'],
    ['/dashboard-dueno/proveedores', 'Proveedores'],
    ['/dashboard-dueno/ventas', 'Ventas'],
    ['/dashboard-dueno/reportes', 'Reportes'],
    ['/dashboard-dueno/estadisticas', 'Estadísticas'],
    ['/dashboard-dueno/accesos', 'Accesos']
];

export default function DuenoLayout({ children }) {
    const navigate = useNavigate();
    const [abierto, setAbierto] = useState(false); // menú desplegable en celular

    const cerrarSesion = async () => {
        try { await api.post('/usuarios/logout'); }
        catch (err) { console.error(err); }
        finally { localStorage.clear(); navigate('/login'); }
    };

    return (
        <div>
            <nav className="navbar navbar-green">
                <h2>Panel de Administración</h2>
                <button className="nav-toggle" aria-label="Abrir menú" aria-expanded={abierto} onClick={() => setAbierto(a => !a)}>{abierto ? '✕' : '☰'}</button>
                <div className={`nav-links ${abierto ? 'abierto' : ''}`} onClick={() => setAbierto(false)}>
                    {ENLACES.map(([ruta, texto, exacto]) => (
                        <NavLink key={ruta} to={ruta} end={exacto} className={({ isActive }) => (isActive ? 'activo' : '')}>{texto}</NavLink>
                    ))}
                    <button onClick={cerrarSesion} className="btn btn-red" style={{width: 'auto', padding: '5px 15px', margin: 0}}>Salir</button>
                </div>
            </nav>
            <div style={{minHeight: '80vh', backgroundColor: '#f4f4f9'}}>{children}</div>
        </div>
    );
}
