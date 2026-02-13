import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TruckIcon, Car, Route, FileText } from 'lucide-react';
import { toast } from 'sonner';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/dashboard/stats`);
      setStats(response.data);
    } catch (error) {
      toast.error('Failed to load dashboard stats');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="font-body text-slate-600">Loading dashboard...</p>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Trips',
      value: stats?.total_trips || 0,
      icon: TruckIcon,
      color: 'bg-blue-100 text-blue-700',
    },
    {
      title: 'Total Vehicles',
      value: stats?.total_vehicles || 0,
      icon: Car,
      color: 'bg-green-100 text-green-700',
    },
    {
      title: 'Total Routes',
      value: stats?.total_routes || 0,
      icon: Route,
      color: 'bg-purple-100 text-purple-700',
    },
    {
      title: 'Total Invoices',
      value: stats?.total_invoices || 0,
      icon: FileText,
      color: 'bg-orange-100 text-orange-700',
    },
  ];

  return (
    <div data-testid="dashboard" className="space-y-8">
      <div>
        <h1 className="font-heading font-black text-4xl text-slate-900 tracking-tight">
          Dashboard
        </h1>
        <p className="font-body text-slate-600 mt-2">Overview of your transport billing system</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => (
          <Card key={stat.title} className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="font-heading text-sm font-semibold text-slate-600">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon className="h-5 w-5" strokeWidth={1.5} />
              </div>
            </CardHeader>
            <CardContent>
              <p className="font-heading font-black text-3xl text-slate-900">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {stats?.recent_trips && stats.recent_trips.length > 0 && (
        <Card className="border-slate-200 shadow-sm">
          <CardHeader>
            <CardTitle className="font-heading text-xl font-bold text-slate-900">
              Recent Trips
            </CardTitle>
          </CardHeader>
          <CardContent>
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
                      Category
                    </th>
                    <th className="h-12 px-4 text-right align-middle font-body font-medium text-slate-500 text-sm">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recent_trips.map((trip, idx) => (
                    <tr
                      key={idx}
                      className="border-b border-slate-100 transition-colors hover:bg-slate-50/50"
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Dashboard;