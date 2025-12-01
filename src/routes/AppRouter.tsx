// src/routes/AppRouter.jsx
import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import RoleGuard from './RoleGuard';
import Layout from '../components/Layout';
import Login from '../views/login/Login';
import Configuracion from '../views/Configuracion/Configuracion';
import { Empresas } from '../views/Configuracion/sections/Empresas';
import { Usuarios } from '../views/Configuracion/sections/Usuarios';
import { Sensores } from '../views/Configuracion/sections/Sensores';
import { Estadisticas } from '../views/Estadisticas/Estadisticas';
import Combustible from '../views/Combustible';
import { Unauthorized } from '../views/utils/Unauthorized';
import { Logs } from '../views/Configuracion/sections/Logs';
import { Humo } from '../views/Humo/Humo';
import { HomeDispatcher } from './HomeDispatcher';

const AppRouter = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={
          <HomeDispatcher />
        } />
        <Route path="/combustibleGeneral" element={
          <RoleGuard allowedRoles={['admin', 'viewermowi', 'vieweraqua', 'viewersalmonesa', 'viewerefe']}>
            <Combustible />
          </RoleGuard>
        } />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route
          path="/configuracion"
          element={
            <RoleGuard allowedRoles={['admin']}>
              <Configuracion />
            </RoleGuard>
          }
        />
        <Route path="/humoGeneral" element={<RoleGuard allowedRoles={['admin', 'viewersahumo']}>
          <Humo />
        </RoleGuard>} />
        <Route
          path="/configuracion/empresas"
          element={
            <RoleGuard allowedRoles={['admin']}>
              <Empresas />
            </RoleGuard>
          }
        />
        <Route
          path="/configuracion/usuarios"
          element={
            <RoleGuard allowedRoles={['admin']}>
              <Usuarios />
            </RoleGuard>
          }
        />
        <Route
          path="/configuracion/sensores"
          element={
            <RoleGuard allowedRoles={['admin']}>
              <Sensores />
            </RoleGuard>
          }
        />
        <Route
          path="/configuracion/estadisticas"
          element={
            <RoleGuard allowedRoles={['admin']}>
              <Estadisticas />
            </RoleGuard>
          }
        />
        <Route
          path="/configuracion/logs"
          element={
            <RoleGuard allowedRoles={['admin']}>
              <Logs />
            </RoleGuard>
          }
        />

      </Route>
    </Routes>
  );
};

export default AppRouter;