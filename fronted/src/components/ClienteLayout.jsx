import { Link, useNavigate } from 'react-router-dom';
import api from '../api';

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

    return (
        <div>
            <nav className="navbar">
                <h2>Pollería La Paz</h2>
                <div className="nav-links">
                    <Link to="/catalogo">Catálogo</Link>
                    <Link to="/mis-pedidos">Mis Pedidos</Link>
                    <Link to="/contacto-dueno">Contacto</Link>
                    <button onClick={cerrarSesion} className="btn btn-red" style={{width:'auto', padding:'5px 15px', margin:0}}>Salir</button>
                </div>
            </nav>
            <div style={{minHeight: '80vh'}}>{children}</div>
        </div>
    );
}