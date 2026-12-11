import { useCarrito } from '../context/CarritoContext';
import { useNavigate } from 'react-router-dom';
import ClienteLayout from './ClienteLayout';

export default function Carrito() {
    const { carrito, eliminarDelCarrito, vaciarCarrito } = useCarrito();
    const navigate = useNavigate();

    // Calculamos el total sumando el precio de cada cotización en el carrito
    const totalGeneral = carrito.reduce((acc, item) => acc + item.precio, 0);

    return (
        <ClienteLayout>
            <div style={{padding: '40px 20px', maxWidth: '800px', margin: '0 auto'}}>
                <h2>Mi Carrito de Cotizaciones</h2>
                {carrito.length === 0 ? (
                    <div style={{textAlign: 'center', marginTop: '30px'}}>
                        <p style={{color: '#666'}}>Tu carrito está vacío.</p>
                        <button onClick={() => navigate('/catalogo')} className="btn btn-blue" style={{width: 'auto', padding: '10px 20px'}}>Ir al Catálogo</button>
                    </div>
                ) : (
                    <>
                        <ul className="list-group">
                            {carrito.map(item => (
                                <li key={item.id} style={{ padding: '15px', border: '1px solid #eee', borderRadius: '8px', marginBottom: '10px', background: 'white' }}>
                                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                                        <div>
                                            <strong>{item.nombre}</strong> <br/>
                                            <small style={{color: '#666'}}>{item.detalles}</small>
                                        </div>
                                        <div style={{display: 'flex', alignItems: 'center', gap: '15px'}}>
                                            <span style={{fontWeight: 'bold', color: '#28a745'}}>Bs {item.precio}</span>
                                            <button onClick={() => eliminarDelCarrito(item.id)} className="btn btn-red" style={{margin:0, padding:'5px 10px', width:'auto'}}>X</button>
                                        </div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                        
                        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '20px', padding: '15px', background: '#f4f4f9', borderRadius: '8px'}}>
                            <h3>Total General: Bs {totalGeneral.toFixed(2)}</h3>
                            <div style={{display: 'flex', gap: '10px'}}>
                                <button onClick={vaciarCarrito} className="btn btn-gray" style={{margin:0, width:'auto'}}>Vaciar Carrito</button>
                                <button onClick={() => navigate('/mis-pedidos')} className="btn btn-green" style={{margin:0, width:'auto'}}>Ir a Mis Pedidos</button>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </ClienteLayout>
    );
}