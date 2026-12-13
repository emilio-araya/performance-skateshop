import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSesion } from '../context/Contexto_sesion';

// Layout route for the admin panel: without a session it sends the user to
// /login; with a non-admin role it sends them back to the store.
const RutaAdmin = ({ soloAdmin = false }) => {
    const { usuario } = useSesion();
    const location = useLocation();

    if (!usuario) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }
    const rol = usuario.rol?.toUpperCase?.() || usuario.rol;
    const esAdmin = rol === 'ADMINISTRADOR' || rol === 'ADMIN' || rol === 'Administrador';
    const esVendedor = rol === 'VENDEDOR';

    if (!esAdmin && !esVendedor) {
        return <Navigate to="/" replace />;
    }
    if (soloAdmin && !esAdmin) {
        return <Navigate to="/admin" replace />;
    }
    return <Outlet />;
};

export default RutaAdmin;
