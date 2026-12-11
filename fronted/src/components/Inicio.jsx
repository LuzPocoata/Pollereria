import { Link } from 'react-router-dom';
import '../index.css';

export default function Inicio() {
    // Galería con tus imágenes locales
    const modelos = [
        { id: 1, img: '/imagenes/pollera1.jpg', nombre: 'Pollera Clásica' },
        { id: 2, img: '/imagenes/terciopelo.jpg', nombre: 'Pollera de Terciopelo' },
        { id: 3, img: '/imagenes/pollera-fiesta.jpg', nombre: 'Pollera de Fiesta' },
        { id: 4, img: '/imagenes/ocasional.jpg', nombre: 'Pollera Ocasional' },
        { id: 5, img: '/imagenes/diario1.jpg', nombre: 'Pollera de Diario' },
        { id: 6, img: '/imagenes/diario2.jpg', nombre: 'Pollera Casual' },
        { id: 7, img: '/imagenes/pollera-boda.jpg', nombre: 'Pollera de Boda' },
        { id: 8, img: '/imagenes/terciopelo2.jpg', nombre: 'Pollera Elegante' },
        { id: 9, img: '/imagenes/pollera1.jpg', nombre: 'Pollera Tradicional' }, // Repetida si no tienes más
    ];

    return (
        <div>
            {/* Menú de Navegación Público */}
            <nav className="navbar">
                <h2>Pollería La Paz</h2>
                <div style={{display: 'flex', gap: '15px', alignItems: 'center'}}>
                    <a href="#inicio" style={{color: 'white', textDecoration: 'none', fontWeight: 'bold'}}>Inicio</a>
                    <a href="#modelos" style={{color: 'white', textDecoration: 'none', fontWeight: 'bold'}}>Modelos</a>
                    <a href="#historia" style={{color: 'white', textDecoration: 'none', fontWeight: 'bold'}}>Historia</a>
                    <Link to="/login" className="btn btn-blue" style={{width:'auto', padding:'8px 20px', textDecoration:'none'}}>Iniciar Sesión</Link>
                </div>
            </nav>

            {/* Sección de Entrada / Hero (Mantén tu imagen de fondo aquí) */}
            <div id="inicio" style={{
                background: 'linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url("/imagenes/pollera-fiesta.jpg")', // <-- Cambia esto si quieres otra de fondo
                backgroundSize: 'cover', backgroundPosition: 'center', height: '600px', 
                display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', 
                color: 'white', textAlign: 'center', padding: '20px'
            }}>
                <h1 style={{fontSize: '56px', marginBottom: '20px', textShadow: '2px 2px 4px rgba(0,0,0,0.5)'}}>Elegancia Paceña en Cada Vuelta</h1>
                <p style={{fontSize: '22px', maxWidth: '800px', marginBottom: '40px', textShadow: '1px 1px 3px rgba(0,0,0,0.5)'}}>
                    Descubre la tradición y el arte de nuestras polleras, confeccionadas a mano con los mejores materiales para resaltar tu belleza en cada ocasión.
                </p>
                <a href="#modelos" className="btn btn-green" style={{width:'auto', padding:'15px 40px', fontSize:'18px', textDecoration:'none'}}>Ver Modelos</a>
            </div>

            {/* Galería de Modelos (3x3) */}
            <div id="modelos" style={{padding: '60px 20px', backgroundColor: '#f4f4f9'}}>
                <h2 style={{textAlign: 'center', fontSize: '36px', marginBottom: '40px', color: '#0056b3'}}>Nuestros Modelos</h2>
                <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', maxWidth: '1000px', margin: '0 auto'}}>
                    {modelos.map(m => (
                        <div key={m.id} style={{background: 'white', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 8px rgba(0,0,0,0.1)', transition: 'transform 0.3s'}}>
                            <img src={m.img} alt={m.nombre} style={{width: '100%', height: '250px', objectFit: 'cover'}} />
                            <p style={{textAlign: 'center', padding: '15px', fontWeight: 'bold', color: '#333', margin: 0}}>{m.nombre}</p>
                        </div>
                    ))}
                </div>
                <p style={{textAlign: 'center', marginTop: '30px', color: '#666'}}>* Inicia sesión para poder cotizar y personalizar tu pollera.</p>
            </div>

            {/* Historia de la Dueña */}
            <div id="historia" style={{padding: '60px 20px', backgroundColor: 'white'}}>
                <div style={{maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'row', gap: '40px', alignItems: 'center', flexWrap: 'wrap'}}>
                    <div style={{flex: '1', minWidth: '300px'}}>
                        {/* Puedes poner una foto real de la dueña aquí, por ahora usa una de tus polleras */}
                        <img src="/imagenes/ocasional.jpg" alt="Dueña de la Pollería" style={{width: '100%', borderRadius: '8px', boxShadow: '0 4px 10px rgba(0,0,0,0.2)'}} />
                    </div>
                    <div style={{flex: '2', minWidth: '300px'}}>
                        <h2 style={{fontSize: '36px', color: '#28a745', marginBottom: '20px'}}>La Historia de Nuestra Fundadora</h2>
                        <p style={{fontSize: '16px', lineHeight: '1.8', color: '#555', marginBottom: '15px'}}>
                            Hace más de 25 años, Doña María, una talentosa artesana paceña, comenzó a tejer sueños en cada vuelta de tela. Inspirada por las tradiciones de su abuela y el vibrante colorido de las fiestas de La Paz, decidió fundar <strong>Pollería La Paz</strong>.
                        </p>
                        <p style={{fontSize: '16px', lineHeight: '1.8', color: '#555', marginBottom: '15px'}}>
                            Lo que empezó como un pequeño taller familiar se ha convertido en un referente de la elegancia y la calidad. Doña María supervisa personalmente cada diseño, asegurándose de que cada encaje, cada vasta y cada centímetro de tela cuente una historia de dedicación y amor por nuestras raíces.
                        </p>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer style={{background: '#333', color: 'white', textAlign: 'center', padding: '20px'}}>
                <p style={{margin: 0}}>© 2026 Pollería La Paz - Todos los derechos reservados.</p>
            </footer>
        </div>
    );
}