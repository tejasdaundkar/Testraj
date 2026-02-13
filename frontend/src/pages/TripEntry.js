import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Combobox } from '@/components/Combobox';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const TripEntry = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { register, handleSubmit, setValue, watch, reset } = useForm({
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      category: 'Regular',
      trip_type: 'Single',
    },
  });

  const [locations, setLocations] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [weights, setWeights] = useState(['2 Ton', '5 Ton', '10 Ton']);
  const [extraChargesEnabled, setExtraChargesEnabled] = useState(false);
  const [extraCharges, setExtraCharges] = useState([]);
  const [baseRent, setBaseRent] = useState(0);
  const [loading, setLoading] = useState(false);

  const fromLocation = watch('from_location');
  const toLocation = watch('to_location');
  const weight = watch('weight');
  const tripType = watch('trip_type');
  const vehicle = watch('vehicle');

  useEffect(() => {
    fetchMasterData();
    if (id) {
      fetchTrip();
    }
  }, [id]);

  useEffect(() => {
    if (fromLocation && toLocation && weight && tripType) {
      calculateRate();
    }
  }, [fromLocation, toLocation, weight, tripType]);

  const fetchMasterData = async () => {
    try {
      const [routesRes, vehiclesRes] = await Promise.all([
        axios.get(`${API_URL}/routes`),
        axios.get(`${API_URL}/vehicles`),
      ]);

      const uniqueLocations = new Set();
      const uniqueWeights = new Set(['2 Ton', '5 Ton', '10 Ton']); // Default weights
      
      routesRes.data.forEach((route) => {
        uniqueLocations.add(route.from_location);
        uniqueLocations.add(route.to_location);
      });

      // Fetch all rate masters to get weight options
      for (const route of routesRes.data) {
        try {
          const rateRes = await axios.get(`${API_URL}/rate-master/${route.id}`);
          if (rateRes.data.slabs) {
            rateRes.data.slabs.forEach(slab => {
              if (slab.weight) uniqueWeights.add(slab.weight);
            });
          }
        } catch (err) {
          // Ignore errors for routes without rates
        }
      }

      setLocations(Array.from(uniqueLocations));
      setWeights(Array.from(uniqueWeights));
      setVehicles(vehiclesRes.data.map((v) => v.vehicle_number));
    } catch (error) {
      toast.error('Failed to load master data');
      console.error(error);
    }
  };

  const fetchTrip = async () => {
    try {
      const response = await axios.get(`${API_URL}/trips`);
      const trip = response.data.find((t) => t.id === id);
      if (trip) {
        reset(trip);
        setBaseRent(trip.base_rent);
        if (trip.extra_charges && trip.extra_charges.length > 0) {
          setExtraChargesEnabled(true);
          setExtraCharges(trip.extra_charges);
        }
      }
    } catch (error) {
      toast.error('Failed to load trip');
      console.error(error);
    }
  };

  const calculateRate = async () => {
    try {
      const response = await axios.post(`${API_URL}/rate-master/calculate`, {
        from_location: fromLocation,
        to_location: toLocation,
        weight: weight,
        trip_type: tripType,
      });

      if (response.data.found) {
        setBaseRent(response.data.rate);
      } else {
        setBaseRent(0);
      }
    } catch (error) {
      console.error('Failed to calculate rate:', error);
    }
  };

  const addExtraCharge = () => {
    setExtraCharges([...extraCharges, { description: '', amount: 0 }]);
  };

  const removeExtraCharge = (index) => {
    setExtraCharges(extraCharges.filter((_, i) => i !== index));
  };

  const updateExtraCharge = (index, field, value) => {
    const updated = [...extraCharges];
    updated[index][field] = field === 'amount' ? parseFloat(value) || 0 : value;
    setExtraCharges(updated);
  };

  const calculateFinalRent = () => {
    const extraTotal = extraCharges.reduce((sum, charge) => sum + (charge.amount || 0), 0);
    return baseRent + extraTotal;
  };

  const onSubmit = async (data) => {
    if (!vehicle) {
      toast.error('Please select a vehicle');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...data,
        vehicle,
        base_rent: baseRent,
        extra_charges: extraChargesEnabled ? extraCharges.filter((ec) => ec.description && ec.amount > 0) : [],
        final_rent: calculateFinalRent(),
      };

      if (id) {
        await axios.put(`${API_URL}/trips/${id}`, payload);
        toast.success('Trip updated successfully');
      } else {
        await axios.post(`${API_URL}/trips`, payload);
        toast.success('Trip created successfully');
      }
      navigate('/trips');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save trip');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="trip-entry-page" className="space-y-6">
      <div>
        <h1 className="font-heading font-black text-4xl text-slate-900 tracking-tight">
          {id ? 'Edit Trip' : 'New Trip Entry'}
        </h1>
        <p className="font-body text-slate-600 mt-2">Enter trip details for billing</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="font-heading text-xl font-bold text-slate-900">
              Trip Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <Label htmlFor="date" className="font-body font-medium text-slate-700">
                  Date
                </Label>
                <Input
                  id="date"
                  data-testid="trip-date-input"
                  type="date"
                  {...register('date', { required: true })}
                  className="mt-1.5 h-10 font-body"
                />
              </div>

              <div>
                <Label className="font-body font-medium text-slate-700 mb-1.5 block">
                  From
                </Label>
                <Combobox
                  testId="trip-from-input"
                  options={locations}
                  value={fromLocation || ''}
                  onValueChange={(value) => setValue('from_location', value)}
                  placeholder="Select or type location"
                />
              </div>

              <div>
                <Label className="font-body font-medium text-slate-700 mb-1.5 block">
                  To
                </Label>
                <Combobox
                  testId="trip-to-input"
                  options={locations}
                  value={toLocation || ''}
                  onValueChange={(value) => setValue('to_location', value)}
                  placeholder="Select or type location"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <Label className="font-body font-medium text-slate-700 mb-1.5 block">
                  Vehicle
                </Label>
                <Combobox
                  testId="trip-vehicle-input"
                  options={vehicles}
                  value={vehicle || ''}
                  onValueChange={(value) => setValue('vehicle', value)}
                  placeholder="Select or type vehicle"
                />
              </div>

              <div>
                <Label className="font-body font-medium text-slate-700 mb-1.5 block">
                  Weight
                </Label>
                <Combobox
                  testId="trip-weight-input"
                  options={weights}
                  value={weight || ''}
                  onValueChange={(value) => setValue('weight', value)}
                  placeholder="Select or type weight"
                  allowCustom={true}
                />
              </div>

              <div>
                <Label htmlFor="trip_type" className="font-body font-medium text-slate-700">
                  Trip Type
                </Label>
                <Select
                  value={tripType}
                  onValueChange={(value) => setValue('trip_type', value)}
                >
                  <SelectTrigger data-testid="trip-type-select" className="mt-1.5 h-10 font-body">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Single">Single</SelectItem>
                    <SelectItem value="Return">Return</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <Label htmlFor="category" className="font-body font-medium text-slate-700">
                  Category
                </Label>
                <Select
                  defaultValue="Regular"
                  onValueChange={(value) => setValue('category', value)}
                >
                  <SelectTrigger data-testid="trip-category-select" className="mt-1.5 h-10 font-body">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Regular">Regular</SelectItem>
                    <SelectItem value="Dispatch">Dispatch</SelectItem>
                    <SelectItem value="Local">Local</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="challan_number" className="font-body font-medium text-slate-700">
                  Challan Number (Optional)
                </Label>
                <Input
                  id="challan_number"
                  data-testid="trip-challan-input"
                  {...register('challan_number')}
                  className="mt-1.5 h-10 font-body"
                  placeholder="Enter challan number"
                />
              </div>

              <div>
                <Label className="font-body font-medium text-slate-700">Base Rent</Label>
                <Input
                  data-testid="trip-base-rent-display"
                  value={`₹ ${baseRent.toFixed(2)}`}
                  readOnly
                  className="mt-1.5 h-10 font-mono font-semibold bg-slate-50 text-slate-700"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200">
              <div className="flex items-center space-x-3 mb-4">
                <Switch
                  data-testid="extra-charges-toggle"
                  checked={extraChargesEnabled}
                  onCheckedChange={setExtraChargesEnabled}
                />
                <Label className="font-body font-medium text-slate-700">
                  Add Extra Charges
                </Label>
              </div>

              {extraChargesEnabled && (
                <div className="space-y-3">
                  {extraCharges.map((charge, index) => (
                    <div key={index} className="flex gap-3">
                      <Input
                        data-testid={`extra-charge-desc-${index}`}
                        placeholder="Description"
                        value={charge.description}
                        onChange={(e) => updateExtraCharge(index, 'description', e.target.value)}
                        className="flex-1 h-10 font-body"
                      />
                      <Input
                        data-testid={`extra-charge-amount-${index}`}
                        type="number"
                        placeholder="Amount"
                        value={charge.amount}
                        onChange={(e) => updateExtraCharge(index, 'amount', e.target.value)}
                        className="w-32 h-10 font-mono"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => removeExtraCharge(index)}
                        data-testid={`remove-extra-charge-${index}`}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    onClick={addExtraCharge}
                    data-testid="add-extra-charge-button"
                    className="font-body"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Extra Charge
                  </Button>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-200">
              <div className="flex justify-between items-center">
                <span className="font-heading text-xl font-bold text-slate-900">Final Rent:</span>
                <span data-testid="trip-final-rent-display" className="font-mono text-2xl font-black text-blue-700">
                  ₹ {calculateFinalRent().toFixed(2)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4 mt-6">
          <Button
            type="submit"
            data-testid="trip-submit-button"
            disabled={loading}
            className="bg-blue-700 hover:bg-blue-800 font-body font-medium transition-all duration-200 active:scale-95"
          >
            {loading ? 'Saving...' : id ? 'Update Trip' : 'Create Trip'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/trips')}
            data-testid="trip-cancel-button"
            className="font-body"
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default TripEntry;