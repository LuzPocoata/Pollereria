import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { API_URL } from '../config';

export default function Registro() {
    const [form, setForm] = useState({ nombre: '', email: '', celular: '', cintura_habitual: '', password: '' });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const reqs = {
        length: form.password.length >= 8,
        upperLower: /[A-Z]/.test(form.password) && /[a-z]/.test(form.password),
        numberSymbol: /[0-9]/.test(form.password) && /[^A-Za-z0-9]/.test(form.password)
    };

    const requisitosCumplidos = [reqs.length, reqs.upperLower, reqs.numberSymbol].filter(Boolean).length;

    const calcularFuerza = () => {
        if (form.password.length === 0) return { texto: '', color: 'transparent', ancho: '0%' };
        if (requisitosCumplidos === 1) return { texto: 'Débil', color: '#dc3545', ancho: '33%' };
        if (requisitosCumplidos === 2) return { texto: 'Intermedio', color: '#ffc107', ancho: '66%' };
        if (requisitosCumplidos === 3) return { texto: 'Fuerte', color: '#28a745', ancho: '100%' };
        return { texto: 'Muy Débil', color: '#dc3545', ancho: '10%' };
    };

    const fuerza = calcularFuerza();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (requisitosCumplidos < 3) {
            setError('La contraseña debe cumplir con los 3 requisitos (ser Fuerte) para registrarse.');
            return;
        }
        if (!/^[67]\d{7}$/.test(form.celular)) {
            setError('El celular debe tener 8 dígitos y empezar con 6 o 7.');
            return;
        }
        try {
            await axios.post(`${API_URL}/usuarios/registrar`, form);
            alert('Usuario registrado con éxito. Ahora puedes iniciar sesión.');
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.mensaje || 'Error al registrar usuario');
        }
    };

    return (
        <div className="register-container">
            {/* Lado Izquierdo con imagen de Pollera Tradicional */}
            <div className="register-left" style={{background: 'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSi4al8xGhg5kmaMj9-ORRSJ6Q04h_jqZYjsDJLEpWpE43a4b9DepoUBMA&s=10") no-repeat center center/cover'}}>
                <h1>Únete a<br/>Nosotros</h1>
                <p>Crea tu cuenta en Pollería La Paz y descubre la elegancia de nuestras prendas hechas a mano.</p>
                <div style={{display: 'flex', gap: '15px', fontSize: '1.5rem'}}>
                    <span>📘</span> <span>📸</span> <span>🐦</span> <span>▶️</span>
                </div>
            </div>

            {/* Lado Derecho con el Formulario */}
            <div className="register-right">
                <div className="register-form-box">
                    <h2>Crear Cuenta</h2>
                    
                    {error && <div style={{background:'#dc3545', color:'white', padding:'10px', borderRadius:'4px', marginBottom:'20px', fontSize:'0.9rem'}}>{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="register-input-group">
                            <label>Nombre Completo</label>
                            <input type="text" name="nombre" value={form.nombre} onChange={handleChange} required placeholder="Ingresa tu nombre" />
                        </div>
                        
                        <div className="register-input-group">
                            <label>Correo Electrónico</label>
                            <input type="email" name="email" value={form.email} onChange={handleChange} required placeholder="correo@ejemplo.com" />
                        </div>
                        
                        <div className="register-input-group">
                            <label>Celular</label>
                            <input type="tel" name="celular" value={form.celular} onChange={e => setForm({ ...form, celular: e.target.value.replace(/\D/g, '').slice(0, 8) })} required placeholder="71234567" inputMode="numeric" />
                        </div>

                        <div className="register-input-group">
                            <label>Cintura habitual (cm) - opcional</label>
                            <input type="number" name="cintura_habitual" value={form.cintura_habitual} onChange={handleChange} placeholder="Ej: 70" min="40" max="200" step="0.5" />
                        </div>

                        <div className="register-input-group">
                            <label>Contraseña</label>
                            <input type="password" name="password" value={form.password} onChange={handleChange} required placeholder="********" />
                        </div>

                        {form.password.length > 0 && (
                            <div style={{marginBottom: '15px'}}>
                                <div style={{height: '6px', background: '#444', borderRadius: '3px', overflow: 'hidden'}}>
                                    <div style={{height: '100%', width: fuerza.ancho, background: fuerza.color, transition: 'all 0.3s ease'}}></div>
                                </div>
                                <p style={{fontSize: '0.8rem', color: fuerza.color, marginTop: '5px', textAlign: 'right', fontWeight: 'bold'}}>
                                    Seguridad: {fuerza.texto}
                                </p>
                            </div>
                        )}

                        <ul className="password-requirements">
                            <li className={reqs.length ? 'valid' : ''}>
                                <span className="icon">{reqs.length ? '✅' : '⭕'}</span> Ingrese al menos 8 caracteres.
                            </li>
                            <li className={reqs.upperLower ? 'valid' : ''}>
                                <span className="icon">{reqs.upperLower ? '✅' : '⭕'}</span> Use letras mayúsculas y minúsculas.
                            </li>
                            <li className={reqs.numberSymbol ? 'valid' : ''}>
                                <span className="icon">{reqs.numberSymbol ? '✅' : '⭕'}</span> Ingrese al menos un número y un símbolo (como !@#$%^).
                            </li>
                        </ul>

                        <button type="submit" className="register-btn">Registrarse ahora</button>

                        <div style={{textAlign: 'center', marginTop: '20px', fontSize: '0.85rem', color: '#999'}}>
                            <p>Al hacer clic en "Registrarse ahora" aceptas nuestros</p>
                            <p><a href="#" style={{color: '#ccc'}}>Términos de Servicio</a> | <a href="#" style={{color: '#ccc'}}>Política de Privacidad</a></p>
                        </div>
                        
                        <div style={{textAlign: 'center', marginTop: '15px'}}>
                            <Link to="/login" style={{color: '#ff6b00', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 'bold'}}>¿Ya tienes cuenta? Inicia Sesión</Link>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}