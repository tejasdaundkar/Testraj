import { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Save, Plus, Trash2 } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const RateMaster = () => {
  const [routes, setRoutes] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState('');
  const [slabs, setSlabs] = useState([
    { weight: '2 Ton', single_trip_rate: 0, return_trip_rate: 0 },
    { weight: '5 Ton', single_trip_rate: 0, return_trip_rate: 0 },
    { weight: '10 Ton', single_trip_rate: 0, return_trip_rate: 0 },
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchRoutes();
  }, []);

  useEffect(() => {
    if (selectedRouteId) {
      fetchRateMaster();
    }
  }, [selectedRouteId]);

  const fetchRoutes = async () => {
    try {
      const response = await axios.get(`${API_URL}/routes`);
      setRoutes(response.data);
    } catch (error) {
      toast.error('Failed to load routes');
      console.error(error);
    }
  };

  const fetchRateMaster = async () => {
    try {
      const response = await axios.get(`${API_URL}/rate-master/${selectedRouteId}`);
      if (response.data.slabs && response.data.slabs.length > 0) {
        setSlabs(response.data.slabs);
      } else {
        setSlabs([
          { weight: '2 Ton', single_trip_rate: 0, return_trip_rate: 0 },
          { weight: '5 Ton', single_trip_rate: 0, return_trip_rate: 0 },
          { weight: '10 Ton', single_trip_rate: 0, return_trip_rate: 0 },
        ]);
      }
    } catch (error) {
      toast.error('Failed to load rate master');
      console.error(error);
    }
  };

  const addNewSlab = () => {
    setSlabs([...slabs, { weight: '', single_trip_rate: 0, return_trip_rate: 0 }]);
  };

  const removeSlab = (index) => {
    if (slabs.length <= 1) {
      toast.error('At least one weight slab is required');
      return;
    }
    setSlabs(slabs.filter((_, i) => i !== index));
  };

  const updateSlabWeight = (index, value) => {
    const updated = [...slabs];
    updated[index].weight = value;
    setSlabs(updated);
  };

  const updateSlabRate = (index, field, value) => {
    const updated = [...slabs];
    updated[index][field] = parseFloat(value) || 0;
    setSlabs(updated);
  };

  const handleSave = async () => {
    if (!selectedRouteId) {
      toast.error('Please select a route');
      return;
    }

    // Validate all slabs have weights
    const invalidSlabs = slabs.filter(slab => !slab.weight || slab.weight.trim() === '');
    if (invalidSlabs.length > 0) {
      toast.error('Please fill in all weight slab names');
      return;
    }

    setLoading(true);
    try {
      await axios.put(`${API_URL}/rate-master`, {
        route_id: selectedRouteId,
        slabs: slabs,
      });
      toast.success('Rate master updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update rate master');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const selectedRoute = routes.find((r) => r.id === selectedRouteId);

  return (
    <div data-testid="rate-master-page" className="space-y-6">
      <div>
        <h1 className="font-heading font-black text-4xl text-slate-900 tracking-tight">
          Rate Master
        </h1>
        <p className="font-body text-slate-600 mt-2">Configure rates for routes and weight slabs</p>
      </div>

      <Card className="border-slate-200 shadow-sm max-w-4xl">
        <CardHeader>
          <CardTitle className="font-heading text-xl font-bold text-slate-900">
            Select Route
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <Label className="font-body font-medium text-slate-700 mb-1.5 block">
              Route
            </Label>
            <Select value={selectedRouteId} onValueChange={setSelectedRouteId}>
              <SelectTrigger data-testid="route-select" className="h-10 font-body">
                <SelectValue placeholder="Select a route" />
              </SelectTrigger>
              <SelectContent>
                {routes.map((route) => (
                  <SelectItem key={route.id} value={route.id}>
                    {route.from_location} → {route.to_location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedRouteId && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="font-body text-sm text-blue-900">
                  <span className="font-semibold">Selected Route:</span> {selectedRoute?.from_location} →{' '}
                  {selectedRoute?.to_location}
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading font-bold text-lg text-slate-900">Weight Slabs</h3>
                  <Button
                    onClick={addNewSlab}
                    data-testid="add-weight-slab-button"
                    variant="outline"
                    className="font-body"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Weight Slab
                  </Button>
                </div>
                
                {slabs.map((slab, index) => (
                  <Card key={index} className="border-slate-200">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex-1 mr-4">
                          <Label className="font-body font-medium text-slate-700 mb-1.5 block">
                            Weight Slab Name
                          </Label>
                          <Input
                            data-testid={`weight-name-${index}`}
                            value={slab.weight}
                            onChange={(e) => updateSlabWeight(index, e.target.value)}
                            className="h-10 font-body"
                            placeholder="e.g., 2 Ton, 5 Ton, 10 Ton"
                          />
                        </div>
                        {slabs.length > 1 && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeSlab(index)}
                            data-testid={`remove-slab-${index}`}
                            className="mt-6"
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="font-body font-medium text-slate-700">
                            Single Trip Rate (₹)
                          </Label>
                          <Input
                            data-testid={`single-rate-${index}`}
                            type="number"
                            value={slab.single_trip_rate}
                            onChange={(e) => updateSlabRate(index, 'single_trip_rate', e.target.value)}
                            className="mt-1.5 h-10 font-mono"
                            placeholder="0.00"
                          />
                        </div>
                        <div>
                          <Label className="font-body font-medium text-slate-700">
                            Return Trip Rate (₹)
                          </Label>
                          <Input
                            data-testid={`return-rate-${index}`}
                            type="number"
                            value={slab.return_trip_rate}
                            onChange={(e) => updateSlabRate(index, 'return_trip_rate', e.target.value)}
                            className="mt-1.5 h-10 font-mono"
                            placeholder="0.00"
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Button
                onClick={handleSave}
                data-testid="save-rate-master-button"
                disabled={loading}
                className="w-full bg-blue-700 hover:bg-blue-800 font-body font-medium"
              >
                <Save className="h-4 w-4 mr-2" />
                {loading ? 'Saving...' : 'Save Rate Master'}
              </Button>
            </div>
          )}

          {!selectedRouteId && (
            <div className="text-center py-12">
              <p className="font-body text-slate-600">Please select a route to configure rates</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default RateMaster;