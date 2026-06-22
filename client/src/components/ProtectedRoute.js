// ============================================================
// INTERVIEW Q: What are protected/private routes in React?
// A: Routes that require authentication. If user is not logged in,
//    redirect them to login page. Implemented as a wrapper component
//    that checks auth state before rendering the child route.
// ============================================================

import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <div style={{ color: '#fff', textAlign: 'center', padding: '2rem' }}>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;

  return children;
};

export default ProtectedRoute;
