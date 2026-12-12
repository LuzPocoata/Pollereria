import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config';

export default function DuenoLayout({ children }) {
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    const cerrarSesion = async () => {
        try {
            await axios.post(`${API_URL}/usuarios/logout`, {}, { headers: { Authorization: `Bearer ${token}` } });
        } catch (err) { 
            console.error(err); 
        } finally {
            localStorage.clear();
            navigate('/login');
        }
    };

    return (
        <div>
            <nav className="navbar navbar-green">
                <h2>Panel de Administración</h2>
                <div style={{display:'flex', gap:'20px', alignItems:'center'}}>
                    <Link to="/dashboard-dueno" style={{color:'white', textDecoration:'none'}}>Productos</Link>
                    <Link to="/dashboard-dueno/pedidos" style={{color:'white', textDecoration:'none'}}>Pedidos de Clientes</Link>
                    <Link to="/dashboard-dueno/estadisticas" style={{color:'white', textDecoration:'none'}}>Estadísticas</Link>
                    <button onClick={cerrarSesion} className="btn btn-red" style={{width:'auto', padding:'5px 15px', margin:0}}>Salir</button>
                </div>
            </nav>
            <div style={{minHeight: '80vh', backgroundColor: '#f4f4f9'}}>{children}</div>
        </div>
    );
}