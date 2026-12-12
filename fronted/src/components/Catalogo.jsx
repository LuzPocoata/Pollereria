import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import ClienteLayout from './ClienteLayout';
import { API_URL } from '../config';

export default function Catalogo() {
    const [productos, setProductos] = useState([]);
    const token = localStorage.getItem('token');

    useEffect(() => {
        // Trae los productos habilitados
        axios.get(`${API_URL}/productos`)
            .then(res => setProductos(res.data))
            .catch(err => console.error("Error al cargar productos:", err));
    }, []);

    const verCatalogoPDF = () => {
        // Abre el PDF en una nueva pestaña
        window.open(`${API_URL}/productos/catalogo/pdf?token=${token}`, '_blank');
    };

    return (
        <ClienteLayout>
            <div style={{padding: '40px 20px', maxWidth: '1000px', margin: '0 auto'}}>
                
                {/* Título y Botón de Visualización */}
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', flexWrap: 'wrap', gap: '15px'}}>
                    <h2 style={{fontSize: '32px', color: '#0056b3', margin: 0}}>
                        Catálogo de Productos
                    </h2>
                    <button onClick={verCatalogoPDF} className="btn btn-green" style={{width: 'auto', padding: '10px 20px', margin: 0}}>
                        👁️ Ver Catálogo en PDF
                    </button>
                </div>

                {/* Cuadrícula de 3 columnas */}
                <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '30px'}}>
                    {productos.map(p => {
                        // Imagen: ruta pública del frontend (/imagenes/...) o data URL guardada en la BD
                        const imageUrl = p.imagen_url;

                        return (
                            <div key={p.id} className="product-card" style={{margin: 0}}>
                                {/* 2. Renderizado de la imagen con respaldo por si falla */}
                                <img 
                                    src={imageUrl} 
                                    alt={p.nombre} 
                                    style={{height: '250px', objectFit: 'cover'}}
                                    onError={(e) => { 
                                        // Si falla, muestra una imagen local por defecto
                                        e.target.src = '/imagenes/pollera1.jpg'; 
                                    }} 
                                />
                                <h3>{p.nombre}</h3>
                                <p><strong>Tela:</strong> {p.tipo_tela}</p>
                                <Link to={`/cotizador/${p.id}`} className="btn btn-blue" style={{textDecoration:'none', textAlign:'center', marginTop: '10px', display: 'block'}}>
                                    Cotizar
                                </Link>
                            </div>
                        );
                    })}
                </div>

                {productos.length === 0 && (
                    <p style={{textAlign: 'center', color: '#666', marginTop: '30px'}}>No hay productos disponibles en este momento.</p>
                )}
            </div>
        </ClienteLayout>
    );
}