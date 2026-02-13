import { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  LayoutDashboard,
  TruckIcon,
  FileText,
  Car,
  Route,
  DollarSign,
  Building2,
  Users,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const DashboardLayout = () => {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const navigation = [
    { name: 'Dashboard', href: '/', icon: LayoutDashboard, adminOnly: false },
    { name: 'Trip Entry', href: '/trips/new', icon: TruckIcon, adminOnly: false },
    { name: 'Trip List', href: '/trips', icon: TruckIcon, adminOnly: false },
    { name: 'Generate Invoice', href: '/invoices/generate', icon: FileText, adminOnly: false },
    { name: 'Invoice List', href: '/invoices', icon: FileText, adminOnly: false },
    { name: 'Vehicles', href: '/vehicles', icon: Car, adminOnly: false },
    { name: 'Routes', href: '/routes', icon: Route, adminOnly: true },
    { name: 'Rate Master', href: '/rate-master', icon: DollarSign, adminOnly: true },
    { name: 'Company Settings', href: '/company-settings', icon: Building2, adminOnly: true },
    { name: 'Users', href: '/users', icon: Users, adminOnly: true },
  ];

  const filteredNav = navigation.filter((item) => !item.adminOnly || isAdmin);

  return (
    <div className="flex h-screen bg-slate-50">
      <aside
        className={cn(
          'bg-slate-900 text-slate-300 transition-all duration-300 flex flex-col no-print',
          sidebarOpen ? 'w-64' : 'w-16'
        )}
      >
        <div className="p-4 flex items-center justify-between border-b border-slate-700">
          {sidebarOpen && (
            <h1 className="font-heading font-black text-xl text-white">TransportFlow</h1>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-slate-300 hover:text-white hover:bg-slate-800"
            data-testid="sidebar-toggle"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {filteredNav.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                data-testid={`nav-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
                className={cn(
                  'flex items-center space-x-3 px-3 py-2.5 rounded-md transition-all duration-200',
                  isActive
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                )}
              >
                <item.icon className="h-5 w-5 flex-shrink-0" strokeWidth={1.5} />
                {sidebarOpen && <span className="font-body font-medium">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-700">
          <div className="flex items-center space-x-3 mb-3">
            <div className="h-8 w-8 rounded-full bg-blue-700 flex items-center justify-center text-white font-heading font-bold">
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            {sidebarOpen && (
              <div className="flex-1">
                <p className="text-sm font-body font-medium text-white">{user?.username}</p>
                <p className="text-xs text-slate-400">{user?.role}</p>
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            onClick={logout}
            data-testid="logout-button"
            className="w-full justify-start text-slate-300 hover:text-white hover:bg-slate-800"
          >
            <LogOut className="h-5 w-5 mr-3" strokeWidth={1.5} />
            {sidebarOpen && <span>Logout</span>}
          </Button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="max-w-7xl mx-auto p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;