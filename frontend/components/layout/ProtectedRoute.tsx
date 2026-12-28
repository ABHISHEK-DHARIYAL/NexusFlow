import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { ShieldCheck, Loader2 } from 'lucide-react';

export const ProtectedRoute: React.FC = () => {
  const { isAuthenticated, isLoading, connectionError, initializeAuth } = useAuthStore();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg animate-pulse">
            N
          </div>
          <div className="flex items-center gap-2 text-slate-400 text-xs font-mono">
            <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
            <span>Verifying NexusFlow security session...</span>
          </div>
        </div>
      </div>
    );
  }

  if (connectionError && !isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-3 p-4 text-center">
        <p className="text-slate-300 text-sm">The server is not responding yet. You are still signed in.</p>
        <button
          onClick={() => initializeAuth()}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm cursor-pointer"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
