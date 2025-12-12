import { Navigate, Outlet } from 'react-router-dom';

export const ProtectedRoute = () => {
    // Revisamos si existe el token en el almacenamiento del navegador
    const token = localStorage.getItem('token');

    // Si hay token, dejamos pasar (Outlet renderiza la pantalla hija).
    // Si NO hay token, redirigimos al Login (Navigate).
    return token ? <Outlet /> : <Navigate to="/login" replace />;
};