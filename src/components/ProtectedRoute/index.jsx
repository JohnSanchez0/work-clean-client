import React, { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import AccessDenied from '../../pages/AccessDenied';

const ProtectedRoute = ({ children, requiredRole = null }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // Esperar un momento para que se complete la verificación de sesión
    const timer = setTimeout(() => {
      setIsChecking(false);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  // Mostrar loading mientras se verifica la sesión
  if (isChecking || loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        fontSize: '18px'
      }}>
        Verificando sesión...
      </div>
    );
  }

  // Si no está autenticado, mostrar página de acceso denegado
  if (!isAuthenticated) {
    return <AccessDenied />;
  }

  // Si se requiere un rol específico y el usuario no lo tiene
  // El rol está en user.userType, no en user.role
  if (requiredRole && user?.userType !== requiredRole) {
    return <AccessDenied />;
  }

  // Si está autenticado y tiene los permisos necesarios
  return children;
};

export default ProtectedRoute;
