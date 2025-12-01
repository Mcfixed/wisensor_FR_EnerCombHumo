import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface RoleGuardProps {
    children?: React.ReactNode;
    allowedRoles: string[];
}

const RoleGuard = ({ children, allowedRoles }: RoleGuardProps) => {
    const { roles } = useAuth();

    const hasPermission = roles.some((r) =>
        r.company_id === 1 && allowedRoles.includes(r.role)
    );

    if (!hasPermission) {
        return <Navigate to="/unauthorized" />;
    }

    return children ? children : <Outlet />;
};

export default RoleGuard;