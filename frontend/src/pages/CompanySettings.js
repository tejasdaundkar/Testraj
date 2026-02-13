import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Save, Building2 } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const CompanySettings = () => {
  const { register, handleSubmit, reset } = useForm();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axios.get(`${API_URL}/company-settings`);
      if (response.data && Object.keys(response.data).length > 0) {
        reset(response.data);
      }
    } catch (error) {
      toast.error('Failed to load company settings');
      console.error(error);
    } finally {
      setInitialLoading(false);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await axios.put(`${API_URL}/company-settings`, data);
      toast.success('Company settings updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update settings');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="font-body text-slate-600">Loading settings...</p>
      </div>
    );
  }

  return (
    <div data-testid="company-settings-page" className="space-y-6">
      <div>
        <h1 className="font-heading font-black text-4xl text-slate-900 tracking-tight">
          Company Settings
        </h1>
        <p className="font-body text-slate-600 mt-2">Configure company and client information</p>
      </div>

      <div className="max-w-3xl">
        <form onSubmit={handleSubmit(onSubmit)}>
          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="font-heading text-xl font-bold text-slate-900 flex items-center">
                <Building2 className="h-5 w-5 mr-2" />
                Company Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="company_name" className="font-body font-medium text-slate-700">
                  Company Name
                </Label>
                <Input
                  id="company_name"
                  data-testid="company-name-input"
                  {...register('company_name', { required: true })}
                  className="mt-1.5 h-10 font-body"
                  placeholder="Enter company name"
                />
              </div>

              <div>
                <Label htmlFor="company_address" className="font-body font-medium text-slate-700">
                  Company Address
                </Label>
                <Textarea
                  id="company_address"
                  data-testid="company-address-input"
                  {...register('company_address', { required: true })}
                  className="mt-1.5 font-body"
                  placeholder="Enter company address"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="mobile" className="font-body font-medium text-slate-700">
                  Mobile Number
                </Label>
                <Input
                  id="mobile"
                  data-testid="company-mobile-input"
                  {...register('mobile', { required: true })}
                  className="mt-1.5 h-10 font-body"
                  placeholder="Enter mobile number"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm mt-6">
            <CardHeader>
              <CardTitle className="font-heading text-xl font-bold text-slate-900">
                Client Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="client_name" className="font-body font-medium text-slate-700">
                  Client Name
                </Label>
                <Input
                  id="client_name"
                  data-testid="client-name-input"
                  {...register('client_name', { required: true })}
                  className="mt-1.5 h-10 font-body"
                  placeholder="Enter client name"
                />
              </div>

              <div>
                <Label htmlFor="client_address" className="font-body font-medium text-slate-700">
                  Client Address
                </Label>
                <Textarea
                  id="client_address"
                  data-testid="client-address-input"
                  {...register('client_address', { required: true })}
                  className="mt-1.5 font-body"
                  placeholder="Enter client address"
                  rows={3}
                />
              </div>

              <div className="pt-4 border-t border-slate-200">
                <Button
                  type="submit"
                  data-testid="save-company-settings-button"
                  disabled={loading}
                  className="w-full bg-blue-700 hover:bg-blue-800 font-body font-medium"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {loading ? 'Saving...' : 'Save Settings'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  );
};

export default CompanySettings;