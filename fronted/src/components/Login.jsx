import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { API_URL } from '../config';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [captchaEscrito, setCaptchaEscrito] = useState('');
    const [captchaGenerado, setCaptchaGenerado] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [bloqueo, setBloqueo] = useState(null);
    const navigate = useNavigate();

    const generarCaptcha = () => {
        const caracteres = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let resultado = '';
        for (let i = 0; i < 4; i++) {
            resultado += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
        }
        setCaptchaGenerado(resultado);
        setCaptchaEscrito('');
    };

    useEffect(() => { generarCaptcha(); }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const res = await axios.post(`${API_URL}/usuarios/login`, { 
                email, password, captchaEscrito, captchaGenerado 
            });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('rol', res.data.rol);
            localStorage.setItem('nombre', res.data.nombre);
            
            if (res.data.rol === 'dueno') navigate('/dashboard-dueno');
            else navigate('/catalogo');
        } catch (err) {
            if (err.response && err.response.status === 403) {
                setBloqueo(err.response.data.tiempoRestante || 20);
                setTimeout(() => setBloqueo(null), 20000);
            }
            setError(err.response?.data?.mensaje || 'Error de conexión');
            generarCaptcha();
        }
    };

    return (
        /* Usamos el contenedor normal, sin 'reverse' */
        <div className="register-container">
            
            {/* 1. PRIMERO EL FORMULARIO (Quedará a la izquierda) */}
            <div className="register-right">
                <div className="register-form-box">
                    <h2>Iniciar Sesión</h2>
                    
                    {error && <div style={{background:'#dc3545', color:'white', padding:'10px', borderRadius:'4px', marginBottom:'20px', fontSize:'0.9rem'}}>{error}</div>}
                    {bloqueo && <div style={{background:'#ffc107', color:'#333', padding:'10px', borderRadius:'4px', marginBottom:'20px', fontSize:'0.9rem'}}>Cuenta bloqueada. Intenta en {bloqueo} segundos.</div>}

                    <form onSubmit={handleLogin}>
                        <div className="register-input-group">
                            <label>Usuario (Correo)</label>
                            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="correo@ejemplo.com" />
                        </div>
                        
                        <div className="register-input-group">
                            <label>Contraseña</label>
                            <div style={{position: 'relative'}}>
                                <input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} required placeholder="********" style={{paddingRight: '40px'}} />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#ccc'}}>
                                    {showPassword ? '🙈' : '👁️'}
                                </button>
                            </div>
                        </div>

                        <div className="register-input-group">
                            <label>Código de Seguridad</label>
                            <div style={{display: 'flex', gap: '10px', marginBottom: '10px'}}>
                                <div style={{flex: 1, background: '#e0f7fa', color: '#333', textAlign: 'center', fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '5px', padding: '10px', borderRadius: '6px', userSelect: 'none', textDecoration: 'line-through'}}>
                                    {captchaGenerado}
                                </div>
                                <button type="button" onClick={generarCaptcha} style={{background:'#555', border:'none', borderRadius:'6px', padding:'0 15px', cursor:'pointer', fontSize: '1.2rem', color: 'white'}} title="Cambiar código">
                                    🔄
                                </button>
                            </div>
                            <input type="text" placeholder="Ingresa el código aquí" value={captchaEscrito} onChange={e => setCaptchaEscrito(e.target.value)} required style={{marginTop: '10px'}} />
                        </div>

                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', fontSize: '0.85rem'}}>
                            <label style={{display: 'flex', alignItems: 'center', gap: '5px', color: '#ccc', cursor: 'pointer'}}>
                                <input type="checkbox" /> Recordarme
                            </label>
                            <Link to="/recuperar" style={{color: '#ff6b00', textDecoration: 'none'}}>¿Olvidaste tu contraseña?</Link>
                        </div>

                        <button type="submit" disabled={bloqueo !== null} className="register-btn">Ingresar ahora</button>

                        <div style={{textAlign: 'center', marginTop: '20px'}}>
                            <p style={{color: '#999', fontSize: '0.85rem', marginBottom: '10px'}}>¿No tienes una cuenta?</p>
                            <Link to="/registro" style={{color: '#ff6b00', textDecoration: 'none', fontWeight: 'bold'}}>Regístrate aquí</Link>
                        </div>
                        
                        <div style={{textAlign: 'center', marginTop: '20px'}}>
                            <Link to="/" style={{color: '#ccc', textDecoration: 'none', fontSize: '0.85rem'}}>← Volver a la Presentación</Link>
                        </div>
                    </form>
                </div>
            </div>

            {/* 2. SEGUNDO LA IMAGEN (Quedará a la derecha) */}
            <div className="register-left" style={{background: 'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.5)), url("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTSSsXIXMINXWUZCFi6HsoAtonY26FolJeVGkjs-OZa0cHA3TzHjquI5fU&s=10") no-repeat center center/cover'}}>
                <h1>Bienvenido<br/>de Vuelta</h1>
                <p>Ingresa a tu cuenta para descubrir las mejores polleras paceñas, hechas a mano y con el estilo que buscas.</p>
                <div style={{display: 'flex', gap: '15px', fontSize: '1.5rem'}}>
                    <span>📘</span> <span>📸</span> <span>🐦</span> <span>▶️</span>
                </div>
            </div>
        </div>
    );
}