import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import ClienteLayout from './ClienteLayout';
import AccionesDocumento from './AccionesDocumento';
import { API_URL } from '../config';
import { pdfCatalogo } from '../utils/documentos';
import { bs } from '../utils/formato';

export default function Catalogo() {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        // Trae los productos habilitados
        axios.get(`${API_URL}/productos`)
            .then(res => setProductos(res.data))
            .catch(err => console.error('Error al cargar productos:', err))
            .finally(() => setCargando(false));
    }, []);

    return (
        <ClienteLayout>
            <div style={{padding: '40px 20px', maxWidth: '1100px', margin: '0 auto'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px'}}>
                    <h2 style={{fontSize: '32px', color: '#0056b3', margin: 0}}>Catálogo de Productos</h2>
                    <AccionesDocumento
                        generarDoc={() => pdfCatalogo(productos, localStorage.getItem('nombre') || '')}
                        nombreArchivo="catalogo-pollereria-la-paz.pdf"
                        deshabilitado={productos.length === 0}
                    />
                </div>

                <div className="catalogo-grid" style={{padding: 0}}>
                    {productos.map(p => (
                        <div key={p.id} className="product-card" style={{margin: 0}}>
                            <img
                                src={p.imagen_url}
                                alt={p.nombre}
                                style={{height: '250px', objectFit: 'cover'}}
                                onError={(e) => { e.target.src = '/imagenes/pollera1.jpg'; }}
                            />
                            <h3>{p.nombre}</h3>
                            <p><strong>Tela:</strong> {p.tipo_tela} | <strong>Color:</strong> {p.color_tela}</p>
                            {p.descripcion && <p style={{fontSize: '13px'}}>{p.descripcion}</p>}
                            <p style={{color: '#28a745', fontWeight: 'bold', fontSize: '16px'}}>Desde {bs(p.precio_base)}</p>
                            <Link to={`/cotizador/${p.id}`} className="btn btn-blue" style={{textDecoration: 'none', textAlign: 'center', marginTop: '10px', display: 'block'}}>
                                Cotizar
                            </Link>
                        </div>
                    ))}
                </div>

                {!cargando && productos.length === 0 && (
                    <p style={{textAlign: 'center', color: '#666', marginTop: '30px'}}>No hay productos disponibles en este momento.</p>
                )}
            </div>
        </ClienteLayout>
    );
}
