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
import MisPedidos from './components/MisPedidos';
import ContactoDueno from './components/ContactoDueno';
import AccesosDueno from './components/AccesosDueno';
import ProveedoresDueno from './components/ProveedoresDueno';
import VentasDueno from './components/VentasDueno';
import ReportesDueno from './components/ReportesDueno';
import ProgramadorPanel from './components/ProgramadorPanel';
import RegistroTecnico from './components/RegistroTecnico';

// Componente para proteger rutas
const RutaProtegida = ({ children, rolRequerido }) => {
    const token = localStorage.getItem('token');
    const rol = localStorage.getItem('rol');
    
    // Si no hay token, redirigir al login
    if (!token) return <Navigate to="/login" />;
    
    // Cada rol solo entra a lo suyo: sin rol indicado la ruta es de la clienta
    const esperado = rolRequerido || 'cliente';
    if (rol !== esperado) return <Navigate to="/login" />;
    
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
        <Route path="/registro-tecnico" element={<RegistroTecnico />} />
        <Route path="/recuperar" element={<Recuperar />} />

        {/* Rutas Protegidas para Clientes */}
        <Route path="/catalogo" element={<RutaProtegida><Catalogo /></RutaProtegida>} />
        <Route path="/cotizador/:id" element={<RutaProtegida><Cotizador /></RutaProtegida>} />
        <Route path="/mis-pedidos" element={<RutaProtegida><MisPedidos /></RutaProtegida>} />
        <Route path="/contacto-dueno" element={<RutaProtegida><ContactoDueno /></RutaProtegida>} />

        {/* Rutas Protegidas para el Dueño */}
        <Route path="/dashboard-dueno" element={<RutaProtegida rolRequerido="dueno"><DashboardDueno /></RutaProtegida>} />
        <Route path="/dashboard-dueno/pedidos" element={<RutaProtegida rolRequerido="dueno"><PedidosDueno /></RutaProtegida>} />
        <Route path="/dashboard-dueno/proveedores" element={<RutaProtegida rolRequerido="dueno"><ProveedoresDueno /></RutaProtegida>} />
        <Route path="/dashboard-dueno/ventas" element={<RutaProtegida rolRequerido="dueno"><VentasDueno /></RutaProtegida>} />
        <Route path="/dashboard-dueno/reportes" element={<RutaProtegida rolRequerido="dueno"><ReportesDueno /></RutaProtegida>} />
        <Route path="/dashboard-dueno/accesos" element={<RutaProtegida rolRequerido="dueno"><AccesosDueno /></RutaProtegida>} />

        {/* Ruta Protegida para el Programador */}
        <Route path="/programador" element={<RutaProtegida rolRequerido="programador"><ProgramadorPanel /></RutaProtegida>} />
        <Route path="/dashboard-dueno/estadisticas" element={<RutaProtegida rolRequerido="dueno"><EstadisticasDueno /></RutaProtegida>} />
        
        {/* Ruta de error / Redirección por defecto */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;