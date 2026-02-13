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

const VehicleMaster = () => {
  const { register, handleSubmit, reset } = useForm();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      const response = await axios.get(`${API_URL}/vehicles`);
      setVehicles(response.data);
    } catch (error) {
      toast.error('Failed to load vehicles');
      console.error(error);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await axios.post(`${API_URL}/vehicles`, data);
      toast.success('Vehicle added successfully');
      reset();
      fetchVehicles();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to add vehicle');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this vehicle?')) return;

    try {
      await axios.delete(`${API_URL}/vehicles/${id}`);
      toast.success('Vehicle deleted successfully');
      fetchVehicles();
    } catch (error) {
      toast.error('Failed to delete vehicle');
      console.error(error);
    }
  };

  return (
    <div data-testid="vehicle-master-page" className="space-y-6">
      <div>
        <h1 className="font-heading font-black text-4xl text-slate-900 tracking-tight">
          Vehicle Master
        </h1>
        <p className="font-body text-slate-600 mt-2">Manage vehicle records</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="font-heading text-xl font-bold text-slate-900">
              Add New Vehicle
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <Label htmlFor="vehicle_number" className="font-body font-medium text-slate-700">
                  Vehicle Number
                </Label>
                <Input
                  id="vehicle_number"
                  data-testid="vehicle-number-input"
                  {...register('vehicle_number', { required: true })}
                  className="mt-1.5 h-10 font-body"
                  placeholder="e.g., MH12AB1234"
                />
              </div>
              <Button
                type="submit"
                data-testid="add-vehicle-button"
                disabled={loading}
                className="w-full bg-blue-700 hover:bg-blue-800 font-body font-medium"
              >
                <Plus className="h-4 w-4 mr-2" />
                {loading ? 'Adding...' : 'Add Vehicle'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="font-heading text-xl font-bold text-slate-900">
              All Vehicles ({vehicles.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {vehicles.length === 0 ? (
              <p className="text-center py-8 font-body text-slate-600">No vehicles added yet</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {vehicles.map((vehicle) => (
                  <div
                    key={vehicle.id}
                    data-testid={`vehicle-item-${vehicle.id}`}
                    className="flex justify-between items-center p-3 bg-slate-50 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors"
                  >
                    <span className="font-mono text-sm font-medium text-slate-900">
                      {vehicle.vehicle_number}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(vehicle.id)}
                      data-testid={`delete-vehicle-${vehicle.id}`}
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default VehicleMaster;