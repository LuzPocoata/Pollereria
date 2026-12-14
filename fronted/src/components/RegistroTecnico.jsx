import { useState, useEffect } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { API_URL } from '../config';

// Registro de una cuenta técnica (rol Programador). Requiere el código técnico del sistema y el CAPTCHA.
export default function RegistroTecnico() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ nombre: '', email: '', celular: '', password: '', codigoTecnico: '' });
    const [captchaToken, setCaptchaToken] = useState('');
    const [captchaImg, setCaptchaImg] = useState('');
    const [captchaEscrito, setCaptchaEscrito] = useState('');
    const [verPassword, setVerPassword] = useState(false);
    const [mensaje, setMensaje] = useState('');
    const [error, setError] = useState('');
    const [enviando, setEnviando] = useState(false);

    const cargarCaptcha = async () => {
        try {
            const res = await axios.get(`${API_URL}/usuarios/captcha`);
            setCaptchaToken(res.data.captchaToken);
            setCaptchaImg(res.data.imagen);
            setCaptchaEscrito('');
        } catch { setCaptchaImg(''); }
    };
    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { cargarCaptcha(); }, []);

    const p = form.password;
    const reqs = { length: p.length >= 8, upperLower: /[A-Z]/.test(p) && /[a-z]/.test(p), numberSymbol: /[0-9]/.test(p) && /[^A-Za-z0-9]/.test(p) };
    const cumplidos = Object.values(reqs).filter(Boolean).length;
    const fuerza = p.length === 0 ? { texto: '', color: 'transparent', ancho: '0%' }
        : cumplidos === 3 ? { texto: 'Fuerte', color: '#28a745', ancho: '100%' }
        : cumplidos === 2 ? { texto: 'Intermedio', color: '#ffc107', ancho: '66%' }
        : { texto: 'Débil', color: '#dc3545', ancho: '33%' };

    const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const enviar = async (e) => {
        e.preventDefault();
        setError(''); setMensaje('');
        if (form.celular && !/^[67]\d{7}$/.test(form.celular)) return setError('El celular debe tener 8 dígitos y empezar con 6 o 7.');
        if (cumplidos < 3) return setError('La contraseña debe ser Fuerte: 8+ caracteres, mayúsculas y minúsculas, un número y un símbolo.');
        setEnviando(true);
        try {
            const res = await axios.post(`${API_URL}/usuarios/registrar-tecnico`, { ...form, captchaEscrito, captchaToken });
            setMensaje(res.data.mensaje);
            setTimeout(() => navigate('/login'), 2500);
        } catch (err) {
            setError(err.response?.data?.mensaje || 'No se pudo conectar con el servidor');
            cargarCaptcha();
        } finally { setEnviando(false); }
    };

    const caja = (color, texto) => <div style={{background: color, color: 'white', padding: '10px', borderRadius: '4px', marginBottom: '20px', fontSize: '0.9rem'}}>{texto}</div>;

    return (
        <div className="bg-recuperar">
            <div className="register-form-box">
                <h2>Registro Técnico</h2>
                <p style={{fontSize: '14px', color: '#ccc', marginBottom: '20px'}}>Cuenta de programador (administrador técnico). Necesitas el código técnico del sistema.</p>
                {mensaje && caja('#28a745', mensaje)}
                {error && caja('#dc3545', error)}

                <form onSubmit={enviar}>
                    <div className="register-input-group"><label>Nombre completo</label><input name="nombre" value={form.nombre} onChange={cambiar} required minLength={3} maxLength={100} placeholder="Tu nombre" /></div>
                    <div className="register-input-group"><label>Correo electrónico</label><input type="email" name="email" value={form.email} onChange={cambiar} required placeholder="correo@ejemplo.com" autoComplete="email" /></div>
                    <div className="register-input-group"><label>Celular (opcional)</label><input name="celular" value={form.celular} onChange={e => setForm({ ...form, celular: e.target.value.replace(/\D/g, '').slice(0, 8) })} placeholder="71234567" inputMode="numeric" /></div>

                    <div className="register-input-group">
                        <label>Contraseña</label>
                        <div style={{position: 'relative'}}>
                            <input type={verPassword ? 'text' : 'password'} name="password" value={form.password} onChange={cambiar} required placeholder="********" autoComplete="new-password" />
                            <button type="button" onClick={() => setVerPassword(v => !v)} aria-label="Mostrar u ocultar contraseña" style={{position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 0, cursor: 'pointer', fontSize: '1.1rem'}}>{verPassword ? '🙈' : '👁️'}</button>
                        </div>
                    </div>
                    {p.length > 0 && (
                        <div style={{marginBottom: '15px'}}>
                            <div style={{height: '6px', background: '#444', borderRadius: '3px', overflow: 'hidden'}}><div style={{height: '100%', width: fuerza.ancho, background: fuerza.color, transition: 'all 0.3s ease'}}></div></div>
                            <p style={{fontSize: '0.8rem', color: fuerza.color, marginTop: '5px', textAlign: 'right', fontWeight: 'bold'}}>Seguridad: {fuerza.texto}</p>
                        </div>
                    )}

                    <div className="register-input-group"><label>Código técnico</label><input type="password" name="codigoTecnico" value={form.codigoTecnico} onChange={cambiar} required placeholder="Código entregado por el administrador" autoComplete="off" /></div>

                    <div className="register-input-group">
                        <label>Código de seguridad (captcha)</label>
                        <div style={{display: 'flex', gap: '10px', marginBottom: '10px'}}>
                            <div style={{flex: 1, background: '#f1f1f1', textAlign: 'center', padding: '4px', borderRadius: '6px', minHeight: '54px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                                {captchaImg ? <img src={captchaImg} alt="Código de seguridad" style={{maxWidth: '100%', height: '54px'}} /> : <span style={{color: '#666'}}>Cargando...</span>}
                            </div>
                            <button type="button" onClick={cargarCaptcha} aria-label="Nuevo código" style={{width: '54px', background: '#555', border: 0, borderRadius: '6px', cursor: 'pointer', fontSize: '1.2rem'}}>🔄</button>
                        </div>
                        <input value={captchaEscrito} onChange={e => setCaptchaEscrito(e.target.value)} required maxLength={5} placeholder="Ingresa el código aquí" autoComplete="off" />
                    </div>

                    <button type="submit" className="register-btn" disabled={enviando}>{enviando ? 'Registrando...' : 'Crear cuenta técnica'}</button>
                </form>

                <p style={{textAlign: 'center', marginTop: '20px'}}><Link to="/login" style={{color: '#ff6b00', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 'bold'}}>← Volver al Login</Link></p>
            </div>
        </div>
    );
}
