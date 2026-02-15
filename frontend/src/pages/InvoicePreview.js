import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Printer, Download, ArrowLeft, FileArchive } from 'lucide-react';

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

  const handleDownloadPDF = async () => {
    try {
      const response = await axios.get(`${API_URL}/invoices/${billNumber}/pdf`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Bill_${billNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('PDF downloaded successfully');
    } catch (error) {
      toast.error('Failed to download PDF');
      console.error(error);
    }
  };

  const handleDownloadExcel = async () => {
    try {
      const response = await axios.get(`${API_URL}/invoices/${billNumber}/excel`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Bill_${billNumber}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Excel downloaded successfully');
    } catch (error) {
      toast.error('Failed to download Excel');
      console.error(error);
    }
  };

  const handleDownloadZIP = async () => {
    try {
      const response = await axios.get(`${API_URL}/invoices/${billNumber}/zip`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `Bill_${billNumber}.zip`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('ZIP downloaded successfully');
    } catch (error) {
      toast.error('Failed to download ZIP');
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

  // Flatten trips with extras and blank rows
  const flattenTrips = (trips) => {
    const flattened = [];
    trips.forEach(trip => {
      flattened.push({ type: 'trip', data: trip });
      if (trip.extra_charges && trip.extra_charges.length > 0) {
        trip.extra_charges.forEach(extra => {
          flattened.push({ type: 'extra', data: extra });
        });
      }
      flattened.push({ type: 'blank' });
    });
    return flattened;
  };

  const regularFlattened = flattenTrips(invoice.regular_trips || []);
  const dispatchFlattened = flattenTrips(invoice.dispatch_trips || []);
  
  // Calculate pages (approximately 20 rows per page for A4)
  const ROWS_PER_PAGE = 20;
  const createPages = (rows) => {
    const pages = [];
    for (let i = 0; i < rows.length; i += ROWS_PER_PAGE) {
      pages.push(rows.slice(i, i + ROWS_PER_PAGE));
    }
    return pages;
  };

  const regularPages = regularFlattened.length > 0 ? createPages(regularFlattened) : [];
  const dispatchPages = dispatchFlattened.length > 0 ? createPages(dispatchFlattened) : [];
  const allPages = [...regularPages, ...dispatchPages];
  const totalPages = allPages.length + 1; // +1 for total page

  const allTrips = [...(invoice.regular_trips || []), ...(invoice.dispatch_trips || [])];
  const grandTotal = allTrips.reduce((sum, trip) => sum + trip.final_rent, 0);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const formatAmount = (amount) => Math.round(amount).toString();

  // Render page header
  const PageHeader = ({ pageNum }) => (
    <div className="border-2 border-slate-900 p-2 mb-2">
      <div className="flex justify-between items-start mb-2">
        <div className="flex-1 text-center">
          <h1 className="font-heading font-black text-lg text-slate-900">
            {company.company_name}
          </h1>
          <p className="font-body text-xs text-slate-700">{company.company_address}</p>
        </div>
        <div className="text-xs text-slate-700 ml-2">
          Mobile: {company.mobile}
        </div>
      </div>
      
      <div className="flex gap-2 border-t border-slate-900 pt-2">
        <div className="flex-1 border border-slate-900 p-1.5">
          <p className="font-body text-xs font-semibold">TO, {company.client_name}</p>
          <p className="font-body text-xs text-slate-700">{company.client_address}</p>
        </div>
        <div className="border border-slate-900 p-1.5" style={{minWidth: '100px'}}>
          <p className="font-body text-xs font-semibold">No. {invoice.bill_number}</p>
          <p className="font-body text-xs text-slate-700">
            Date: {formatDate(new Date().toISOString())}
          </p>
        </div>
      </div>
    </div>
  );

  // Render table row
  const renderRow = (row, idx) => {
    if (row.type === 'trip') {
      const trip = row.data;
      return (
        <tr key={`trip-${idx}`} style={{height: '18px'}}>
          <td className="border border-slate-900 p-0.5 font-mono text-xs" style={{width: '60px'}}>
            {formatDate(trip.date)}
          </td>
          <td className="border border-slate-900 p-0.5 font-body text-xs" style={{width: '220px', wordWrap: 'break-word'}}>
            {trip.from_location} TO {trip.to_location}
          </td>
          <td className="border border-slate-900 p-0.5 font-mono text-xs" style={{width: '85px'}}>
            {trip.vehicle}
          </td>
          <td className="border border-slate-900 p-0.5 font-mono text-xs" style={{width: '75px', whiteSpace: 'pre-wrap', wordBreak: 'break-word', overflowWrap: 'anywhere'}}>
            {trip.challan_number || ''}
          </td>
          <td className="border border-slate-900 p-0.5 font-mono text-xs text-right" style={{width: '70px'}}>
            {formatAmount(trip.base_rent)}
          </td>
          <td className="border border-slate-900 p-0.5 font-body text-xs" style={{width: '60px'}}>
            {trip.weight}
          </td>
        </tr>
      );
    } else if (row.type === 'extra') {
      const extra = row.data;
      return (
        <tr key={`extra-${idx}`} style={{height: '18px'}}>
          <td className="border border-slate-900 p-0.5" style={{width: '60px'}}></td>
          <td className="border border-slate-900 p-0.5 font-body text-xs italic" style={{width: '220px'}}>
            {extra.description}
          </td>
          <td className="border border-slate-900 p-0.5" style={{width: '85px'}}></td>
          <td className="border border-slate-900 p-0.5" style={{width: '75px'}}></td>
          <td className="border border-slate-900 p-0.5 font-mono text-xs text-right" style={{width: '70px'}}>
            {formatAmount(extra.amount)}
          </td>
          <td className="border border-slate-900 p-0.5" style={{width: '60px'}}></td>
        </tr>
      );
    } else {
      return (
        <tr key={`blank-${idx}`} style={{height: '18px'}}>
          <td className="border border-slate-900 p-0.5" style={{width: '60px'}}>&nbsp;</td>
          <td className="border border-slate-900 p-0.5" style={{width: '220px'}}>&nbsp;</td>
          <td className="border border-slate-900 p-0.5" style={{width: '85px'}}>&nbsp;</td>
          <td className="border border-slate-900 p-0.5" style={{width: '75px'}}>&nbsp;</td>
          <td className="border border-slate-900 p-0.5" style={{width: '70px'}}>&nbsp;</td>
          <td className="border border-slate-900 p-0.5" style={{width: '60px'}}>&nbsp;</td>
        </tr>
      );
    }
  };

  return (
    <div data-testid="invoice-preview-page">
      <style>{`
        @media print {
          body { background: white; margin: 0; }
          .no-print { display: none !important; }
          .invoice-page { 
            page-break-after: always;
            margin: 0;
            box-shadow: none !important;
          }
          @page { 
            size: A4 portrait;
            margin: 0;
          }
        }
        .invoice-table {
          table-layout: fixed;
          width: 100%;
          border-collapse: collapse;
        }
      `}</style>

      <div className="no-print mb-4 flex items-center gap-3">
        <Button variant="outline" onClick={() => navigate('/invoices')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <Button onClick={handlePrint} className="bg-blue-700 hover:bg-blue-800">
          <Printer className="h-4 w-4 mr-2" />
          Print
        </Button>
        <Button onClick={handleDownloadPDF} className="bg-green-700 hover:bg-green-800">
          <Download className="h-4 w-4 mr-2" />
          PDF
        </Button>
        <Button onClick={handleDownloadExcel} variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Excel
        </Button>
        <Button onClick={handleDownloadZIP} variant="outline">
          <FileArchive className="h-4 w-4 mr-2" />
          ZIP
        </Button>
      </div>

      {/* Render all pages */}
      {allPages.map((pageRows, pageIndex) => (
        <div
          key={`page-${pageIndex}`}
          className="invoice-page bg-white shadow-lg mx-auto mb-6 print:mb-0 print:shadow-none"
          style={{
            width: '210mm',
            minHeight: '297mm',
            padding: '12mm',
            boxSizing: 'border-box',
            position: 'relative',
            border: '2px solid #0f172a'
          }}
        >
          <PageHeader pageNum={pageIndex + 1} />
          
          <table className="invoice-table border-2 border-slate-900">
            <thead>
              <tr className="bg-slate-200" style={{height: '22px'}}>
                <th className="border border-slate-900 p-0.5 font-heading font-bold text-xs text-left" style={{width: '60px'}}>Date</th>
                <th className="border border-slate-900 p-0.5 font-heading font-bold text-xs text-left" style={{width: '220px'}}>Description</th>
                <th className="border border-slate-900 p-0.5 font-heading font-bold text-xs text-left" style={{width: '85px'}}>Vehicle No</th>
                <th className="border border-slate-900 p-0.5 font-heading font-bold text-xs text-left" style={{width: '75px'}}>Ch.No</th>
                <th className="border border-slate-900 p-0.5 font-heading font-bold text-xs text-right" style={{width: '70px'}}>Amount</th>
                <th className="border border-slate-900 p-0.5 font-heading font-bold text-xs text-left" style={{width: '60px'}}>Weight</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((row, idx) => renderRow(row, idx))}
              {/* Fill remaining rows */}
              {Array.from({ length: Math.max(0, ROWS_PER_PAGE - pageRows.length) }).map((_, idx) => (
                <tr key={`fill-${idx}`} style={{height: '18px'}}>
                  <td className="border border-slate-900 p-0.5" style={{width: '60px'}}>&nbsp;</td>
                  <td className="border border-slate-900 p-0.5" style={{width: '220px'}}>&nbsp;</td>
                  <td className="border border-slate-900 p-0.5" style={{width: '85px'}}>&nbsp;</td>
                  <td className="border border-slate-900 p-0.5" style={{width: '75px'}}>&nbsp;</td>
                  <td className="border border-slate-900 p-0.5" style={{width: '70px'}}>&nbsp;</td>
                  <td className="border border-slate-900 p-0.5" style={{width: '60px'}}>&nbsp;</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="absolute bottom-3 left-3 text-xs">
            Page {pageIndex + 1} of {totalPages}
          </div>
          <div className="absolute bottom-3 right-3 text-xs text-right">
            <p>For</p>
            <p className="font-semibold">{company.company_name}</p>
          </div>
        </div>
      ))}

      {/* Total page */}
      <div
        className="invoice-page bg-white shadow-lg mx-auto print:shadow-none"
        style={{
          width: '210mm',
          minHeight: '297mm',
          padding: '12mm',
          boxSizing: 'border-box',
          position: 'relative',
          border: '2px solid #0f172a'
        }}
      >
        <PageHeader pageNum={totalPages} />
        
        <table className="invoice-table border-2 border-slate-900">
          <tbody>
            <tr className="bg-slate-200">
              <td colSpan="4" className="border border-slate-900 p-1 font-heading font-bold text-sm text-right">
                TOTAL
              </td>
              <td className="border border-slate-900 p-1 font-mono text-sm font-bold text-right">
                {formatAmount(grandTotal)}
              </td>
              <td className="border border-slate-900 p-1"></td>
            </tr>
          </tbody>
        </table>

        <div className="absolute bottom-3 left-3 text-xs">
          Page {totalPages} of {totalPages}
        </div>
        <div className="absolute bottom-3 right-3 text-xs text-right">
          <p>For</p>
          <p className="font-semibold">{company.company_name}</p>
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;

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

  const handleDownloadPDF = async () => {
    try {
      const response = await axios.get(`${API_URL}/invoices/${billNumber}/pdf`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice_${billNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('PDF downloaded successfully');
    } catch (error) {
      toast.error('Failed to download PDF');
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

  // Natural pagination based on A4 height, not fixed row count
  const regularTrips = invoice.regular_trips || [];
  const dispatchTrips = invoice.dispatch_trips || [];

  // Flatten trips with extra charges and blank row after each trip block
  const flattenTripsWithExtras = (trips) => {
    const flattened = [];
    trips.forEach(trip => {
      flattened.push({ type: 'trip', data: trip });
      if (trip.extra_charges && trip.extra_charges.length > 0) {
        trip.extra_charges.forEach(extra => {
          flattened.push({ type: 'extra', data: extra, parentTrip: trip });
        });
      }
      // Add blank row after each trip block
      flattened.push({ type: 'blank' });
    });
    return flattened;
  };

  const regularFlattened = flattenTripsWithExtras(regularTrips);
  const dispatchFlattened = flattenTripsWithExtras(dispatchTrips);

  const allTrips = regularTrips.concat(dispatchTrips);
  const grandTotal = allTrips.reduce((sum, trip) => sum + trip.final_rent, 0);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  };

  const formatAmount = (amount) => Math.round(amount).toString();

  // Render header component
  const renderHeader = (pageNum, totalPages) => (
    <div className="relative border-2 border-slate-900 p-3 mb-3">
      <div className="absolute top-2 right-2 text-xs text-slate-700">
        Mobile: {company.mobile}
      </div>
      <div className="text-center mb-3">
        <h1 className="font-heading font-black text-xl text-slate-900">
          {company.company_name}
        </h1>
        <p className="font-body text-xs text-slate-700">{company.company_address}</p>
      </div>

      <div className="flex justify-between items-start border-t border-slate-900 pt-2">
        <div className="flex-1 border border-slate-900 p-2 mr-2">
          <p className="font-body text-xs mb-1">
            <span className="font-semibold">TO, {company.client_name}</span>
          </p>
          <p className="font-body text-xs text-slate-700">{company.client_address}</p>
        </div>
        <div className="border border-slate-900 p-2" style={{minWidth: '100px'}}>
          <p className="font-body text-xs mb-1">
            <span className="font-semibold">No. {invoice.bill_number}</span>
          </p>
          <p className="font-body text-xs text-slate-700">
            Date: {formatDate(new Date().toISOString())}
          </p>
        </div>
      </div>
    </div>
  );

  // Render table header
  const renderTableHeader = () => (
    <thead>
      <tr className="bg-slate-200">
        <th className="border border-slate-900 p-1 font-heading font-bold text-xs text-left">
          Date
        </th>
        <th className="border border-slate-900 p-1 font-heading font-bold text-xs text-left">
          Description
        </th>
        <th className="border border-slate-900 p-1 font-heading font-bold text-xs text-left">
          Vehicle No
        </th>
        <th className="border border-slate-900 p-1 font-heading font-bold text-xs text-left" style={{width: '90px'}}>
          Ch. No
        </th>
        <th className="border border-slate-900 p-1 font-heading font-bold text-xs text-right">
          Amount
        </th>
        <th className="border border-slate-900 p-1 font-heading font-bold text-xs text-left">
          Weight
        </th>
      </tr>
    </thead>
  );

  // Render row
  const renderRow = (row, idx) => {
    if (row.type === 'trip') {
      const trip = row.data;
      return (
        <tr key={`trip-${idx}`}>
          <td className="border border-slate-900 p-1 font-mono text-xs text-slate-700" style={{height: '20px'}}>
            {formatDate(trip.date)}
          </td>
          <td className="border border-slate-900 p-1 font-body text-xs text-slate-700">
            {trip.from_location} TO {trip.to_location}
          </td>
          <td className="border border-slate-900 p-1 font-mono text-xs text-slate-700">
            {trip.vehicle}
          </td>
          <td className="border border-slate-900 p-1 font-mono text-xs text-slate-700" style={{width: '90px', whiteSpace: 'pre-wrap', wordBreak: 'break-word'}}>
            {trip.challan_number || ''}
          </td>
          <td className="border border-slate-900 p-1 font-mono text-xs text-slate-700 text-right">
            {formatAmount(trip.base_rent)}
          </td>
          <td className="border border-slate-900 p-1 font-body text-xs text-slate-700">
            {trip.weight}
          </td>
        </tr>
      );
    } else if (row.type === 'extra') {
      const extra = row.data;
      return (
        <tr key={`extra-${idx}`}>
          <td className="border border-slate-900 p-1" style={{height: '20px'}}></td>
          <td className="border border-slate-900 p-1 font-body text-xs text-slate-700 italic">
            {extra.description}
          </td>
          <td className="border border-slate-900 p-1"></td>
          <td className="border border-slate-900 p-1"></td>
          <td className="border border-slate-900 p-1 font-mono text-xs text-slate-700 text-right">
            {formatAmount(extra.amount)}
          </td>
          <td className="border border-slate-900 p-1"></td>
        </tr>
      );
    } else {
      // Blank row
      return (
        <tr key={`blank-${idx}`}>
          <td className="border border-slate-900 p-1" style={{height: '20px'}}>&nbsp;</td>
          <td className="border border-slate-900 p-1">&nbsp;</td>
          <td className="border border-slate-900 p-1">&nbsp;</td>
          <td className="border border-slate-900 p-1">&nbsp;</td>
          <td className="border border-slate-900 p-1">&nbsp;</td>
          <td className="border border-slate-900 p-1">&nbsp;</td>
        </tr>
      );
    }
  };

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
          onClick={handleDownloadPDF}
          data-testid="download-pdf-button"
          className="bg-green-700 hover:bg-green-800 font-body font-medium"
        >
          <Download className="h-4 w-4 mr-2" />
          Download PDF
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
        {invoice?.s3_url && (
          <a
            href={invoice.s3_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:underline font-body"
          >
            View on S3
          </a>
        )}
      </div>

      {/* Regular Trips - Natural Pagination */}
      <div
        className="invoice-page bg-white shadow-lg mx-auto print:shadow-none"
        style={{
          width: '210mm',
          minHeight: '297mm',
          padding: '12mm',
          boxSizing: 'border-box',
          position: 'relative',
          pageBreakAfter: regularFlattened.length > 0 ? 'always' : 'auto'
        }}
      >
        {renderHeader(1, '?')}
        
        <table className="w-full border-collapse border-2 border-slate-900 mb-3">
          {renderTableHeader()}
          <tbody>
            {regularFlattened.map((row, idx) => renderRow(row, idx))}
            {/* Fill remaining space with blank rows */}
            {Array.from({ length: Math.max(0, 25 - regularFlattened.length) }).map((_, idx) => (
              <tr key={`fill-${idx}`}>
                <td className="border border-slate-900 p-1" style={{height: '20px'}}>&nbsp;</td>
                <td className="border border-slate-900 p-1">&nbsp;</td>
                <td className="border border-slate-900 p-1">&nbsp;</td>
                <td className="border border-slate-900 p-1">&nbsp;</td>
                <td className="border border-slate-900 p-1">&nbsp;</td>
                <td className="border border-slate-900 p-1">&nbsp;</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="absolute bottom-4 left-4 text-xs font-body text-slate-600">
          Page 1
        </div>
        <div className="absolute bottom-4 right-4 text-xs font-body text-slate-600 text-right">
          <p>For</p>
          <p className="font-semibold">{company.company_name}</p>
        </div>
      </div>

      {/* Dispatch Trips - Always New Page */}
      {dispatchFlattened.length > 0 && (
        <div
          className="invoice-page bg-white shadow-lg mx-auto print:shadow-none"
          style={{
            width: '210mm',
            minHeight: '297mm',
            padding: '12mm',
            boxSizing: 'border-box',
            position: 'relative',
            pageBreakAfter: 'always'
          }}
        >
          {renderHeader(2, '?')}
          
          <table className="w-full border-collapse border-2 border-slate-900 mb-3">
            {renderTableHeader()}
            <tbody>
              {dispatchFlattened.map((row, idx) => renderRow(row, idx))}
              {/* Fill remaining space */}
              {Array.from({ length: Math.max(0, 25 - dispatchFlattened.length) }).map((_, idx) => (
                <tr key={`fill-dispatch-${idx}`}>
                  <td className="border border-slate-900 p-1" style={{height: '20px'}}>&nbsp;</td>
                  <td className="border border-slate-900 p-1">&nbsp;</td>
                  <td className="border border-slate-900 p-1">&nbsp;</td>
                  <td className="border border-slate-900 p-1">&nbsp;</td>
                  <td className="border border-slate-900 p-1">&nbsp;</td>
                  <td className="border border-slate-900 p-1">&nbsp;</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="absolute bottom-4 left-4 text-xs font-body text-slate-600">
            Page 2
          </div>
          <div className="absolute bottom-4 right-4 text-xs font-body text-slate-600 text-right">
            <p>For</p>
            <p className="font-semibold">{company.company_name}</p>
          </div>
        </div>
      )}

      {/* Total Row - Last Page */}
      <div
        className="invoice-page bg-white shadow-lg mx-auto print:shadow-none"
        style={{
          width: '210mm',
          minHeight: '297mm',
          padding: '12mm',
          boxSizing: 'border-box',
          position: 'relative'
        }}
      >
        <table className="w-full border-collapse border-2 border-slate-900">
          <tbody>
            <tr className="bg-slate-200">
              <td colSpan="4" className="border border-slate-900 p-2 font-heading font-bold text-sm text-right">
                TOTAL
              </td>
              <td className="border border-slate-900 p-2 font-mono text-sm font-bold text-right">
                {formatAmount(grandTotal)}
              </td>
              <td className="border border-slate-900 p-2"></td>
            </tr>
          </tbody>
        </table>

        <div className="absolute bottom-4 left-4 text-xs font-body text-slate-600">
          Final Page
        </div>
        <div className="absolute bottom-4 right-4 text-xs font-body text-slate-600 text-right">
          <p>For</p>
          <p className="font-semibold">{company.company_name}</p>
        </div>
      </div>
    </div>
  );
};

export default InvoicePreview;
