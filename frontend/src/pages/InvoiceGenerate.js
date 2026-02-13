import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { FileText } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const InvoiceGenerate = () => {
  const navigate = useNavigate();
  const { register, handleSubmit, setValue, watch } = useForm({
    defaultValues: {
      category: 'Regular',
    },
  });
  const [loading, setLoading] = useState(false);

  const category = watch('category');

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/invoices/generate`, data);
      toast.success(`Invoice #${response.data.bill_number} generated successfully`);
      navigate(`/invoices/${response.data.bill_number}/preview`);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to generate invoice');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="invoice-generate-page" className="space-y-6">
      <div>
        <h1 className="font-heading font-black text-4xl text-slate-900 tracking-tight">
          Generate Invoice
        </h1>
        <p className="font-body text-slate-600 mt-2">Create a new invoice for trips</p>
      </div>

      <div className="max-w-2xl">
        <form onSubmit={handleSubmit(onSubmit)}>
          <Card className="border-slate-200 shadow-sm">
            <CardHeader>
              <CardTitle className="font-heading text-xl font-bold text-slate-900 flex items-center">
                <FileText className="h-5 w-5 mr-2" />
                Invoice Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="from_date" className="font-body font-medium text-slate-700">
                  From Date
                </Label>
                <Input
                  id="from_date"
                  data-testid="invoice-from-date"
                  type="date"
                  {...register('from_date', { required: true })}
                  className="mt-1.5 h-10 font-body"
                />
              </div>

              <div>
                <Label htmlFor="to_date" className="font-body font-medium text-slate-700">
                  To Date
                </Label>
                <Input
                  id="to_date"
                  data-testid="invoice-to-date"
                  type="date"
                  {...register('to_date', { required: true })}
                  className="mt-1.5 h-10 font-body"
                />
              </div>

              <div>
                <Label htmlFor="category" className="font-body font-medium text-slate-700">
                  Category
                </Label>
                <Select
                  value={category}
                  onValueChange={(value) => setValue('category', value)}
                >
                  <SelectTrigger data-testid="invoice-category-select" className="mt-1.5 h-10 font-body">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Regular">Regular (includes Dispatch)</SelectItem>
                    <SelectItem value="Local">Local</SelectItem>
                  </SelectContent>
                </Select>
                {category === 'Regular' && (
                  <p className="mt-2 text-sm text-slate-600 font-body">
                    Note: Regular invoice will include both Regular and Dispatch trips, with Dispatch trips starting on a new page.
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-200">
                <Button
                  type="submit"
                  data-testid="generate-invoice-button"
                  disabled={loading}
                  className="w-full bg-blue-700 hover:bg-blue-800 font-body font-medium transition-all duration-200 active:scale-95"
                >
                  {loading ? 'Generating Invoice...' : 'Generate Invoice'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  );
};

export default InvoiceGenerate;