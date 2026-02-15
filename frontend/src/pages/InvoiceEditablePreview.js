import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Save, X, Trash2, Plus } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const InvoiceEditablePreview = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { draftInvoice, company } = location.state || {};

  const [billNumber, setBillNumber] = useState('');
  const [billDate, setBillDate] = useState(new Date().toISOString().split('T')[0]);
  const [regularTrips, setRegularTrips] = useState([]);
  const [dispatchTrips, setDispatchTrips] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!draftInvoice) {
      navigate('/invoices/generate');
      return;
    }

    setBillNumber(draftInvoice.bill_number.toString());
    setRegularTrips(draftInvoice.regular_trips.map(t => ({ ...t, editing: false })));
    setDispatchTrips(draftInvoice.dispatch_trips.map(t => ({ ...t, editing: false })));
  }, [draftInvoice, navigate]);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toISOString().split('T')[0];
  };

  const formatDisplayDate = (dateStr) => {
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const updateTrip = (category, index, field, value) => {
    if (category === 'regular') {
      const updated = [...regularTrips];
      if (field === 'base_rent' || field === 'final_rent') {
        updated[index][field] = parseFloat(value) || 0;
      } else {
        updated[index][field] = value;
      }
      setRegularTrips(updated);
    } else {
      const updated = [...dispatchTrips];
      if (field === 'base_rent' || field === 'final_rent') {
        updated[index][field] = parseFloat(value) || 0;
      } else {
        updated[index][field] = value;
      }
      setDispatchTrips(updated);
    }
  };

  const updateExtraCharge = (category, tripIndex, extraIndex, field, value) => {
    if (category === 'regular') {
      const updated = [...regularTrips];
      if (field === 'amount') {
        updated[tripIndex].extra_charges[extraIndex][field] = parseFloat(value) || 0;
      } else {
        updated[tripIndex].extra_charges[extraIndex][field] = value;
      }
      // Recalculate final rent
      const baseRent = updated[tripIndex].base_rent;
      const extrasTotal = updated[tripIndex].extra_charges.reduce((sum, e) => sum + (e.amount || 0), 0);
      updated[tripIndex].final_rent = baseRent + extrasTotal;
      setRegularTrips(updated);
    } else {
      const updated = [...dispatchTrips];
      if (field === 'amount') {
        updated[tripIndex].extra_charges[extraIndex][field] = parseFloat(value) || 0;
      } else {
        updated[tripIndex].extra_charges[extraIndex][field] = value;
      }
      const baseRent = updated[tripIndex].base_rent;
      const extrasTotal = updated[tripIndex].extra_charges.reduce((sum, e) => sum + (e.amount || 0), 0);
      updated[tripIndex].final_rent = baseRent + extrasTotal;
      setDispatchTrips(updated);
    }
  };

  const addExtraCharge = (category, tripIndex) => {
    if (category === 'regular') {
      const updated = [...regularTrips];
      if (!updated[tripIndex].extra_charges) {
        updated[tripIndex].extra_charges = [];
      }
      updated[tripIndex].extra_charges.push({ description: '', amount: 0 });
      setRegularTrips(updated);
    } else {
      const updated = [...dispatchTrips];
      if (!updated[tripIndex].extra_charges) {
        updated[tripIndex].extra_charges = [];
      }
      updated[tripIndex].extra_charges.push({ description: '', amount: 0 });
      setDispatchTrips(updated);
    }
  };

  const removeExtraCharge = (category, tripIndex, extraIndex) => {
    if (category === 'regular') {
      const updated = [...regularTrips];
      updated[tripIndex].extra_charges.splice(extraIndex, 1);
      // Recalculate final rent
      const baseRent = updated[tripIndex].base_rent;
      const extrasTotal = updated[tripIndex].extra_charges.reduce((sum, e) => sum + (e.amount || 0), 0);
      updated[tripIndex].final_rent = baseRent + extrasTotal;
      setRegularTrips(updated);
    } else {
      const updated = [...dispatchTrips];
      updated[tripIndex].extra_charges.splice(extraIndex, 1);
      const baseRent = updated[tripIndex].base_rent;
      const extrasTotal = updated[tripIndex].extra_charges.reduce((sum, e) => sum + (e.amount || 0), 0);
      updated[tripIndex].final_rent = baseRent + extrasTotal;
      setDispatchTrips(updated);
    }
  };

  const removeTrip = (category, index) => {
    if (!window.confirm('Are you sure you want to remove this trip?')) return;
    
    if (category === 'regular') {
      setRegularTrips(regularTrips.filter((_, i) => i !== index));
    } else {
      setDispatchTrips(dispatchTrips.filter((_, i) => i !== index));
    }
  };

  const calculateTotal = () => {
    const regularTotal = regularTrips.reduce((sum, t) => sum + (t.final_rent || 0), 0);
    const dispatchTotal = dispatchTrips.reduce((sum, t) => sum + (t.final_rent || 0), 0);
    return regularTotal + dispatchTotal;
  };

  const validateAndSave = async () => {
    // Validate bill number
    if (!billNumber || isNaN(billNumber)) {
      toast.error('Bill number must be a valid number');
      return;
    }

    // Check if bill number already exists
    try {
      const response = await axios.get(`${API_URL}/invoices/${billNumber}`);
      if (response.data && response.data.bill_number) {
        toast.error('Bill number already exists. Please use a different number.');
        return;
      }
    } catch (error) {
      // If 404, bill number is available
      if (error.response?.status !== 404) {
        toast.error('Failed to validate bill number');
        return;
      }
    }

    // Save invoice
    setSaving(true);
    try {
      const invoiceData = {
        bill_number: parseInt(billNumber),
        category: draftInvoice.category,
        from_date: draftInvoice.from_date,
        to_date: draftInvoice.to_date,
        bill_date: billDate,
        total_amount: calculateTotal(),
        regular_trips: regularTrips,
        dispatch_trips: dispatchTrips,
        created_at: new Date().toISOString(),
      };

      await axios.post(`${API_URL}/invoices/save-manual`, invoiceData);
      toast.success(`Invoice #${billNumber} saved successfully`);
      navigate(`/invoices/${billNumber}/preview`);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save invoice');
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  if (!draftInvoice || !company) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-heading font-black text-4xl text-slate-900 tracking-tight">
            Edit Invoice Preview
          </h1>
          <p className="font-body text-slate-600 mt-2">Review and edit before saving</p>
        </div>
        <div className="flex gap-3">
          <Button
            variant="outline"
            onClick={() => navigate('/invoices/generate')}
            data-testid="cancel-preview-button"
          >
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
          <Button
            onClick={validateAndSave}
            disabled={saving}
            data-testid="confirm-save-button"
            className="bg-blue-700 hover:bg-blue-800"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Confirm & Save'}
          </Button>
        </div>
      </div>

      {/* Bill Details */}
      <div className="grid grid-cols-3 gap-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
        <div>
          <label className="text-sm font-semibold text-slate-700">Bill Number</label>
          <Input
            type="number"
            value={billNumber}
            onChange={(e) => setBillNumber(e.target.value)}
            data-testid="edit-bill-number"
            className="mt-1 font-mono"
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-700">Bill Date</label>
          <Input
            type="date"
            value={billDate}
            onChange={(e) => setBillDate(e.target.value)}
            data-testid="edit-bill-date"
            className="mt-1"
          />
        </div>
        <div>
          <label className="text-sm font-semibold text-slate-700">Total Amount</label>
          <div className="mt-1 p-2 bg-white border rounded font-mono font-bold text-lg text-blue-700">
            ₹{Math.round(calculateTotal())}
          </div>
        </div>
      </div>

      {/* Regular Trips Table */}
      {regularTrips.length > 0 && (
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-slate-100 p-3 border-b">
            <h3 className="font-heading font-bold text-lg">Regular Trips</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="p-2 text-left text-xs font-semibold">Date</th>
                  <th className="p-2 text-left text-xs font-semibold">From → To</th>
                  <th className="p-2 text-left text-xs font-semibold">Vehicle</th>
                  <th className="p-2 text-left text-xs font-semibold">Ch. No</th>
                  <th className="p-2 text-left text-xs font-semibold">Weight</th>
                  <th className="p-2 text-right text-xs font-semibold">Base Rent</th>
                  <th className="p-2 text-right text-xs font-semibold">Final Rent</th>
                  <th className="p-2 text-center text-xs font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {regularTrips.map((trip, idx) => (
                  <>
                    <tr key={`regular-${idx}`} className="border-b hover:bg-slate-50">
                      <td className="p-2">
                        <Input
                          type="date"
                          value={formatDate(trip.date)}
                          onChange={(e) => updateTrip('regular', idx, 'date', e.target.value)}
                          className="text-xs h-8"
                        />
                      </td>
                      <td className="p-2">
                        <div className="flex gap-1 items-center text-xs">
                          <Input
                            value={trip.from_location}
                            onChange={(e) => updateTrip('regular', idx, 'from_location', e.target.value)}
                            className="text-xs h-8 w-24"
                          />
                          <span>→</span>
                          <Input
                            value={trip.to_location}
                            onChange={(e) => updateTrip('regular', idx, 'to_location', e.target.value)}
                            className="text-xs h-8 w-24"
                          />
                        </div>
                      </td>
                      <td className="p-2">
                        <Input
                          value={trip.vehicle}
                          onChange={(e) => updateTrip('regular', idx, 'vehicle', e.target.value)}
                          className="text-xs h-8"
                        />
                      </td>
                      <td className="p-2">
                        <Input
                          value={trip.challan_number || ''}
                          onChange={(e) => updateTrip('regular', idx, 'challan_number', e.target.value)}
                          className="text-xs h-8"
                        />
                      </td>
                      <td className="p-2">
                        <Input
                          value={trip.weight}
                          onChange={(e) => updateTrip('regular', idx, 'weight', e.target.value)}
                          className="text-xs h-8"
                        />
                      </td>
                      <td className="p-2">
                        <Input
                          type="number"
                          value={trip.base_rent}
                          onChange={(e) => updateTrip('regular', idx, 'base_rent', e.target.value)}
                          className="text-xs h-8 text-right"
                        />
                      </td>
                      <td className="p-2 text-right font-mono font-semibold">
                        ₹{Math.round(trip.final_rent)}
                      </td>
                      <td className="p-2 text-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeTrip('regular', idx)}
                          className="h-7 w-7"
                        >
                          <Trash2 className="h-3 w-3 text-red-600" />
                        </Button>
                      </td>
                    </tr>
                    {trip.extra_charges && trip.extra_charges.map((extra, extraIdx) => (
                      <tr key={`extra-${idx}-${extraIdx}`} className="bg-blue-50 border-b">
                        <td className="p-2"></td>
                        <td colSpan="4" className="p-2">
                          <Input
                            value={extra.description}
                            onChange={(e) => updateExtraCharge('regular', idx, extraIdx, 'description', e.target.value)}
                            placeholder="Extra charge description"
                            className="text-xs h-8 italic"
                          />
                        </td>
                        <td className="p-2">
                          <Input
                            type="number"
                            value={extra.amount}
                            onChange={(e) => updateExtraCharge('regular', idx, extraIdx, 'amount', e.target.value)}
                            className="text-xs h-8 text-right"
                          />
                        </td>
                        <td className="p-2"></td>
                        <td className="p-2 text-center">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeExtraCharge('regular', idx, extraIdx)}
                            className="h-7 w-7"
                          >
                            <Trash2 className="h-3 w-3 text-red-600" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                    <tr className="border-b">
                      <td colSpan="8" className="p-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => addExtraCharge('regular', idx)}
                          className="text-xs"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Add Extra Charge
                        </Button>
                      </td>
                    </tr>
                  </>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Dispatch Trips Table */}
      {dispatchTrips.length > 0 && (
        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <div className="bg-purple-100 p-3 border-b">
            <h3 className="font-heading font-bold text-lg">Dispatch Trips</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b">
                <tr>
                  <th className="p-2 text-left text-xs font-semibold">Date</th>
                  <th className="p-2 text-left text-xs font-semibold">From → To</th>
                  <th className="p-2 text-left text-xs font-semibold">Vehicle</th>
                  <th className="p-2 text-left text-xs font-semibold">Ch. No</th>
                  <th className="p-2 text-left text-xs font-semibold">Weight</th>
                  <th className="p-2 text-right text-xs font-semibold">Base Rent</th>
                  <th className="p-2 text-right text-xs font-semibold">Final Rent</th>
                  <th className="p-2 text-center text-xs font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {dispatchTrips.map((trip, idx) => (
                  <>
                    <tr key={`dispatch-${idx}`} className="border-b hover:bg-slate-50">
                      <td className="p-2">
                        <Input
                          type="date"
                          value={formatDate(trip.date)}
                          onChange={(e) => updateTrip('dispatch', idx, 'date', e.target.value)}
                          className="text-xs h-8"
                        />
                      </td>
                      <td className="p-2">
                        <div className="flex gap-1 items-center text-xs">
                          <Input
                            value={trip.from_location}
                            onChange={(e) => updateTrip('dispatch', idx, 'from_location', e.target.value)}
                            className="text-xs h-8 w-24"
                          />
                          <span>→</span>
                          <Input
                            value={trip.to_location}
                            onChange={(e) => updateTrip('dispatch', idx, 'to_location', e.target.value)}
                            className="text-xs h-8 w-24"
                          />
                        </div>
                      </td>
                      <td className="p-2">
                        <Input
                          value={trip.vehicle}
                          onChange={(e) => updateTrip('dispatch', idx, 'vehicle', e.target.value)}
                          className="text-xs h-8"
                        />
                      </td>
                      <td className="p-2">
                        <Input
                          value={trip.challan_number || ''}
                          onChange={(e) => updateTrip('dispatch', idx, 'challan_number', e.target.value)}
                          className="text-xs h-8"
                        />
                      </td>
                      <td className="p-2">
                        <Input
                          value={trip.weight}
                          onChange={(e) => updateTrip('dispatch', idx, 'weight', e.target.value)}
                          className="text-xs h-8"
                        />
                      </td>
                      <td className="p-2">
                        <Input
                          type="number"
                          value={trip.base_rent}
                          onChange={(e) => updateTrip('dispatch', idx, 'base_rent', e.target.value)}
                          className="text-xs h-8 text-right"
                        />
                      </td>
                      <td className="p-2 text-right font-mono font-semibold">
                        ₹{Math.round(trip.final_rent)}
                      </td>
                      <td className="p-2 text-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeTrip('dispatch', idx)}
                          className="h-7 w-7"
                        >
                          <Trash2 className="h-3 w-3 text-red-600" />
                        </Button>
                      </td>
                    </tr>
                    {trip.extra_charges && trip.extra_charges.map((extra, extraIdx) => (
                      <tr key={`extra-${idx}-${extraIdx}`} className="bg-purple-50 border-b">
                        <td className="p-2"></td>
                        <td colSpan="4" className="p-2">
                          <Input
                            value={extra.description}
                            onChange={(e) => updateExtraCharge('dispatch', idx, extraIdx, 'description', e.target.value)}
                            placeholder="Extra charge description"
                            className="text-xs h-8 italic"
                          />
                        </td>
                        <td className="p-2">
                          <Input
                            type="number"
                            value={extra.amount}
                            onChange={(e) => updateExtraCharge('dispatch', idx, extraIdx, 'amount', e.target.value)}
                            className="text-xs h-8 text-right"
                          />
                        </td>
                        <td className="p-2"></td>
                        <td className="p-2 text-center">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeExtraCharge('dispatch', idx, extraIdx)}
                            className="h-7 w-7"
                          >
                            <Trash2 className="h-3 w-3 text-red-600" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                    <tr className="border-b">
                      <td colSpan="8" className="p-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => addExtraCharge('dispatch', idx)}
                          className="text-xs"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Add Extra Charge
                        </Button>
                      </td>
                    </tr>
                  </>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvoiceEditablePreview;
