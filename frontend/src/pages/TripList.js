import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Plus, Edit, Trash2 } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const TripList = () => {
  const navigate = useNavigate();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      const response = await axios.get(`${API_URL}/trips`);
      setTrips(response.data);
    } catch (error) {
      toast.error('Failed to load trips');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this trip?')) return;

    try {
      await axios.delete(`${API_URL}/trips/${id}`);
      toast.success('Trip deleted successfully');
      fetchTrips();
    } catch (error) {
      toast.error('Failed to delete trip');
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="font-body text-slate-600">Loading trips...</p>
      </div>
    );
  }

  return (
    <div data-testid="trip-list-page" className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-heading font-black text-4xl text-slate-900 tracking-tight">
            Trip List
          </h1>
          <p className="font-body text-slate-600 mt-2">Manage all trips</p>
        </div>
        <Button
          onClick={() => navigate('/trips/new')}
          data-testid="new-trip-button"
          className="bg-blue-700 hover:bg-blue-800 font-body font-medium transition-all duration-200 active:scale-95"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Trip
        </Button>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="font-heading text-xl font-bold text-slate-900">
            All Trips ({trips.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {trips.length === 0 ? (
            <div className="text-center py-12">
              <p className="font-body text-slate-600">No trips found. Create your first trip!</p>
            </div>
          ) : (
            <div className="overflow-auto rounded-md border border-slate-200">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="h-12 px-4 text-left align-middle font-body font-medium text-slate-500 text-sm">
                      Date
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-body font-medium text-slate-500 text-sm">
                      Route
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-body font-medium text-slate-500 text-sm">
                      Vehicle
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-body font-medium text-slate-500 text-sm">
                      Weight
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-body font-medium text-slate-500 text-sm">
                      Trip Type
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-body font-medium text-slate-500 text-sm">
                      Category
                    </th>
                    <th className="h-12 px-4 text-right align-middle font-body font-medium text-slate-500 text-sm">
                      Amount
                    </th>
                    <th className="h-12 px-4 text-center align-middle font-body font-medium text-slate-500 text-sm">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {trips.map((trip) => (
                    <tr
                      key={trip.id}
                      className="border-b border-slate-100 transition-colors hover:bg-slate-50/50"
                      data-testid={`trip-row-${trip.id}`}
                    >
                      <td className="p-4 align-middle font-mono text-sm text-slate-700">
                        {trip.date}
                      </td>
                      <td className="p-4 align-middle font-body text-sm text-slate-700">
                        {trip.from_location} → {trip.to_location}
                      </td>
                      <td className="p-4 align-middle font-mono text-sm text-slate-700">
                        {trip.vehicle}
                      </td>
                      <td className="p-4 align-middle font-body text-sm text-slate-700">
                        {trip.weight}
                      </td>
                      <td className="p-4 align-middle font-body text-sm text-slate-700">
                        {trip.trip_type}
                      </td>
                      <td className="p-4 align-middle font-body text-sm text-slate-700">
                        <span
                          className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                            trip.category === 'Regular'
                              ? 'bg-blue-100 text-blue-700'
                              : trip.category === 'Dispatch'
                              ? 'bg-purple-100 text-purple-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {trip.category}
                        </span>
                      </td>
                      <td className="p-4 align-middle font-mono text-sm text-slate-700 text-right font-semibold">
                        ₹{trip.final_rent.toFixed(2)}
                      </td>
                      <td className="p-4 align-middle">
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => navigate(`/trips/edit/${trip.id}`)}
                            data-testid={`edit-trip-${trip.id}`}
                          >
                            <Edit className="h-4 w-4 text-blue-600" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(trip.id)}
                            data-testid={`delete-trip-${trip.id}`}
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

export default TripList;