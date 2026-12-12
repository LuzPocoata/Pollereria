import { useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { API_URL } from '../config';

export default function Restablecer() {
    const { token } = useParams();
    const navigate = useNavigate();
    const [nuevaPassword, setNuevaPassword] = useState('');
    const [fuerza, setFuerza] = useState('');
    const [error, setError] = useState('');

    const validarPassword = (pass) => {
        if (pass.length === 0) return '';
        let puntos = 0;
        if (pass.length >= 8) puntos++;
        if (/[A-Z]/.test(pass)) puntos++;
        if (/[a-z]/.test(pass)) puntos++;
        if (/[0-9]/.test(pass)) puntos++;
        if (/[^A-Za-z0-9]/.test(pass)) puntos++;
        
        if (puntos <= 2) return 'Débil';
        if (puntos <= 4) return 'Intermedio';
        return 'Fuerte';
    };

    const handleChange = (e) => {
        setNuevaPassword(e.target.value);
        setFuerza(validarPassword(e.target.value));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (fuerza !== 'Fuerte') {
            setError('La contraseña debe ser Fuerte (mínimo 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial).');
            return;
        }
        try {
            await axios.post(`${API_URL}/usuarios/restablecer-password`, { token, nuevaPassword });
            alert('Contraseña actualizada exitosamente. Ya puedes iniciar sesión.');
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error al restablecer contraseña');
        }
    };

    return (
        <div className="container">
            <div className="card">
                <h2>Restablecer Contraseña</h2>
                {error && <div className="error">{error}</div>}
                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <input type="password" placeholder="Nueva Contraseña" onChange={handleChange} required />
                    </div>
                    {fuerza && (
                        <div style={{marginBottom:'15px'}}>
                            <div className={`password-strength strength-${fuerza === 'Débil' ? 'weak' : fuerza === 'Intermedio' ? 'medium' : 'strong'}`}></div>
                            <p style={{fontSize:'12px', color:'#666', margin:'5px 0 0 0'}}>Seguridad: {fuerza}</p>
                        </div>
                    )}
                    <button type="submit" className="btn btn-blue">Restablecer</button>
                </form>
            </div>
        </div>
    );
}