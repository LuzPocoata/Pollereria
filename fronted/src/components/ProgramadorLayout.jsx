import { useNavigate } from 'react-router-dom';
import api from '../api';
import { API_URL } from '../config';

export default function ProgramadorLayout({ children }) {
    const navigate = useNavigate();

    const cerrarSesion = async () => {
        try { await api.post('/usuarios/logout'); }
        catch (err) { console.error(err); }
        finally { localStorage.clear(); navigate('/login'); }
    };

    return (
        <div>
            <nav className="navbar" style={{background: '#343a40'}}>
                <h2>Panel del Programador</h2>
                <div className="nav-links">
                    <span style={{fontSize: '14px'}}>{localStorage.getItem('nombre')}</span>
                    <a href={`${API_URL}/docs`} target="_blank" rel="noreferrer">API (Scalar)</a>
                    <button onClick={cerrarSesion} className="btn btn-red" style={{width: 'auto', padding: '5px 15px', margin: 0}}>Salir</button>
                </div>
            </nav>
            <div style={{minHeight: '80vh', backgroundColor: '#f4f4f9'}}>{children}</div>
        </div>
    );
}
