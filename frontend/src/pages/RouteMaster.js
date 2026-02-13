import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const RouteMaster = () => {
  const { register, handleSubmit, reset } = useForm();
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchRoutes();
  }, []);

  const fetchRoutes = async () => {
    try {
      const response = await axios.get(`${API_URL}/routes`);
      setRoutes(response.data);
    } catch (error) {
      toast.error('Failed to load routes');
      console.error(error);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await axios.post(`${API_URL}/routes`, data);
      toast.success('Route added successfully');
      reset();
      fetchRoutes();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to add route');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this route? Associated rate data will also be deleted.')) return;

    try {
      await axios.delete(`${API_URL}/routes/${id}`);
      toast.success('Route deleted successfully');
      fetchRoutes();
    } catch (error) {
      toast.error('Failed to delete route');
      console.error(error);
    }
  };

  return (
    <div data-testid="route-master-page" className="space-y-6">
      <div>
        <h1 className="font-heading font-black text-4xl text-slate-900 tracking-tight">
          Route Master
        </h1>
        <p className="font-body text-slate-600 mt-2">Manage transport routes</p>
      </div>

      <Card className="border-slate-200 shadow-sm max-w-2xl">
        <CardHeader>
          <CardTitle className="font-heading text-xl font-bold text-slate-900">
            Add New Route
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="from_location" className="font-body font-medium text-slate-700">
                  From Location
                </Label>
                <Input
                  id="from_location"
                  data-testid="route-from-input"
                  {...register('from_location', { required: true })}
                  className="mt-1.5 h-10 font-body"
                  placeholder="e.g., Mumbai"
                />
              </div>
              <div>
                <Label htmlFor="to_location" className="font-body font-medium text-slate-700">
                  To Location
                </Label>
                <Input
                  id="to_location"
                  data-testid="route-to-input"
                  {...register('to_location', { required: true })}
                  className="mt-1.5 h-10 font-body"
                  placeholder="e.g., Pune"
                />
              </div>
            </div>
            <Button
              type="submit"
              data-testid="add-route-button"
              disabled={loading}
              className="w-full bg-blue-700 hover:bg-blue-800 font-body font-medium"
            >
              <Plus className="h-4 w-4 mr-2" />
              {loading ? 'Adding...' : 'Add Route'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="font-heading text-xl font-bold text-slate-900">
            All Routes ({routes.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {routes.length === 0 ? (
            <p className="text-center py-8 font-body text-slate-600">No routes added yet</p>
          ) : (
            <div className="overflow-auto rounded-md border border-slate-200">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="h-12 px-4 text-left align-middle font-body font-medium text-slate-500 text-sm">
                      From
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-body font-medium text-slate-500 text-sm">
                      To
                    </th>
                    <th className="h-12 px-4 text-center align-middle font-body font-medium text-slate-500 text-sm">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {routes.map((route) => (
                    <tr
                      key={route.id}
                      data-testid={`route-row-${route.id}`}
                      className="border-b border-slate-100 transition-colors hover:bg-slate-50/50"
                    >
                      <td className="p-4 align-middle font-body text-sm text-slate-700">
                        {route.from_location}
                      </td>
                      <td className="p-4 align-middle font-body text-sm text-slate-700">
                        {route.to_location}
                      </td>
                      <td className="p-4 align-middle">
                        <div className="flex items-center justify-center">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(route.id)}
                            data-testid={`delete-route-${route.id}`}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default RouteMaster;