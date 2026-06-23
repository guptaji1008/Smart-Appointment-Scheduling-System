import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import Loader from './Loader.jsx';

// Guards authenticated pages. While the initial token check runs, show a loader
// so we don't flash the login screen for an already-logged-in user.
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loader label="Checking your session…" />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}
