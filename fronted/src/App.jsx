import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Inicio from './components/Inicio';
import Login from './components/Login';
import Registro from './components/Registro';
import Catalogo from './components/Catalogo';
import Cotizador from './components/Cotizador';
import DashboardDueno from './components/DashboardDueno';
import EstadisticasDueno from './components/EstadisticasDueno';
import PedidosDueno from './components/PedidosDueno';
import Recuperar from './components/Recuperar';
import Restablecer from './components/Restablecer';
import MisPedidos from './components/MisPedidos';
import ContactoDueno from './components/ContactoDueno';
import Reporte from './components/Reporte';

// Componente para proteger rutas
const RutaProtegida = ({ children, rolRequerido }) => {
    const token = localStorage.getItem('token');
    const rol = localStorage.getItem('rol');
    
    // Si no hay token, redirigir al login
    if (!token) return <Navigate to="/login" />;
    
    // Si la ruta requiere un rol específico y no coincide, redirigir
    if (rolRequerido && rol !== rolRequerido) return <Navigate to="/login" />;
    
    return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas Públicas */}
        <Route path="/" element={<Inicio />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/recuperar" element={<Recuperar />} />
        <Route path="/restablecer/:token" element={<Restablecer />} />

        {/* Rutas Protegidas para Clientes */}
        <Route path="/catalogo" element={<RutaProtegida><Catalogo /></RutaProtegida>} />
        <Route path="/cotizador/:id" element={<RutaProtegida><Cotizador /></RutaProtegida>} />
        <Route path="/mis-pedidos" element={<RutaProtegida><MisPedidos /></RutaProtegida>} />
        <Route path="/contacto-dueno" element={<RutaProtegida><ContactoDueno /></RutaProtegida>} />
        <Route path="/reporte/catalogo" element={<RutaProtegida><Reporte modo="catalogo" /></RutaProtegida>} />

        {/* Rutas Protegidas para el Dueño */}
        <Route path="/dashboard-dueno" element={<RutaProtegida rolRequerido="dueno"><DashboardDueno /></RutaProtegida>} />
        <Route path="/dashboard-dueno/pedidos" element={<RutaProtegida rolRequerido="dueno"><PedidosDueno /></RutaProtegida>} />
        <Route path="/reporte/productos" element={<RutaProtegida rolRequerido="dueno"><Reporte modo="productos" /></RutaProtegida>} />
        <Route path="/dashboard-dueno/estadisticas" element={<RutaProtegida rolRequerido="dueno"><EstadisticasDueno /></RutaProtegida>} />
        
        {/* Ruta de error / Redirección por defecto */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;