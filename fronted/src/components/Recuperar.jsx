import { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { API_URL } from '../config';

export default function Recuperar() {
    const [email, setEmail] = useState('');
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMensaje('');
        setError('');
        try {
            const res = await axios.post(`${API_URL}/usuarios/solicitar-recuperacion`, { email });
            setMensaje(res.data.mensaje);
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error de conexión');
        }
    };

    return (
        /* Usamos la clase 'bg-recuperar' para el fondo */
        <div className="bg-recuperar">
            <div className="register-form-box">
                <h2>Recuperar Contraseña</h2>
                {mensaje && <div style={{background:'#28a745', color:'white', padding:'10px', borderRadius:'4px', marginBottom:'20px', fontSize:'0.9rem'}}>{mensaje}</div>}
                {error && <div style={{background:'#dc3545', color:'white', padding:'10px', borderRadius:'4px', marginBottom:'20px', fontSize:'0.9rem'}}>{error}</div>}
                
                <p style={{fontSize:'14px', color:'#ccc', marginBottom: '20px'}}>
                    Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña.
                </p>

                <form onSubmit={handleSubmit}>
                    <div className="register-input-group">
                        <label>Correo Electrónico</label>
                        <input type="email" placeholder="correo@ejemplo.com" value={email} onChange={e => setEmail(e.target.value)} required />
                    </div>
                    <button type="submit" className="register-btn">Enviar Enlace</button>
                </form>
                
                <p style={{textAlign:'center', marginTop:'20px'}}>
                    <Link to="/login" style={{color:'#ff6b00', textDecoration:'none', fontSize: '0.9rem', fontWeight: 'bold'}}>← Volver al Login</Link>
                </p>
            </div>
        </div>
    );
}