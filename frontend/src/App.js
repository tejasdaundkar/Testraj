import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Toaster } from '@/components/ui/sonner';
import LoginPage from './pages/LoginPage';
import DashboardLayout from './components/DashboardLayout';
import Dashboard from './pages/Dashboard';
import TripEntry from './pages/TripEntry';
import TripList from './pages/TripList';
import InvoiceGenerate from './pages/InvoiceGenerate';
import InvoiceEditablePreview from './pages/InvoiceEditablePreview';
import InvoicePreview from './pages/InvoicePreview';
import InvoiceList from './pages/InvoiceList';
import VehicleMaster from './pages/VehicleMaster';
import RouteMaster from './pages/RouteMaster';
import RateMaster from './pages/RateMaster';
import CompanySettings from './pages/CompanySettings';
import UserManagement from './pages/UserManagement';
import './App.css';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg font-heading">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user.role !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="trips/new" element={<TripEntry />} />
        <Route path="trips/edit/:id" element={<TripEntry />} />
        <Route path="trips" element={<TripList />} />
        <Route path="invoices/generate" element={<InvoiceGenerate />} />
        <Route path="invoices/preview/edit" element={<InvoiceEditablePreview />} />
        <Route path="invoices/:billNumber/preview" element={<InvoicePreview />} />
        <Route path="invoices" element={<InvoiceList />} />
        <Route path="vehicles" element={<VehicleMaster />} />
        <Route
          path="routes"
          element={
            <ProtectedRoute adminOnly>
              <RouteMaster />
            </ProtectedRoute>
          }
        />
        <Route
          path="rate-master"
          element={
            <ProtectedRoute adminOnly>
              <RateMaster />
            </ProtectedRoute>
          }
        />
        <Route
          path="company-settings"
          element={
            <ProtectedRoute adminOnly>
              <CompanySettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="users"
          element={
            <ProtectedRoute adminOnly>
              <UserManagement />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster position="top-right" />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;