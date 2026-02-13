import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { TruckIcon } from 'lucide-react';

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(username, password);
      toast.success('Login successful!');
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div
        className="hidden lg:flex lg:w-1/2 bg-cover bg-center relative"
        style={{
          backgroundImage:
            'url(https://images.unsplash.com/photo-1766785368863-f2188a8c8b32?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NjZ8MHwxfHNlYXJjaHwxfHxsb2dpc3RpY3MlMjB0cnVjayUyMGhpZ2h3YXklMjB0cmFuc3BvcnR8ZW58MHx8fHwxNzcxMDAyNzQyfDA&ixlib=rb-4.1.0&q=85)',
        }}
      >
        <div className="absolute inset-0 bg-blue-900/40 backdrop-blur-sm"></div>
        <div className="relative z-10 p-12 flex flex-col justify-end">
          <h1 className="font-heading font-black text-5xl text-white mb-4">
            TransportFlow
          </h1>
          <p className="font-body text-lg text-white/90">
            Professional Transport Billing Management System
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-center mb-8">
            <div className="h-16 w-16 rounded-2xl bg-blue-700 flex items-center justify-center">
              <TruckIcon className="h-8 w-8 text-white" strokeWidth={1.5} />
            </div>
          </div>

          <div className="text-center mb-8">
            <h2 className="font-heading font-bold text-3xl text-slate-900 mb-2">
              Welcome Back
            </h2>
            <p className="font-body text-slate-600">Sign in to your account to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="username" className="font-body font-medium text-slate-700">
                Username
              </Label>
              <Input
                id="username"
                data-testid="login-username-input"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="mt-1.5 h-11 font-body"
                placeholder="Enter your username"
                required
              />
            </div>

            <div>
              <Label htmlFor="password" className="font-body font-medium text-slate-700">
                Password
              </Label>
              <Input
                id="password"
                data-testid="login-password-input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 h-11 font-body"
                placeholder="Enter your password"
                required
              />
            </div>

            <Button
              type="submit"
              data-testid="login-submit-button"
              disabled={loading}
              className="w-full h-11 bg-blue-700 hover:bg-blue-800 font-body font-medium transition-all duration-200 active:scale-95"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-8 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <p className="text-xs font-body text-slate-600 mb-2 font-medium">Default Credentials:</p>
            <div className="space-y-1 text-xs font-mono text-slate-700">
              <p>Admin: admin / Admin@123</p>
              <p>Operator: operator / Operator@123</p>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-xs text-slate-500 font-body">Software by BML Technology</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;