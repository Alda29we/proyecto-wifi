import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen" style={{backgroundColor: '#0A0F1C'}} data-testid="loading-screen">
        <div className="flex items-center justify-center h-screen">
          <div className="text-[#00D4FF] text-xl font-['JetBrains_Mono']" data-testid="loading-text">Loading...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};
