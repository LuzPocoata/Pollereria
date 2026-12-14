import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { API_URL } from '../config';

export default function Login() {
    const [identificador, setIdentificador] = useState('');
    const [password, setPassword] = useState('');
    const [captchaEscrito, setCaptchaEscrito] = useState('');
    const [captchaToken, setCaptchaToken] = useState('');
    const [captchaImg, setCaptchaImg] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [bloqueoHasta, setBloqueoHasta] = useState(null); // momento en que termina el bloqueo
    const [segundos, setSegundos] = useState(0);
    const [libre, setLibre] = useState(false);              // aviso verde "ya puedes intentar de nuevo"
    const navigate = useNavigate();

    // El CAPTCHA lo genera y valida el servidor
    const generarCaptcha = async () => {
        try {
            const res = await axios.get(`${API_URL}/usuarios/captcha`);
            setCaptchaEscrito('');
            setCaptchaToken(res.data.captchaToken);
            setCaptchaImg(res.data.imagen);
        } catch {
            setCaptchaImg('');
            setError('No se pudo cargar el código de seguridad. Revisa tu conexión.');
        }
    };

    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { generarCaptcha(); }, []);

    // Cuenta regresiva del bloqueo. Al terminar se quitan los avisos y se muestra el verde.
    useEffect(() => {
        if (!bloqueoHasta) return;
        const id = setInterval(() => {
            const restante = Math.ceil((bloqueoHasta - Date.now()) / 1000);
            if (restante <= 0) {
                clearInterval(id);
                setBloqueoHasta(null);
                setSegundos(0);
                setError('');
                setLibre(true);
                setTimeout(() => setLibre(false), 10000);
            } else {
                setSegundos(restante);
            }
        }, 250);
        return () => clearInterval(id);
    }, [bloqueoHasta]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLibre(false);
        try {
            const res = await axios.post(`${API_URL}/usuarios/login`, {
                identificador, password, captchaEscrito, captchaToken
            });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('rol', res.data.rol);
            localStorage.setItem('nombre', res.data.nombre);
            if (res.data.cintura_habitual) localStorage.setItem('cintura_habitual', res.data.cintura_habitual);
            else localStorage.removeItem('cintura_habitual');

            if (res.data.rol === 'dueno') navigate('/dashboard-dueno');
            else if (res.data.rol === 'programador') navigate('/programador');
            else navigate('/catalogo');
        } catch (err) {
            if (err.response?.status === 403 && err.response.data.tiempoRestante) {
                // Cuenta bloqueada: se muestra un solo aviso con la cuenta regresiva
                const espera = err.response.data.tiempoRestante;
                setSegundos(espera);
                setBloqueoHasta(Date.now() + espera * 1000);
            } else {
                setError(err.response?.data?.mensaje || 'Error de conexión');
            }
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
                    
                    {error && !bloqueoHasta && <div style={{background:'#dc3545', color:'white', padding:'10px', borderRadius:'4px', marginBottom:'20px', fontSize:'0.9rem'}}>{error}</div>}
                    {bloqueoHasta && <div style={{background:'#ffc107', color:'#333', padding:'10px', borderRadius:'4px', marginBottom:'20px', fontSize:'0.9rem'}}>Demasiados intentos. Cuenta bloqueada. Intenta de nuevo en {segundos} segundos.</div>}
                    {libre && <div style={{background:'#28a745', color:'white', padding:'10px', borderRadius:'4px', marginBottom:'20px', fontSize:'0.9rem'}}>Ya puedes intentar de nuevo.</div>}

                    <form onSubmit={handleLogin}>
                        <div className="register-input-group">
                            <label>Correo o celular</label>
                            <input type="text" value={identificador} onChange={e => setIdentificador(e.target.value)} required placeholder="correo@ejemplo.com o 71234567" autoComplete="username" />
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
                                <div style={{flex: 1, background: '#f1f1f1', textAlign: 'center', padding: '4px', borderRadius: '6px', userSelect: 'none', minHeight: '54px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                                    {captchaImg ? <img src={captchaImg} alt="Código de seguridad" style={{maxWidth: '100%', height: '54px'}} /> : <span style={{color: '#666'}}>Cargando...</span>}
                                </div>
                                <button type="button" onClick={generarCaptcha} style={{background:'#555', border:'none', borderRadius:'6px', padding:'0 15px', cursor:'pointer', fontSize: '1.2rem', color: 'white'}} title="Cambiar código">
                                    🔄
                                </button>
                            </div>
                            <input type="text" placeholder="Ingresa el código aquí" maxLength={5} autoComplete="off" value={captchaEscrito} onChange={e => setCaptchaEscrito(e.target.value)} required style={{marginTop: '10px'}} />
                        </div>

                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', fontSize: '0.85rem'}}>
                            <label style={{display: 'flex', alignItems: 'center', gap: '5px', color: '#ccc', cursor: 'pointer'}}>
                                <input type="checkbox" /> Recordarme
                            </label>
                            <Link to="/recuperar" style={{color: '#ff6b00', textDecoration: 'none'}}>¿Olvidaste tu contraseña?</Link>
                        </div>

                        <button type="submit" disabled={bloqueoHasta !== null} className="register-btn">Ingresar ahora</button>

                        <div style={{textAlign: 'center', marginTop: '20px'}}>
                            <p style={{color: '#999', fontSize: '0.85rem', marginBottom: '10px'}}>¿No tienes una cuenta?</p>
                            <Link to="/registro" style={{color: '#ff6b00', textDecoration: 'none', fontWeight: 'bold'}}>Regístrate aquí</Link>
                        </div>
                        
                        <div style={{textAlign: 'center', marginTop: '20px'}}>
                            <Link to="/" style={{color: '#ccc', textDecoration: 'none', fontSize: '0.85rem'}}>← Volver a la Presentación</Link>
                        </div>
                        <div style={{textAlign: 'center', marginTop: '12px'}}>
                            <Link to="/registro-tecnico" style={{color: '#888', textDecoration: 'none', fontSize: '0.75rem'}}>Registro técnico (programador)</Link>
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