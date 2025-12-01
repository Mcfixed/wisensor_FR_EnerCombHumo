import { Navigate } from 'react-router-dom';
// Asegúrate de importar tu hook useAuth correctamente
import { useAuth } from '../contexts/AuthContext'; // Ajusta la ruta

export const HomeDispatcher = () => {
    const { roles } = useAuth();

    // 1. Tu función exacta de validación (reutilizada aquí)
    const hasPermission = (allowedRoles) => {
        if (!allowedRoles || allowedRoles.length === 0) return true;

        // Validamos que roles exista para evitar errores si es null/undefined
        if (!roles) return false;

        return roles.some(
            (r) => r.company_id === 1 && allowedRoles.includes(r.role)
        );
    };

    // 2. Definimos las rutas posibles en ORDEN DE PRIORIDAD.
    // El sistema intentará redirigir a la primera que encuentre válida.
    const navigationOptions = [
        {
            path: "/combustibleGeneral",
            roles: ['admin', 'viewermowi', 'vieweraqua', 'viewersalmonesa', 'viewerefe']
        },
        {
            path: "/humoGeneral",
            roles: ['admin', 'viewersahumo']
        },
        {
            path: "/configuracion",
            roles: ['admin']
        }
    ];

    // 3. Buscamos la primera ruta permitida
    const validRoute = navigationOptions.find(option => hasPermission(option.roles));

    // 4. Si encontramos una ruta válida, redirigimos ahí.
    if (validRoute) {
        return <Navigate to={validRoute.path} replace />;
    }

    // 5. Si no tiene permiso para ninguna de las rutas listadas
    return <Navigate to="/unauthorized" replace />;
};