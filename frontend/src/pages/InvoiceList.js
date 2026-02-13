import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Eye } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const InvoiceList = () => {
  const navigate = useNavigate();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const response = await axios.get(`${API_URL}/invoices`);
      setInvoices(response.data);
    } catch (error) {
      toast.error('Failed to load invoices');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="font-body text-slate-600">Loading invoices...</p>
      </div>
    );
  }

  return (
    <div data-testid="invoice-list-page" className="space-y-6">
      <div>
        <h1 className="font-heading font-black text-4xl text-slate-900 tracking-tight">
          Invoice List
        </h1>
        <p className="font-body text-slate-600 mt-2">View all generated invoices</p>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader>
          <CardTitle className="font-heading text-xl font-bold text-slate-900">
            All Invoices ({invoices.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {invoices.length === 0 ? (
            <div className="text-center py-12">
              <p className="font-body text-slate-600">No invoices found. Generate your first invoice!</p>
            </div>
          ) : (
            <div className="overflow-auto rounded-md border border-slate-200">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="h-12 px-4 text-left align-middle font-body font-medium text-slate-500 text-sm">
                      Bill Number
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-body font-medium text-slate-500 text-sm">
                      Category
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-body font-medium text-slate-500 text-sm">
                      Period
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-body font-medium text-slate-500 text-sm">
                      Total Trips
                    </th>
                    <th className="h-12 px-4 text-right align-middle font-body font-medium text-slate-500 text-sm">
                      Total Amount
                    </th>
                    <th className="h-12 px-4 text-center align-middle font-body font-medium text-slate-500 text-sm">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((invoice) => (
                    <tr
                      key={invoice.bill_number}
                      className="border-b border-slate-100 transition-colors hover:bg-slate-50/50"
                      data-testid={`invoice-row-${invoice.bill_number}`}
                    >
                      <td className="p-4 align-middle font-mono text-sm text-slate-700 font-semibold">
                        #{invoice.bill_number}
                      </td>
                      <td className="p-4 align-middle font-body text-sm text-slate-700">
                        <span
                          className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                            invoice.category === 'Regular'
                              ? 'bg-blue-100 text-blue-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {invoice.category}
                        </span>
                      </td>
                      <td className="p-4 align-middle font-body text-sm text-slate-700">
                        {invoice.from_date} to {invoice.to_date}
                      </td>
                      <td className="p-4 align-middle font-body text-sm text-slate-700">
                        {invoice.regular_trips.length + invoice.dispatch_trips.length} trips
                      </td>
                      <td className="p-4 align-middle font-mono text-sm text-slate-700 text-right font-semibold">
                        ₹{invoice.total_amount.toFixed(2)}
                      </td>
                      <td className="p-4 align-middle">
                        <div className="flex items-center justify-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/invoices/${invoice.bill_number}/preview`)}
                            data-testid={`view-invoice-${invoice.bill_number}`}
                            className="font-body"
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View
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

export default InvoiceList;