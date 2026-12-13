import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { API_URL } from '../config';

const ESPERA_REENVIO = 60; // segundos antes de poder pedir otro código

export default function Recuperar() {
    const navigate = useNavigate();
    const [paso, setPaso] = useState(1); // 1 = pedir el código | 2 = escribir código y nueva contraseña
    const [email, setEmail] = useState('');
    const [codigo, setCodigo] = useState('');
    const [password, setPassword] = useState('');
    const [verPassword, setVerPassword] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);
    const [espera, setEspera] = useState(0);
    const [listo, setListo] = useState(false);

    // Cuenta regresiva para poder reenviar el código
    useEffect(() => {
        if (espera <= 0) return;
        const id = setTimeout(() => setEspera(e => e - 1), 1000);
        return () => clearTimeout(id);
    }, [espera]);

    // Misma regla de seguridad que el registro: debe ser Fuerte
    const reqs = {
        length: password.length >= 8,
        upperLower: /[A-Z]/.test(password) && /[a-z]/.test(password),
        numberSymbol: /[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)
    };
    const cumplidos = Object.values(reqs).filter(Boolean).length;
    const fuerza = password.length === 0 ? { texto: '', color: 'transparent', ancho: '0%' }
        : cumplidos === 3 ? { texto: 'Fuerte', color: '#28a745', ancho: '100%' }
        : cumplidos === 2 ? { texto: 'Intermedio', color: '#ffc107', ancho: '66%' }
        : cumplidos === 1 ? { texto: 'Débil', color: '#dc3545', ancho: '33%' }
        : { texto: 'Muy Débil', color: '#dc3545', ancho: '10%' };

    const pedirCodigo = async (e) => {
        if (e) e.preventDefault();
        setMensaje(''); setError(''); setEnviando(true);
        try {
            const res = await axios.post(`${API_URL}/usuarios/solicitar-recuperacion`, { email });
            setMensaje(res.data.mensaje);
            setPaso(2);
            setEspera(ESPERA_REENVIO);
        } catch (err) {
            setError(err.response?.data?.mensaje || 'No se pudo conectar con el servidor');
        } finally {
            setEnviando(false);
        }
    };

    const cambiarPassword = async (e) => {
        e.preventDefault();
        setMensaje(''); setError('');
        if (!/^\d{6}$/.test(codigo)) return setError('El código de seguridad tiene 6 dígitos.');
        if (cumplidos < 3) return setError('La contraseña debe ser Fuerte: mínimo 8 caracteres, mayúscula y minúscula, un número y un símbolo.');
        setEnviando(true);
        try {
            const res = await axios.post(`${API_URL}/usuarios/restablecer-password`, { email, codigo, nuevaPassword: password });
            setMensaje(res.data.mensaje);
            setListo(true);
            setTimeout(() => navigate('/login'), 2500);
        } catch (err) {
            setError(err.response?.data?.mensaje || 'No se pudo conectar con el servidor');
        } finally {
            setEnviando(false);
        }
    };

    const caja = (color, texto) => (
        <div style={{background: color, color: color === '#ffc107' ? '#333' : 'white', padding: '10px', borderRadius: '4px', marginBottom: '20px', fontSize: '0.9rem'}}>{texto}</div>
    );

    return (
        /* Usamos la clase 'bg-recuperar' para el fondo */
        <div className="bg-recuperar">
            <div className="register-form-box">
                <h2>Recuperar Contraseña</h2>
                {mensaje && caja('#28a745', mensaje)}
                {error && caja('#dc3545', error)}

                {paso === 1 ? (
                    <>
                        <p style={{fontSize: '14px', color: '#ccc', marginBottom: '20px'}}>
                            Ingresa tu correo y te enviaremos un código de seguridad de 6 dígitos.
                        </p>
                        <form onSubmit={pedirCodigo}>
                            <div className="register-input-group">
                                <label>Correo Electrónico</label>
                                <input type="email" placeholder="correo@ejemplo.com" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email" />
                            </div>
                            <button type="submit" className="register-btn" disabled={enviando}>{enviando ? 'Enviando...' : 'Enviar código'}</button>
                        </form>
                    </>
                ) : (
                    <form onSubmit={cambiarPassword}>
                        <p style={{fontSize: '14px', color: '#ccc', marginBottom: '20px'}}>
                            Escribe el código que enviamos a <strong style={{color: '#fff'}}>{email}</strong> y elige tu nueva contraseña.
                        </p>

                        <div className="register-input-group">
                            <label>Código de seguridad</label>
                            <input type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="123456"
                                value={codigo} onChange={e => setCodigo(e.target.value.replace(/\D/g, '').slice(0, 6))} required disabled={listo}
                                style={{letterSpacing: '6px', fontSize: '1.2rem', textAlign: 'center'}} />
                        </div>

                        <div className="register-input-group">
                            <label>Nueva contraseña</label>
                            <div style={{position: 'relative'}}>
                                <input type={verPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required disabled={listo} placeholder="********" autoComplete="new-password" />
                                <button type="button" onClick={() => setVerPassword(v => !v)} aria-label="Mostrar u ocultar contraseña"
                                    style={{position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 0, cursor: 'pointer', fontSize: '1.1rem'}}>
                                    {verPassword ? '🙈' : '👁️'}
                                </button>
                            </div>
                        </div>

                        {password.length > 0 && (
                            <div style={{marginBottom: '15px'}}>
                                <div style={{height: '6px', background: '#444', borderRadius: '3px', overflow: 'hidden'}}>
                                    <div style={{height: '100%', width: fuerza.ancho, background: fuerza.color, transition: 'all 0.3s ease'}}></div>
                                </div>
                                <p style={{fontSize: '0.8rem', color: fuerza.color, marginTop: '5px', textAlign: 'right', fontWeight: 'bold'}}>Seguridad: {fuerza.texto}</p>
                            </div>
                        )}

                        <ul className="password-requirements">
                            <li className={reqs.length ? 'valid' : ''}>Mínimo 8 caracteres</li>
                            <li className={reqs.upperLower ? 'valid' : ''}>Mayúsculas y minúsculas</li>
                            <li className={reqs.numberSymbol ? 'valid' : ''}>Un número y un símbolo</li>
                        </ul>

                        <button type="submit" className="register-btn" disabled={enviando || listo}>{listo ? 'Redirigiendo...' : enviando ? 'Guardando...' : 'Cambiar contraseña'}</button>

                        {!listo && (
                            <p style={{textAlign: 'center', marginTop: '16px', fontSize: '0.85rem', color: '#ccc'}}>
                                ¿No te llegó?{' '}
                                {espera > 0 ? (
                                    <span>Podrás pedir otro código en {espera} s</span>
                                ) : (
                                    <button type="button" onClick={() => pedirCodigo()} disabled={enviando}
                                        style={{background: 'none', border: 0, color: '#ff6b00', cursor: 'pointer', fontWeight: 'bold', fontSize: 'inherit', padding: 0}}>Reenviar código</button>
                                )}
                                <br />
                                <button type="button" onClick={() => { setPaso(1); setMensaje(''); setError(''); setCodigo(''); }}
                                    style={{background: 'none', border: 0, color: '#ccc', cursor: 'pointer', fontSize: 'inherit', marginTop: '6px', textDecoration: 'underline'}}>Usar otro correo</button>
                            </p>
                        )}
                    </form>
                )}

                <p style={{textAlign: 'center', marginTop: '20px'}}>
                    <Link to="/login" style={{color: '#ff6b00', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 'bold'}}>← Volver al Login</Link>
                </p>
            </div>
        </div>
    );
}
