import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config';

export default function ClienteLayout({ children }) {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    const cerrarSesion = async () => {
        try {
            await axios.post(`${API_URL}/usuarios/logout`, {}, { headers: { Authorization: `Bearer ${token}` } });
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
                <div style={{display:'flex', gap:'20px', alignItems:'center'}}>
                    <Link to="/catalogo" style={{color:'white', textDecoration:'none'}}>Catálogo</Link>
                    <Link to="/mis-pedidos" style={{color:'white', textDecoration:'none'}}>Mis Pedidos</Link>
                    <Link to="/contacto-dueno" style={{color:'white', textDecoration:'none'}}>Contacto</Link>
                    <button onClick={cerrarSesion} className="btn btn-red" style={{width:'auto', padding:'5px 15px', margin:0}}>Salir</button>
                </div>
            </nav>
            <div style={{minHeight: '80vh'}}>{children}</div>
        </div>
    );
}