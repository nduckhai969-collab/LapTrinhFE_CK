import { Navigate, Outlet } from 'react-router-dom';
import { ROUTE_PATHS } from './routePaths';
import { getAuthSession } from '../services/authService';

const ProtectedRoute = () => {
  const session = getAuthSession();
  if (session === null) {
    return <Navigate to={ROUTE_PATHS.LOGIN} replace />;
  }
  return <Outlet />;
};

export default ProtectedRoute;
