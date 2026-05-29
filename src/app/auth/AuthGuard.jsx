import { Navigate, useLocation } from "react-router-dom";
import useAuth from "app/hooks/useAuth";

const AuthGuard = ({ children }) => {
  const { isAuthenticated } = useAuth();

  const location = useLocation();

  if (isAuthenticated) return <>{children}</>;

  return <Navigate to="/session/signin" state={{ from: location }} replace />;
};

export default AuthGuard;
