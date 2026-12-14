import ClienteLayout from './ClienteLayout';

export default function ContactoDueno() {
    return (
        <ClienteLayout>
            <div className="container" style={{minHeight: 'auto', marginTop: '40px', marginBottom: '40px'}}>
                <div className="card" style={{maxWidth: '700px'}}>
                    <h2 style={{textAlign: 'center'}}>Contacto con la Dueña</h2>
                    <p style={{color: '#555', marginBottom: '30px', textAlign: 'center'}}>
                        ¿Necesitas modificar algo en tu pedido o tienes alguna consulta? Contáctanos directamente o visítanos en nuestra tienda.
                    </p>
                    
                    <div style={{display: 'flex', flexWrap: 'wrap', gap: '20px', justifyContent: 'space-around', marginBottom: '30px'}}>
                        <div style={{textAlign: 'center', flex: '1', minWidth: '200px'}}>
                            <h3 style={{fontSize: '18px', color: '#0056b3'}}>📞 Teléfono / WhatsApp</h3>
                            <p>+591 78085139</p>
                        </div>
                        <div style={{textAlign: 'center', flex: '1', minWidth: '200px'}}>
                            <h3 style={{fontSize: '18px', color: '#0056b3'}}>✉️ Correo Electrónico</h3>
                            <p>ventas@pollereria.com</p>
                        </div>
                    </div>

                    {/* Sección de Ubicación */}
                    <div style={{textAlign: 'center', marginTop: '20px'}}>
                        <h3 style={{fontSize: '18px', color: '#0056b3'}}>📍 Nuestra Ubicación</h3>
                        <p style={{marginBottom: '15px'}}>Av. 16 de Julio (El Prado), La Paz - Bolivia</p>
                        
                        {/* Mapa integrado de Google Maps */}
                        <div style={{width: '100%', height: '300px', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 8px rgba(0,0,0,0.1)'}}>
                            <iframe 
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3825.596214783532!2d-68.1625186!3d-16.5007103!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x915edf4b92a38e5d%3A0xc6fbb71a8f8c8f7b!2sAv.%2016%20de%20Julio%2C%20La%20Paz!5e0!3m2!1ses-419!2sbo!4v1700000000000!5m2!1ses-419!2sbo" 
                                width="100%" 
                                height="100%" 
                                style={{border: 0}} 
                                allowFullScreen="" 
                                loading="lazy" 
                                referrerPolicy="no-referrer-when-downgrade"
                                title="Ubicación Pollería La Paz"
                            ></iframe>
                        </div>
                        <p style={{fontSize: '12px', color: '#666', marginTop: '10px'}}>Horario de atención: Lunes a Sábado de 9:00 a 19:00</p>
                    </div>
                </div>
            </div>
        </ClienteLayout>
    );
}