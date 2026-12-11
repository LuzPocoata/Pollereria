import { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import ClienteLayout from './ClienteLayout';

export default function Catalogo() {
    const [productos, setProductos] = useState([]);
    const token = localStorage.getItem('token');

    useEffect(() => {
        // Trae los productos habilitados
        axios.get('http://localhost:3001/productos')
            .then(res => setProductos(res.data))
            .catch(err => console.error("Error al cargar productos:", err));
    }, []);

    const verCatalogoPDF = () => {
        // Abre el PDF en una nueva pestaña
        window.open(`http://localhost:3001/productos/catalogo/pdf?token=${token}`, '_blank');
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
                        // 1. Lógica para la ruta de la imagen
                        // Si la imagen empieza con /uploads, está en el backend.
                        // Si no, está en la carpeta public del frontend.
                        const imageUrl = p.imagen_url.startsWith('/uploads') 
                            ? `http://localhost:3001${p.imagen_url}` 
                            : p.imagen_url;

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