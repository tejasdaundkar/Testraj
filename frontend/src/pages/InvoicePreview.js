import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Printer, Download, ArrowLeft, TruckIcon, Building2, Phone } from 'lucide-react';

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const InvoicePreview = () => {
  const { billNumber } = useParams();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [billNumber]);

  const fetchData = async () => {
    try {
      const [invoiceRes, companyRes] = await Promise.all([
        axios.get(`${API_URL}/invoices/${billNumber}`),
        axios.get(`${API_URL}/company-settings`),
      ]);
      setInvoice(invoiceRes.data);
      setCompany(companyRes.data);
    } catch (error) {
      toast.error('Failed to load invoice');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadExcel = async () => {
    try {
      const response = await axios.get(`${API_URL}/invoices/${billNumber}/excel`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice_${billNumber}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Excel downloaded successfully');
    } catch (error) {
      toast.error('Failed to download Excel');
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="font-body text-slate-600">Loading invoice...</p>
      </div>
    );
  }

  if (!invoice || !company) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="font-body text-slate-600">Invoice not found</p>
      </div>
    );
  }

  // Calculate pagination
  const regularTrips = invoice.regular_trips || [];
  const dispatchTrips = invoice.dispatch_trips || [];
  const ROWS_PER_PAGE = 15;

  // Group trips into pages
  const regularPages = [];
  for (let i = 0; i < regularTrips.length; i += ROWS_PER_PAGE) {
    regularPages.push(regularTrips.slice(i, i + ROWS_PER_PAGE));
  }

  // Dispatch must start on a new page
  const dispatchPages = [];
  if (dispatchTrips.length > 0) {
    for (let i = 0; i < dispatchTrips.length; i += ROWS_PER_PAGE) {
      dispatchPages.push(dispatchTrips.slice(i, i + ROWS_PER_PAGE));
    }
  }

  const totalPages = regularPages.length + dispatchPages.length;

  return (
    <div data-testid="invoice-preview-page">
      <div className="no-print mb-6 flex items-center gap-4">
        <Button
          variant="outline"
          onClick={() => navigate('/invoices')}
          data-testid="back-to-invoices-button"
          className="font-body"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Invoices
        </Button>
        <Button
          onClick={handlePrint}
          data-testid="print-invoice-button"
          className="bg-blue-700 hover:bg-blue-800 font-body font-medium"
        >
          <Printer className="h-4 w-4 mr-2" />
          Print
        </Button>
        <Button
          onClick={handleDownloadExcel}
          data-testid="download-excel-button"
          variant="outline"
          className="font-body"
        >
          <Download className="h-4 w-4 mr-2" />
          Download Excel
        </Button>
      </div>

      {/* Regular Pages */}
      {regularPages.map((pageTrips, pageIndex) => (
        <div
          key={`regular-${pageIndex}`}
          className="bg-white shadow-lg mx-auto max-w-[210mm] min-h-[297mm] p-[15mm] mb-8 print:shadow-none print:p-0 print:m-0 print:page-break-after-always"
        >
          {/* Header (only on first page) */}
          {pageIndex === 0 && (
            <>
              <div className="relative mb-8">
                <div className="bg-gradient-to-r from-blue-700 to-blue-900 text-white py-6 px-8 rounded-lg shadow-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="h-12 w-12 bg-white rounded-lg flex items-center justify-center">
                        <TruckIcon className="h-7 w-7 text-blue-700" />
                      </div>
                      <div>
                        <h1 className="font-heading font-black text-3xl tracking-tight">
                          {company.company_name}
                        </h1>
                        <p className="font-body text-blue-100 text-sm">Professional Transport Solutions</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-md border border-white/30">
                        <p className="text-xs text-blue-100 mb-1">INVOICE NO.</p>
                        <p className="font-heading font-black text-2xl">{invoice.bill_number}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm pt-3 border-t border-white/30">
                    <div className="flex items-center space-x-4">
                      <span className="flex items-center">
                        <Building2 className="h-4 w-4 mr-1.5" />
                        {company.company_address}
                      </span>
                      <span className="flex items-center">
                        <Phone className="h-4 w-4 mr-1.5" />
                        {company.mobile}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mb-6 grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                  <p className="text-xs font-body font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Bill To
                  </p>
                  <p className="font-heading font-bold text-lg text-slate-900 mb-1">{company.client_name}</p>
                  <p className="font-body text-sm text-slate-600 leading-relaxed">{company.client_address}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                  <p className="text-xs font-body font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Billing Period
                  </p>
                  <div className="flex items-center space-x-2 mt-2">
                    <div className="flex-1">
                      <p className="text-xs text-slate-500">From</p>
                      <p className="font-mono font-semibold text-slate-900">{invoice.from_date}</p>
                    </div>
                    <div className="text-slate-400">→</div>
                    <div className="flex-1">
                      <p className="text-xs text-slate-500">To</p>
                      <p className="font-mono font-semibold text-slate-900">{invoice.to_date}</p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Table */}
          <table className="w-full border-collapse border border-slate-900 mb-6">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-900 p-2 font-heading font-bold text-sm text-left">
                  Date
                </th>
                <th className="border border-slate-900 p-2 font-heading font-bold text-sm text-left">
                  Description
                </th>
                <th className="border border-slate-900 p-2 font-heading font-bold text-sm text-left">
                  Vehicle No
                </th>
                <th className="border border-slate-900 p-2 font-heading font-bold text-sm text-left">
                  Ch. No
                </th>
                <th className="border border-slate-900 p-2 font-heading font-bold text-sm text-right">
                  Amount
                </th>
                <th className="border border-slate-900 p-2 font-heading font-bold text-sm text-left">
                  Weight
                </th>
              </tr>
            </thead>
            <tbody>
              {pageTrips.map((trip, idx) => (
                <tr key={idx}>
                  <td className="border border-slate-900 p-2 font-mono text-xs text-slate-700">
                    {trip.date}
                  </td>
                  <td className="border border-slate-900 p-2 font-body text-xs text-slate-700">
                    {trip.from_location} → {trip.to_location} ({trip.trip_type})
                  </td>
                  <td className="border border-slate-900 p-2 font-mono text-xs text-slate-700">
                    {trip.vehicle}
                  </td>
                  <td className="border border-slate-900 p-2 font-mono text-xs text-slate-700">
                    {trip.challan_number || ''}
                  </td>
                  <td className="border border-slate-900 p-2 font-mono text-xs text-slate-700 text-right">
                    {trip.final_rent.toFixed(2)}
                  </td>
                  <td className="border border-slate-900 p-2 font-body text-xs text-slate-700">
                    {trip.weight}
                  </td>
                </tr>
              ))}
              {/* Fill empty rows to maintain 15 rows per page */}
              {Array.from({ length: ROWS_PER_PAGE - pageTrips.length }).map((_, idx) => (
                <tr key={`empty-${idx}`}>
                  <td className="border border-slate-900 p-2 h-8">&nbsp;</td>
                  <td className="border border-slate-900 p-2">&nbsp;</td>
                  <td className="border border-slate-900 p-2">&nbsp;</td>
                  <td className="border border-slate-900 p-2">&nbsp;</td>
                  <td className="border border-slate-900 p-2">&nbsp;</td>
                  <td className="border border-slate-900 p-2">&nbsp;</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Footer */}
          <div className="flex justify-between items-center text-sm font-body text-slate-600">
            <p>
              Page {pageIndex + 1} of {totalPages}
            </p>
            <p className="text-xs italic">Software by BML Technology</p>
          </div>
        </div>
      ))}

      {/* Dispatch Pages (Always start on new page) */}
      {dispatchPages.map((pageTrips, pageIndex) => (
        <div
          key={`dispatch-${pageIndex}`}
          className="bg-white shadow-lg mx-auto max-w-[210mm] min-h-[297mm] p-[15mm] mb-8 print:shadow-none print:p-0 print:m-0 print:page-break-after-always"
        >
          {/* Dispatch Header (only on first dispatch page) */}
          {pageIndex === 0 && (
            <>
              <div className="relative mb-8">
                <div className="bg-gradient-to-r from-purple-700 to-purple-900 text-white py-6 px-8 rounded-lg shadow-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="h-12 w-12 bg-white rounded-lg flex items-center justify-center">
                        <TruckIcon className="h-7 w-7 text-purple-700" />
                      </div>
                      <div>
                        <h1 className="font-heading font-black text-3xl tracking-tight">
                          {company.company_name}
                        </h1>
                        <p className="font-body text-purple-100 text-sm">Professional Transport Solutions</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-md border border-white/30">
                        <p className="text-xs text-purple-100 mb-1">INVOICE NO.</p>
                        <p className="font-heading font-black text-2xl">{invoice.bill_number}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm pt-3 border-t border-white/30">
                    <div className="flex items-center space-x-4">
                      <span className="flex items-center">
                        <Building2 className="h-4 w-4 mr-1.5" />
                        {company.company_address}
                      </span>
                      <span className="flex items-center">
                        <Phone className="h-4 w-4 mr-1.5" />
                        {company.mobile}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 bg-purple-50 border-l-4 border-purple-700 p-3">
                  <p className="font-heading font-bold text-lg text-purple-900">
                    Dispatch Trips Section
                  </p>
                </div>
              </div>

              <div className="mb-6 grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                  <p className="text-xs font-body font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Bill To
                  </p>
                  <p className="font-heading font-bold text-lg text-slate-900 mb-1">{company.client_name}</p>
                  <p className="font-body text-sm text-slate-600 leading-relaxed">{company.client_address}</p>
                </div>
                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                  <p className="text-xs font-body font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Billing Period
                  </p>
                  <div className="flex items-center space-x-2 mt-2">
                    <div className="flex-1">
                      <p className="text-xs text-slate-500">From</p>
                      <p className="font-mono font-semibold text-slate-900">{invoice.from_date}</p>
                    </div>
                    <div className="text-slate-400">→</div>
                    <div className="flex-1">
                      <p className="text-xs text-slate-500">To</p>
                      <p className="font-mono font-semibold text-slate-900">{invoice.to_date}</p>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Table */}
          <table className="w-full border-collapse border border-slate-900 mb-6">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-900 p-2 font-heading font-bold text-sm text-left">
                  Date
                </th>
                <th className="border border-slate-900 p-2 font-heading font-bold text-sm text-left">
                  Description
                </th>
                <th className="border border-slate-900 p-2 font-heading font-bold text-sm text-left">
                  Vehicle No
                </th>
                <th className="border border-slate-900 p-2 font-heading font-bold text-sm text-left">
                  Ch. No
                </th>
                <th className="border border-slate-900 p-2 font-heading font-bold text-sm text-right">
                  Amount
                </th>
                <th className="border border-slate-900 p-2 font-heading font-bold text-sm text-left">
                  Weight
                </th>
              </tr>
            </thead>
            <tbody>
              {pageTrips.map((trip, idx) => (
                <tr key={idx}>
                  <td className="border border-slate-900 p-2 font-mono text-xs text-slate-700">
                    {trip.date}
                  </td>
                  <td className="border border-slate-900 p-2 font-body text-xs text-slate-700">
                    {trip.from_location} → {trip.to_location} ({trip.trip_type})
                  </td>
                  <td className="border border-slate-900 p-2 font-mono text-xs text-slate-700">
                    {trip.vehicle}
                  </td>
                  <td className="border border-slate-900 p-2 font-mono text-xs text-slate-700">
                    {trip.challan_number || ''}
                  </td>
                  <td className="border border-slate-900 p-2 font-mono text-xs text-slate-700 text-right">
                    {trip.final_rent.toFixed(2)}
                  </td>
                  <td className="border border-slate-900 p-2 font-body text-xs text-slate-700">
                    {trip.weight}
                  </td>
                </tr>
              ))}
              {/* Fill empty rows */}
              {Array.from({ length: ROWS_PER_PAGE - pageTrips.length }).map((_, idx) => (
                <tr key={`empty-${idx}`}>
                  <td className="border border-slate-900 p-2 h-8">&nbsp;</td>
                  <td className="border border-slate-900 p-2">&nbsp;</td>
                  <td className="border border-slate-900 p-2">&nbsp;</td>
                  <td className="border border-slate-900 p-2">&nbsp;</td>
                  <td className="border border-slate-900 p-2">&nbsp;</td>
                  <td className="border border-slate-900 p-2">&nbsp;</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Footer */}
          <div className="flex justify-between items-center text-sm font-body text-slate-600">
            <p>
              Page {regularPages.length + pageIndex + 1} of {totalPages}
            </p>
            <p className="text-xs italic">Software by BML Technology</p>
          </div>
        </div>
      ))}

      {/* Grand Total Page */}
      <div className="bg-white shadow-lg mx-auto max-w-[210mm] min-h-[297mm] p-[15mm] print:shadow-none print:p-0 print:m-0">
        <div className="flex flex-col justify-between h-full">
          <div>
            <div className="border-2 border-slate-900 p-6 rounded-lg">
              <h2 className="font-heading font-bold text-2xl text-slate-900 mb-6">
                Invoice Summary
              </h2>
              <div className="space-y-3 font-body">
                <div className="flex justify-between">
                  <span className="text-slate-600">Regular Trips:</span>
                  <span className="font-semibold text-slate-900">{regularTrips.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Dispatch Trips:</span>
                  <span className="font-semibold text-slate-900">{dispatchTrips.length}</span>
                </div>
                <div className="flex justify-between pt-3 border-t-2 border-slate-900">
                  <span className="font-heading font-bold text-xl text-slate-900">
                    Grand Total:
                  </span>
                  <span className="font-heading font-black text-2xl text-blue-700">
                    ₹{invoice.total_amount.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-between items-center text-sm font-body text-slate-600 mt-12">
            <p>Final Page</p>
            <p className="text-xs italic">Software by BML Technology</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;
