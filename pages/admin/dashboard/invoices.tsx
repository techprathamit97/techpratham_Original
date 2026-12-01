import React, { useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { UserContext } from '@/context/userContext';
import SignOut from '@/src/account/common/SignOut';
import AdminLoader from '@/src/account/common/AdminLoader';
import AdminSidebar from '@/src/account/common/AdminSidebar';
import AdminTopBar from '@/src/account/common/AdminTopBar';
import { Badge } from '@/components/ui/badge';
import { 
  Eye, 
  Check, 
  X, 
  Download,
  Plus,
  Pencil,
  Trash2,
  Shield,
  Upload,
  UserPlus,
  RefreshCw,
  Copy,
  CheckCircle
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from 'sonner';
import Head from 'next/head';

interface Invoice {
  _id: string;
  invoiceNumber: string;
  receiptNo: string;
  customerDetails: {
    name: string;
    email: string;
    phone: string;
    location: string;
    studentId: string;
  };
  courseDetails: {
    title: string;
    category: string;
  };
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  paymentMode: string;
  status: 'paid' | 'partial' | 'due' | 'overdue';
  isApproved: boolean;
  certificateApproved: boolean;
  invoiceDate: string;
  dueDate?: string;
  paidDate?: string;
  feeType?: string;
  remark?: string;
  salesPerson?: string;
  installmentDates?: Array<{
    installmentNumber: number;
    dueDate: string;
    amount: number;
    paidDate?: string;
    paidAmount?: number;
    status?: 'paid' | 'pending' | 'partial';
  }>;
  installmentPayments?: Array<{
    installmentNumber: number;
    paidDate: string;
    amount: number;
    paymentMode: string;
  }>;
  isManual?: boolean;
  paymentScreenshot?: string;
  paymentScreenshots?: Array<{
    url: string;
    uploadDate: string;
    paymentNumber: number;
  }>;
}

const InvoicesDashboard = () => {
  const { authenticated, loading, isAdmin, checkAccountantAccess, setCurrentTab } = useContext(UserContext);

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [salesPersonFilter, setSalesPersonFilter] = useState('all');
  const [courseSearch, setCourseSearch] = useState('');
  const [showAllInvoices, setShowAllInvoices] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<{invoice: Invoice, payment: any, paymentNumber: number} | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isPaymentReceiptDialogOpen, setIsPaymentReceiptDialogOpen] = useState(false);
  const [isUpdateDialogOpen, setIsUpdateDialogOpen] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMode, setPaymentMode] = useState('online');
  const [paidDate, setPaidDate] = useState('');
  const [nextDueDate, setNextDueDate] = useState('');
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [invoiceToDelete, setInvoiceToDelete] = useState<Invoice | null>(null);
  const [isScreenshotDialogOpen, setIsScreenshotDialogOpen] = useState(false);
  const [isRemarkDialogOpen, setIsRemarkDialogOpen] = useState(false);
  const [remarkText, setRemarkText] = useState('');
  const [selectedInvoiceForRemark, setSelectedInvoiceForRemark] = useState<Invoice | null>(null);
  
  // LMS Account creation states
  const [isLMSAccountDialogOpen, setIsLMSAccountDialogOpen] = useState(false);
  const [selectedInvoiceForLMS, setSelectedInvoiceForLMS] = useState<Invoice | null>(null);
  const [lmsLoginId, setLmsLoginId] = useState('');
  const [lmsPassword, setLmsPassword] = useState('');
  const [showLmsPassword, setShowLmsPassword] = useState(false);
  const [lmsAccountCreated, setLmsAccountCreated] = useState(false);
  const [lmsAccountExists, setLmsAccountExists] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState<{loginId: string, password: string} | null>(null);
  
  // Payment screenshot upload states
  const [paymentScreenshot, setPaymentScreenshot] = useState<File | null>(null);
  const [paymentScreenshotPreview, setPaymentScreenshotPreview] = useState<string | null>(null);

  const fetchInvoices = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') {
        params.append('status', statusFilter);
      }
      // Request all invoices by setting a high limit
      params.append('limit', '1000');
      
      const res = await fetch(`/api/invoice/fetch?${params.toString()}`);
      const data = await res.json();
      
      if (data.success) {
        // Sort invoices by most recent first (invoice date)
        const sortedInvoices = data.invoices.sort((a: Invoice, b: Invoice) => {
          return new Date(b.invoiceDate).getTime() - new Date(a.invoiceDate).getTime();
        });
        
        setInvoices(sortedInvoices);
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('Failed to fetch invoices:', error);
      toast.error('Failed to fetch invoices');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteInvoice = async () => {
    if (!invoiceToDelete) return;
    
    try {
      const res = await fetch(`/api/invoice/manage?id=${invoiceToDelete._id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });

      const data = await res.json();
      if (data.success) {
        toast.success('Invoice deleted successfully');
        setIsDeleteDialogOpen(false);
        setInvoiceToDelete(null);
        fetchInvoices();
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('Error deleting invoice:', error);
      toast.error('Failed to delete invoice');
    }
  };

  const handleEditInvoice = (invoice: Invoice) => {
    try {
      // Navigate to edit page based on invoice type
      if (invoice.isManual) {
        // For manual invoices, navigate to manual invoice edit page
        window.location.href = `/admin/dashboard/create-manual-invoice?edit=${invoice._id}`;
      } else {
        // For regular invoices, navigate to regular invoice edit page
        window.location.href = `/admin/dashboard/create-invoice?edit=${invoice._id}`;
      }
    } catch (error) {
      console.error('Error navigating to edit page:', error);
      toast.error('Failed to open edit page');
    }
  };

  useEffect(() => {
    if (authenticated) {
      fetchInvoices();
      setCurrentTab("invoices");
    }
  }, [authenticated, statusFilter, salesPersonFilter]);

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      paid: { color: 'bg-green-500/10 text-green-500 border-green-500/20', label: '🟢 Paid' },
      partial: { color: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20', label: '🟡 Partial' },
      due: { color: 'bg-red-500/10 text-red-500 border-red-500/20', label: '🔴 Due' },
      overdue: { color: 'bg-red-600/10 text-red-600 border-red-600/20', label: '🔴 Overdue' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig];
    return (
      <Badge className={config.color}>
        {config.label}
      </Badge>
    );
  };

  // Get unique sales persons from invoices
  const getUniqueSalesPersons = () => {
    const salesPersons = invoices
      .map(invoice => invoice.salesPerson)
      .filter((person): person is string => person != null && person.trim() !== '')
      .filter((person, index, arr) => arr.indexOf(person) === index)
      .sort();
    return salesPersons;
  };

  // Normalize the course search term once (case-insensitive, trimmed)
  const normalizedCourseSearch = courseSearch.trim().toLowerCase();

  // Filter invoices based on status, sales person and course search
  const filteredInvoices = invoices.filter(invoice => {
    const statusMatch = statusFilter === 'all' || invoice.status === statusFilter;
    const salesPersonMatch = salesPersonFilter === 'all' ||
      (salesPersonFilter === 'none' && (!invoice.salesPerson || invoice.salesPerson.trim() === '')) ||
      invoice.salesPerson === salesPersonFilter;

    // Course search: case-insensitive substring match on the course title.
    // e.g. searching "servicenow" matches "ServiceNow ITAM (Recording only)".
    const courseMatch = normalizedCourseSearch === '' ||
      (invoice.courseDetails?.title || '').toLowerCase().includes(normalizedCourseSearch);

    return statusMatch && salesPersonMatch && courseMatch;
  });

  const handleApproveInvoice = async (invoiceId: string, action: 'approve' | 'unapprove') => {
    try {
      const res = await fetch('/api/invoice/manage', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invoiceId, action })
      });

      const data = await res.json();
      if (data.success) {
        toast.success(data.message);
        fetchInvoices();
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('Error updating invoice:', error);
      toast.error('Failed to update invoice');
    }
  };

  const handleApproveCertificate = async (invoiceId: string) => {
    try {
      const certificateData = {
        enrolledDate: new Date(),
        completionDate: new Date(),
        certificateId: `CERT-${Date.now()}`
      };

      const res = await fetch('/api/invoice/manage', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          invoiceId, 
          action: 'approve_certificate',
          certificateData 
        })
      });

      const data = await res.json();
      if (data.success) {
        toast.success('Certificate approved successfully');
        fetchInvoices();
      } else {
        throw new Error(data.error);
      }
    } catch (error) {
      console.error('Error approving certificate:', error);
      toast.error('Failed to approve certificate');
    }
  };

  const validatePaymentForm = () => {
    const errors: {[key: string]: string} = {};
    
    // Validate payment amount
    if (!paymentAmount || paymentAmount.trim() === '') {
      errors.paymentAmount = 'Payment amount is required';
    } else {
      const amount = parseFloat(paymentAmount);
      if (isNaN(amount) || amount <= 0) {
        errors.paymentAmount = 'Payment amount must be greater than 0';
      } else if (amount > selectedInvoice!.pendingAmount) {
        errors.paymentAmount = `Payment amount cannot exceed pending amount of ${formatCurrency(selectedInvoice!.pendingAmount)}`;
      }
    }
    
    // Validate payment mode
    if (!paymentMode || paymentMode.trim() === '') {
      errors.paymentMode = 'Payment mode is required';
    }
    
    // Validate payment date - make it required
    if (!paidDate || paidDate.trim() === '') {
      errors.paidDate = 'Payment date is required';
    } else {
      const paymentDate = new Date(paidDate);
      const today = new Date();
      today.setHours(23, 59, 59, 999); // Set to end of today
      
      if (paymentDate > today) {
        errors.paidDate = 'Payment date cannot be in the future';
      }
    }
    
    // Validate payment screenshot - make it required
    if (!paymentScreenshot && !paymentScreenshotPreview) {
      errors.paymentScreenshot = 'Payment screenshot is required';
    }
    
    // Validate next due date if there will be remaining balance
    if (selectedInvoice && paymentAmount) {
      const remainingBalance = Math.round((selectedInvoice.pendingAmount - (parseFloat(paymentAmount) || 0)) * 100) / 100;
      if (remainingBalance > 0 && (!nextDueDate || nextDueDate.trim() === '')) {
        errors.nextDueDate = 'Next payment due date is required when there is remaining balance';
      }
    }
    
    return errors;
  };

  // Payment screenshot handling functions
  const handlePaymentScreenshotUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      
      setPaymentScreenshot(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPaymentScreenshotPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePaymentScreenshot = () => {
    setPaymentScreenshot(null);
    setPaymentScreenshotPreview(null);
  };

  const uploadPaymentScreenshot = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('screenshot', file);
    
    const res = await fetch('/api/upload-payment-screenshot', {
      method: 'POST',
      body: formData
    });
    
    if (!res.ok) {
      throw new Error('Failed to upload payment screenshot');
    }
    
    const data = await res.json();
    return data.url;
  };

  const handleUpdateRemark = async () => {
    if (!selectedInvoiceForRemark) {
      toast.error('No invoice selected');
      return;
    }

    try {
      const res = await fetch('/api/invoice/manage', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          invoiceId: selectedInvoiceForRemark._id, 
          action: 'update_remark',
          remark: remarkText.trim()
        })
      });

      const data = await res.json();
      
      if (data.success) {
        toast.success('Remark updated successfully');
        setIsRemarkDialogOpen(false);
        setRemarkText('');
        setSelectedInvoiceForRemark(null);
        fetchInvoices();
      } else {
        toast.error(data.error || 'Failed to update remark');
      }
    } catch (error) {
      console.error('Error updating remark:', error);
      toast.error('Network error. Please try again.');
    }
  };

  const generateLmsPassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$%';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  };

  const handleOpenLMSAccountDialog = async (invoice: Invoice) => {
    setSelectedInvoiceForLMS(invoice);
    setLmsAccountCreated(false);
    setLmsAccountExists(false);
    setCreatedCredentials(null);
    
    // Check if student account already exists
    try {
      const res = await fetch(`/api/lms/check-student-account?studentId=${invoice.customerDetails.studentId}&email=${invoice.customerDetails.email}`);
      const data = await res.json();
      
      if (data.success && data.exists) {
        // Account already exists, show existing credentials
        setLmsLoginId(data.student.studentId);
        setLmsPassword(''); // Don't show password for security
        setLmsAccountExists(true);
        setLmsAccountCreated(true);
        setCreatedCredentials({
          loginId: data.student.studentId,
          password: '••••••••••••' // Masked password
        });
        toast.info('LMS account already exists for this student');
      } else {
        // No account exists, prepare for new account creation
        setLmsLoginId(invoice.customerDetails.studentId || '');
        setLmsPassword(generateLmsPassword());
        setLmsAccountExists(false);
      }
    } catch (error) {
      console.error('Error checking student account:', error);
      // Fallback to new account creation
      setLmsLoginId(invoice.customerDetails.studentId || '');
      setLmsPassword(generateLmsPassword());
      setLmsAccountExists(false);
      toast.error('Could not check existing account. Creating new account.');
    }
    
    setIsLMSAccountDialogOpen(true);
  };

  const handleCreateLMSAccount = async () => {
    if (!selectedInvoiceForLMS) {
      toast.error('No invoice selected');
      return;
    }

    if (!lmsLoginId || lmsLoginId.length < 3) {
      toast.error('Login ID must be at least 3 characters');
      return;
    }

    if (!lmsPassword || lmsPassword.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    try {
      const res = await fetch('/api/lms/create-student-account', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: lmsLoginId,
          email: selectedInvoiceForLMS.customerDetails.email,
          password: lmsPassword,
          name: selectedInvoiceForLMS.customerDetails.name,
          phone: selectedInvoiceForLMS.customerDetails.phone,
          location: selectedInvoiceForLMS.customerDetails.location
        })
      });

      const data = await res.json();

      if (res.ok) {
        toast.success('LMS account created successfully!');
        setLmsAccountCreated(true);
        setCreatedCredentials({
          loginId: lmsLoginId,
          password: lmsPassword
        });
      } else {
        toast.error(data.error || 'Failed to create LMS account');
      }
    } catch (error) {
      console.error('Error creating LMS account:', error);
      toast.error('Network error. Please try again.');
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  };

  const handleUpdatePayment = async () => {
    if (!selectedInvoice) {
      toast.error('No invoice selected');
      return;
    }

    // Validate form
    const errors = validatePaymentForm();
    setValidationErrors(errors);
    
    if (Object.keys(errors).length > 0) {
      toast.error('Please fix the validation errors');
      return;
    }

    const paymentAmountNum = parseFloat(paymentAmount);
    
    // Round to 2 decimal places to avoid floating point issues
    const roundedPaymentAmount = Math.round(paymentAmountNum * 100) / 100;
    const roundedPendingAmount = Math.round(selectedInvoice.pendingAmount * 100) / 100;

    // Calculate new total paid amount (existing + new payment)
    const newTotalPaidAmount = Math.round((selectedInvoice.paidAmount + roundedPaymentAmount) * 100) / 100;
    const newPendingAmount = Math.round((selectedInvoice.totalAmount - newTotalPaidAmount) * 100) / 100;

    // Determine which installment number this is (based on number of payments already made)
    const installmentNumber = (selectedInvoice.installmentPayments?.length || 0) + 1;

    // Use the user-provided next due date if there's remaining balance
    let calculatedNextDueDate = null;
    if (newPendingAmount > 0) {
      // Use the next due date from the form if provided
      calculatedNextDueDate = nextDueDate || null;
    }

    try {
      let paymentScreenshotUrl = null;
      
      // Upload payment screenshot if provided
      if (paymentScreenshot) {
       
        paymentScreenshotUrl = await uploadPaymentScreenshot(paymentScreenshot);
      
      }

      const res = await fetch('/api/invoice/manage', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          invoiceId: selectedInvoice._id, 
          action: 'update_payment',
          amount: newTotalPaidAmount, // Send the new total paid amount
          paymentMode,
          paidDate: paidDate || null,
          installmentNumber, // Track which installment this payment covers
          installmentPaymentAmount: roundedPaymentAmount, // The actual payment amount for this installment
          nextDueDate: calculatedNextDueDate, // Update the due date based on payment
          paymentScreenshotUrl // Add the screenshot URL
        })
      });

      const data = await res.json();
      
      if (data.success) {
        toast.success(`Payment of ${formatCurrency(roundedPaymentAmount)} added successfully`);
        setIsUpdateDialogOpen(false);
        setPaymentAmount('');
        setPaymentMode('online');
        setPaidDate('');
        setNextDueDate('');
        setValidationErrors({});
        setSelectedInvoice(null);
        // Clear screenshot states
        setPaymentScreenshot(null);
        setPaymentScreenshotPreview(null);
        fetchInvoices();
      } else {
        toast.error(data.error || 'Failed to update payment');
      }
    } catch (error) {
      console.error('Error updating payment:', error);
      toast.error('Network error. Please try again.');
    }
  };

  const formatCurrency = (amount: number) => {
    // Round to 2 decimal places to avoid floating point precision issues
    const roundedAmount = Math.round(amount * 100) / 100;
    return `₹${roundedAmount.toLocaleString('en-IN', { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    })}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-IN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  return (
    <React.Fragment>
      <Head>
        <title>Invoices | Admin Dashboard</title>
      </Head>

      {loading ? (
        <AdminLoader />
      ) : (!authenticated || !isAdmin) ? (
        <SignOut />
      ) : (
        <div className='w-full h-full md:h-screen min-h-screen flex flex-row items-start justify-start'>
          <AdminSidebar />
          <div className='bg-[#000] flex flex-col w-full h-full overflow-hidden'>
            <AdminTopBar />

            <div className="bg-black p-6 overflow-y-auto h-full flex-1">
              <div className='w-full h-auto flex flex-row items-start justify-between mb-8'>
                <h2 className="text-2xl font-bold text-white">Invoice Management</h2>
                
                <div className="flex gap-4 items-center flex-wrap">
                  <Input
                    type="text"
                    value={courseSearch}
                    onChange={(e) => setCourseSearch(e.target.value)}
                    placeholder="Search by course (e.g. ServiceNow)"
                    className="w-64 bg-zinc-900 border-zinc-700 text-white placeholder:text-zinc-500"
                  />

                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-40 bg-zinc-900 border-zinc-700 text-white">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-900 border-zinc-700">
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="partial">Partial</SelectItem>
                      <SelectItem value="due">Due</SelectItem>
                      <SelectItem value="overdue">Overdue</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select value={salesPersonFilter} onValueChange={setSalesPersonFilter}>
                    <SelectTrigger className="w-48 bg-zinc-900 border-zinc-700 text-white">
                      <SelectValue placeholder="Filter by sales person" />
                    </SelectTrigger>
                    <SelectContent className="bg-red-800 border-zinc-700">
                      <SelectItem value="all">All Sales Persons</SelectItem>
                      <SelectItem value="none">No Sales Person</SelectItem>
                      {getUniqueSalesPersons().map((person) => (
                        <SelectItem key={person} value={person}>
                          {person}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {(statusFilter !== 'all' || salesPersonFilter !== 'all' || courseSearch.trim() !== '') && (
                    <Button
                      onClick={() => {
                        setStatusFilter('all');
                        setSalesPersonFilter('all');
                        setCourseSearch('');
                      }}
                      variant="outline"
                      className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 text-sm"
                    >
                      Clear Filters
                    </Button>
                  )}

                  {isAdmin && (
                    <>
                      <Link href="/admin/dashboard/create-manual-invoice">
                        <Button variant="manual" className="flex gap-2 border-zinc-700 text-zinc-300 hover:bg-zinc-800">
                          <Plus className='w-5 h-5' />
                          Manual Invoice
                        </Button>
                      </Link> 

                      {/* <Link href="/admin/dashboard/create-simple-invoice">
                        <Button  className="flex gap-2">
                          <Plus className='w-5 h-5' />
                          Simple Invoice
                        </Button>
                      </Link> */}
                    </>
                  )}
                </div>
              </div>

              {isLoading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
                </div>
              ) : (
                <>
                  <div className="bg-zinc-900 rounded-lg overflow-hidden w-full">
                    <div className="overflow-x-auto w-full scrollbar-thin scrollbar-thumb-zinc-600 scrollbar-track-zinc-800">
                      <div className="min-w-[1550px]">
                        <table className="w-full">
                          <thead className="bg-zinc-800">
                            <tr>
                              <th className="text-left p-3 text-white font-medium text-sm w-32">Invoice #</th>
                              <th className="text-left p-3 text-white font-medium text-sm w-48">Customer</th>
                              <th className="text-left p-3 text-white font-medium text-sm w-32">Phone</th>
                              <th className="text-left p-3 text-white font-medium text-sm w-40">Course</th>
                              <th className="text-left p-3 text-white font-medium text-sm w-32">Fee Type</th>
                              <th className="text-left p-3 text-white font-medium text-sm w-28">Total</th>
                              <th className="text-left p-3 text-white font-medium text-sm w-28">Paid</th>
                              <th className="text-left p-3 text-white font-medium text-sm w-28">Pending</th>
                              <th className="text-left p-3 text-white font-medium text-sm w-24">Status</th>
                              <th className="text-left p-3 text-white font-medium text-sm w-48">Payment History</th>
                              <th className="text-left p-3 text-white font-medium text-sm w-40">Payment Info</th>
                              <th className="text-left p-3 text-white font-medium text-sm w-32">Due Date</th>
                              <th className="text-left p-3 text-white font-medium text-sm w-24">Screenshot</th>
                              <th className="text-left p-3 text-white font-medium text-sm w-32">Sales Person</th>
                              <th className="text-left p-3 text-white font-medium text-sm w-48">Remark</th>
                              <th className="text-left p-3 text-white font-medium text-sm w-48">Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                        {(showAllInvoices ? filteredInvoices : filteredInvoices.slice(0, 30)).map((invoice) => (
                          <tr key={invoice._id} className="border-b border-zinc-800 hover:bg-zinc-800/50">
                            <td className="p-3 text-white font-mono text-xs">
                              {invoice.invoiceNumber}
                            </td>
                            <td className="p-3">
                              <div className="text-white font-medium text-sm">{invoice.customerDetails.name}</div>
                              <div className="text-zinc-400 text-xs">{invoice.customerDetails.email}</div>
                              <div className="text-zinc-500 text-xs">
                                ID: {invoice.customerDetails.studentId}
                              </div>
                              <div className="text-zinc-500 text-xs">
                                {invoice.customerDetails.location || ' '}
                              </div>
                             
                            </td>
                            <td className="p-3">
                              <div className="text-white text-sm">{invoice.customerDetails.phone || 'N/A'}</div>
                            </td>
                            <td className="p-3">
                              <div className="text-white text-sm">{invoice.courseDetails.title}</div>
                            </td>
                            <td className="p-3">
                              <div className="text-white font-medium text-sm">{invoice.feeType || 'Full Payment'}</div>
                              {invoice.installmentDates && invoice.installmentDates.length > 0 && (
                                <div className="text-zinc-400 text-xs">
                                  {invoice.installmentDates.length} Installments
                                </div>
                              )}
                            </td>
                            <td className="p-3">
                              <div className="text-white font-bold text-sm">{formatCurrency(invoice.totalAmount)}</div>
                            </td>
                            <td className="p-3">
                              <div className="text-green-400 font-bold text-sm">{formatCurrency(invoice.paidAmount)}</div>
                            </td>
                            <td className="p-3">
                              <div className="text-red-400 font-bold text-sm">{formatCurrency(invoice.pendingAmount)}</div>
                            </td>
                            <td className="p-3">
                              {getStatusBadge(invoice.status)}
                              <div className="mt-1 flex gap-1">
                                {invoice.isApproved && (
                                  <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 text-xs">
                                    ✓
                                  </Badge>
                                )}
                                {invoice.certificateApproved && (
                                  <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20 text-xs">
                                    Cert
                                  </Badge>
                                )}
                              </div>
                            </td>
                            
                            {/* Payment History Column */}
                            <td className="p-3">
                              <div className="text-xs space-y-1">
                                {invoice.feeType === 'Installments' && invoice.installmentPayments && invoice.installmentPayments.length > 0 ? (
                                  <>
                                    {invoice.installmentPayments.map((payment, index) => (
                                      <button
                                        key={index}
                                        onClick={() => {
                                          setSelectedPayment({
                                            invoice: invoice,
                                            payment: payment,
                                            paymentNumber: index + 1
                                          });
                                          setIsPaymentReceiptDialogOpen(true);
                                        }}
                                        className="text-zinc-300 bg-zinc-800 hover:bg-zinc-700 px-2 py-1 rounded mb-1 w-full text-left transition-colors cursor-pointer"
                                      >
                                        <div className="font-medium text-green-400">
                                          {index + 1}{index === 0 ? 'st' : index === 1 ? 'nd' : index === 2 ? 'rd' : 'th'} Installment
                                        </div>
                                        <div>{formatCurrency(payment.amount)}</div>
                                        <div className="text-zinc-500">{formatDate(payment.paidDate)}</div>
                                      </button>
                                    ))}
                                  </>
                                ) : invoice.feeType === 'Full Payment' ? (
                                  <button
                                    onClick={() => {
                                      setSelectedInvoice(invoice);
                                      setIsViewDialogOpen(true);
                                    }}
                                    className="text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 px-2 py-1 rounded transition-colors cursor-pointer"
                                  >
                                    View Invoice
                                  </button>
                                ) : (
                                  <div className="text-zinc-600">No payments yet</div>
                                )}
                              </div>
                            </td>
                            
                            <td className="p-3">
                              <div className="text-zinc-400 text-xs">
                                <div>Mode: {invoice.paymentMode?.replace('_', ' ').toUpperCase() || 'N/A'}</div>
                                <div>Date: {formatDate(invoice.invoiceDate)}</div>
                                {invoice.paidDate && invoice.feeType === 'Full Payment' && (
                                  <div className="text-green-400 text-xs">
                                    Paid: {formatDateTime(invoice.paidDate)}
                                  </div>
                                )}
                              </div>
                            </td>
                            
                            {/* Due Date Column */}
                            <td className="p-3">
                              <div className="text-xs">
                                {invoice.dueDate ? (
                                  <div>
                                    <div className="text-yellow-400 font-medium">
                                      {formatDate(invoice.dueDate)}
                                    </div>
                                    <div className="text-zinc-500">
                                      {invoice.feeType === 'Full Payment' ? 'Full Payment' : 'Next Due'}
                                    </div>
                                  </div>
                                ) : (
                                  <div className="text-zinc-600">N/A</div>
                                )}
                              </div>
                            </td>
                            
                            {/* Payment Screenshot Column */}
                            <td className="p-3">
                              <div className="text-xs">
                                {(() => {
                                  const screenshots = [];
                                  
                                  // Add original screenshot if exists
                                  if (invoice.paymentScreenshot && invoice.paymentScreenshot.trim() !== '') {
                                    screenshots.push({
                                      url: invoice.paymentScreenshot,
                                      name: 'Original'
                                    });
                                  }
                                  
                                  // Add payment screenshots if exist
                                  if (invoice.paymentScreenshots && invoice.paymentScreenshots.length > 0) {
                                    invoice.paymentScreenshots.forEach((screenshot, index) => {
                                      screenshots.push({
                                        url: screenshot.url,
                                        name: `pay-${screenshot.paymentNumber || index + 1}`
                                      });
                                    });
                                  }
                                  
                                  if (screenshots.length > 0) {
                                    return (
                                      <div className="flex flex-wrap gap-1">
                                        {screenshots.map((screenshot, index) => (
                                          <Button
                                            key={index}
                                            size="sm"
                                            variant="outline"
                                            className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 text-xs px-1 py-1"
                                            onClick={() => {
                                              setSelectedInvoice({
                                                ...invoice,
                                                paymentScreenshot: screenshot.url
                                              });
                                              setIsScreenshotDialogOpen(true);
                                            }}
                                            title={`View ${screenshot.name} Screenshot`}
                                          >
                                            📷 {screenshot.name}
                                          </Button>
                                        ))}
                                      </div>
                                    );
                                  } else {
                                    return <div className="text-zinc-600">No Image</div>;
                                  }
                                })()}
                              </div>
                            </td>
                            
                            {/* Sales Person Column */}
                            <td className="p-3">
                              <div className="text-xs">
                                {invoice.salesPerson ? (
                                  <div className="text-zinc-300">
                                    {invoice.salesPerson}
                                  </div>
                                ) : (
                                  <div className="text-zinc-600">Not assigned</div>
                                )}
                              </div>
                            </td>
                            
                            {/* Remark Column */}
                            <td className="p-3">
                              <div className="text-xs">
                                {invoice.remark ? (
                                  <div className="text-zinc-300 break-words">
                                    {invoice.remark}
                                  </div>
                                ) : (
                                  <div className="text-zinc-600">No remark</div>
                                )}
                              </div>
                            </td>
                            
                            <td className="p-3">
                              <div className="flex gap-1 flex-wrap">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 text-xs px-2 py-1"
                                  onClick={() => {
                                    setSelectedInvoice(invoice);
                                    setIsViewDialogOpen(true);
                                  }}
                                  title="View Invoice"
                                >
                                  <Eye className="w-3 h-3" />
                                </Button>

                                {/* Remark Button */}
                                {invoice.remark ? (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 text-xs px-2 py-1"
                                    onClick={() => {
                                      setSelectedInvoiceForRemark(invoice);
                                      setRemarkText(invoice.remark || '');
                                      setIsRemarkDialogOpen(true);
                                    }}
                                    title="Edit Remark"
                                  >
                                    Edit Remark
                                  </Button>
                                ) : (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 text-xs px-2 py-1"
                                    onClick={() => {
                                      setSelectedInvoiceForRemark(invoice);
                                      setRemarkText('');
                                      setIsRemarkDialogOpen(true);
                                    }}
                                    title="Add Remark"
                                  >
                                    Add Remark
                                  </Button>
                                )}

                                {/* Only show Pay button if there's pending amount - same as accountant dashboard */}
                                {invoice.pendingAmount > 0 && isAdmin && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 text-xs px-2 py-1"
                                    onClick={() => {
                                      setSelectedInvoice(invoice);
                                      // Round to 2 decimal places to avoid floating point issues
                                      const roundedPendingAmount = Math.round(invoice.pendingAmount * 100) / 100;
                                      setPaymentAmount(roundedPendingAmount.toString());
                                      setPaymentMode(invoice.paymentMode || 'online');
                                      setPaidDate(invoice.paidDate ? new Date(invoice.paidDate).toISOString().split('T')[0] : '');
                                      // Clear screenshot states
                                      setPaymentScreenshot(null);
                                      setPaymentScreenshotPreview(null);
                                      setIsUpdateDialogOpen(true);
                                    }}
                                    title="Update Payment"
                                  >
                                    Pay
                                  </Button>
                                )}

                                {/* Create LMS Account Button */}
                                {isAdmin && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="border-green-700 text-green-400 hover:bg-green-900/20 text-xs px-2 py-1"
                                    onClick={() => handleOpenLMSAccountDialog(invoice)}
                                    title="Create LMS Account"
                                  >
                                    <UserPlus className="w-3 h-3 mr-1" />
                                    LMS Account
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>

                  {/* Scroll indicator */}
                  <div className="text-center text-zinc-500 text-xs mt-2">
                    ← Scroll horizontally to view all columns → | Sorted by Invoice Date (most recent first)
                  </div>

                  {/* Show More/Less Button */}
                  {filteredInvoices.length > 30 && (
                    <div className="text-center mt-4">
                      <Button
                        onClick={() => setShowAllInvoices(!showAllInvoices)}
                        variant="outline"
                        className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
                      >
                        {showAllInvoices ? 'Show Less' : `Show More (${filteredInvoices.length - 30} more invoices)`}
                      </Button>
                    </div>
                  )}

                  {filteredInvoices.length === 0 && (
                    <div className="text-center py-12 text-zinc-500">
                      No invoices found for the selected filter.
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* View Invoice Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="bg-black border-zinc-800 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle>Invoice Details</DialogTitle>
          </DialogHeader>
          {selectedInvoice && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Invoice Number</Label>
                  <div className="font-mono">{selectedInvoice.invoiceNumber}</div>
                </div>
                <div>
                  <Label>Receipt Number</Label>
                  <div className="font-mono">{selectedInvoice.receiptNo}</div>
                </div>
              </div>
              
              <div>
                <Label>Customer</Label>
                <div>{selectedInvoice.customerDetails.name}</div>
                <div className="text-sm text-zinc-400">{selectedInvoice.customerDetails.email}</div>
              </div>

              <div>
                <Label>Course</Label>
                <div>{selectedInvoice.courseDetails.title}</div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Total Amount</Label>
                  <div className="font-bold">{formatCurrency(selectedInvoice.totalAmount)}</div>
                </div>
                <div>
                  <Label>Paid Amount</Label>
                  <div className="text-green-400">{formatCurrency(selectedInvoice.paidAmount)}</div>
                </div>
                <div>
                  <Label>Pending Amount</Label>
                  <div className="text-red-400">{formatCurrency(selectedInvoice.pendingAmount)}</div>
                </div>
              </div>

              <div className="flex gap-2">
                <Link href={`/invoice/${selectedInvoice._id}`} target="_blank">
                  <Button variant="manual" className="flex gap-2">
                    <Download className="w-4 h-4" />
                    View Full Invoice
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Payment Receipt Dialog - Shows individual payment details */}
      <Dialog open={isPaymentReceiptDialogOpen} onOpenChange={setIsPaymentReceiptDialogOpen}>
        <DialogContent className="bg-black border-zinc-800 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              Payment Receipt - {selectedPayment?.paymentNumber}{selectedPayment?.paymentNumber === 1 ? 'st' : selectedPayment?.paymentNumber === 2 ? 'nd' : selectedPayment?.paymentNumber === 3 ? 'rd' : 'th'} Installment
            </DialogTitle>
          </DialogHeader>
          
          {selectedPayment && (
            <div className="space-y-4">
              {/* Customer & Course Info */}
              <div className="bg-zinc-900 p-4 rounded-lg">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-zinc-400 text-xs">RECEIPT TO:</Label>
                    <div className="text-white font-medium">{selectedPayment.invoice.customerDetails.name}</div>
                    <div className="text-zinc-400 text-xs mt-2">
                      <div>Email Id: {selectedPayment.invoice.customerDetails.email}</div>
                      <div>Mobile Number: {selectedPayment.invoice.customerDetails.phone}</div>
                    </div>
                  </div>
                  <div>
                    <div className="text-zinc-400 text-xs">
                      <div>Course: {selectedPayment.invoice.courseDetails.title}</div>
                      <div>Student Id: {selectedPayment.invoice.customerDetails.studentId}</div>
                      <div>Fees Type: {selectedPayment.invoice.feeType}</div>
                      <div>Next Due Date: {
                        (() => {
                          // If there's no pending amount, show N.A
                          if (selectedPayment.invoice.pendingAmount <= 0) return 'N.A';
                          
                          // Try to get next due date from the payment record
                          if (selectedPayment.payment && selectedPayment.payment.nextDueDate) {
                            return formatDate(selectedPayment.payment.nextDueDate);
                          }
                          
                          // Fallback to invoice due date
                          if (selectedPayment.invoice.dueDate) {
                            return formatDate(selectedPayment.invoice.dueDate);
                          }
                          
                          return 'N.A';
                        })()
                      }</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pay Components Table */}
              <div className="bg-zinc-900 rounded-lg overflow-hidden">
                <div className="bg-red-600 text-white p-3 flex justify-between font-semibold">
                  <span>Pay Components</span>
                  <span>Amount ( ₹ )</span>
                </div>
                <div className="divide-y divide-zinc-700">
                  <div className="flex justify-between p-3">
                    <span className="text-zinc-300">Course Price</span>
                    <span className="text-white font-medium">{selectedPayment.invoice.totalAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between p-3">
                    <span className="text-zinc-300">Amount Paid</span>
                    <span className="text-white font-medium">
                      {(() => {
                        // Calculate cumulative amount paid up to this payment
                        const cumulativeAmount = selectedPayment.invoice.installmentPayments
                          ?.slice(0, selectedPayment.paymentNumber)
                          .reduce((sum: number, p: any) => sum + p.amount, 0) || 0;
                        return cumulativeAmount.toFixed(2);
                      })()}
                    </span>
                  </div>
                  <div className="flex justify-between p-3">
                    <span className="text-zinc-300">Rest Amount</span>
                    <span className="text-white font-medium">
                      {(() => {
                        // Calculate remaining amount after this payment
                        const cumulativeAmount = selectedPayment.invoice.installmentPayments
                          ?.slice(0, selectedPayment.paymentNumber)
                          .reduce((sum: number, p: any) => sum + p.amount, 0) || 0;
                        const restAmount = selectedPayment.invoice.totalAmount - cumulativeAmount;
                        return restAmount.toFixed(2);
                      })()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Payment Info */}
              <div className="text-sm text-zinc-300">
                <div>
                  <span className="font-semibold">Payment Mode:</span> {selectedPayment.payment.paymentMode?.replace('_', ' ').toUpperCase()} | 
                  <span className="font-semibold"> Paid Date:</span> {formatDate(selectedPayment.payment.paidDate)}
                </div>
              </div>

              {/* Terms & Conditions */}
              <div className="text-sm text-zinc-400">
                <div className="font-semibold text-white mb-1">Terms & Conditions:</div>
                <div>Fee Once Paid will not be Refunded Back in Any Case.</div>
                <div>Course fee structures are strictly confidential and must not be disclosed. Any breach of this confidentiality policy may result in the immediate cancellation of your admission.</div>
                <div>This is E-Invoice, For any query pls write us accounts@techpratham.com</div>
              </div>

              {/* Thank You */}
              <div className="text-center">
                <div className="text-2xl font-bold text-white">Thank you!</div>
                <div className="text-zinc-400">for joining us</div>
                <div className="text-white font-semibold mt-2">Bharat Sahai</div>
                <div className="text-zinc-400 text-sm">Authorised Signature</div>
              </div>

              {/* Download Button */}
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsPaymentReceiptDialogOpen(false)}
                  className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
                >
                  Close
                </Button>
                <Button
                  onClick={() => {
                    window.open(`/invoice/${selectedPayment.invoice._id}?payment=${selectedPayment.paymentNumber}`, '_blank');
                  }}
                  className="bg-red-600 hover:bg-red-700"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download Receipt
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Update Payment Dialog */}
      <Dialog open={isUpdateDialogOpen} onOpenChange={setIsUpdateDialogOpen}>
        <DialogContent className="bg-black border-zinc-800 text-white max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Update Payment - {selectedInvoice?.feeType}</DialogTitle>
            <DialogDescription className="text-zinc-400">
              Update the payment for this invoice. Enter the outstanding amount to be paid.
            </DialogDescription>
          </DialogHeader>
          
          {selectedInvoice && (
            <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
              {/* Invoice Summary */}
              <div className="bg-zinc-900 p-4 rounded-lg">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Invoice: {selectedInvoice.invoiceNumber}</Label>
                    <div className="text-sm text-zinc-400">
                      Customer: {selectedInvoice.customerDetails.name}
                    </div>
                  </div>
                  <div>
                    <Label>Course: {selectedInvoice.courseDetails.title}</Label>
                    <div className="text-sm text-zinc-400">
                      Fee Type: {selectedInvoice.feeType}
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Summary */}
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-zinc-900 p-3 rounded">
                  <Label className="text-xs">Total Amount</Label>
                  <div className="text-lg font-bold text-white">{formatCurrency(selectedInvoice.totalAmount)}</div>
                </div>
                <div className="bg-zinc-900 p-3 rounded">
                  <Label className="text-xs">Already Paid</Label>
                  <div className="text-lg font-bold text-green-400">{formatCurrency(selectedInvoice.paidAmount)}</div>
                </div>
                <div className="bg-zinc-900 p-3 rounded">
                  <Label className="text-xs">Outstanding Amount</Label>
                  <div className="text-lg font-bold text-red-400">{formatCurrency(selectedInvoice.pendingAmount)}</div>
                </div>
              </div>

              {/* Payment Update Form */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="payment-amount">Outstanding Amount to Pay *</Label>
                  <Input
                    id="payment-amount"
                    type="number"
                    step="0.01"
                    min="0"
                    max={selectedInvoice.pendingAmount}
                    value={paymentAmount}
                    onChange={(e) => {
                      setPaymentAmount(e.target.value);
                      // Clear validation error when user starts typing
                      if (validationErrors.paymentAmount) {
                        setValidationErrors(prev => ({ ...prev, paymentAmount: '' }));
                      }
                    }}
                    className={`bg-zinc-900 border-zinc-700 text-white ${validationErrors.paymentAmount ? 'border-red-500' : ''}`}
                    placeholder="Enter amount to pay now"
                  />
                  {validationErrors.paymentAmount && (
                    <div className="text-red-400 text-xs mt-1">{validationErrors.paymentAmount}</div>
                  )}
                  <div className="text-xs text-zinc-500 mt-1">
                    Enter the amount being paid now (max: {formatCurrency(selectedInvoice.pendingAmount)})
                  </div>
                  
                  {/* Quick Payment Buttons for Installments */}
                  {selectedInvoice.installmentDates && selectedInvoice.installmentDates.length > 0 && (
                    <div className="mt-2">
                      <div className="text-xs text-zinc-400 mb-1">Quick Pay Options:</div>
                      <div className="flex gap-2 flex-wrap">
                        {selectedInvoice.installmentDates.map((installment, index) => {
                          const cumulativeAmount = selectedInvoice.installmentDates!
                            .slice(0, index + 1)
                            .reduce((sum, inst) => sum + inst.amount, 0);
                          
                          // Calculate remaining amount for this installment
                          const remainingForInstallment = Math.max(0, cumulativeAmount - selectedInvoice.paidAmount);
                          // Round to 2 decimal places
                          const roundedRemaining = Math.round(remainingForInstallment * 100) / 100;
                          
                          if (roundedRemaining <= 0) return null;
                          
                          return (
                            <Button
                              key={index}
                              type="button"
                              size="sm"
                              variant="outline"
                              className="text-xs border-zinc-700 text-zinc-300 hover:bg-zinc-800"
                              onClick={() => setPaymentAmount(roundedRemaining.toString())}
                            >
                              Pay Inst. {installment.installmentNumber} ({formatCurrency(roundedRemaining)})
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  
                  {/* Always show Pay Full Outstanding button */}
                  <div className="mt-2">
                    <div className="text-xs text-zinc-400 mb-1">Quick Pay Full Amount:</div>
                    <div className="flex gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="manual"
                        className="text-xs"
                        onClick={() => {
                          if (selectedInvoice && selectedInvoice.pendingAmount > 0) {
                            const roundedAmount = Math.round(selectedInvoice.pendingAmount * 100) / 100;
                            setPaymentAmount(roundedAmount.toString());
                          }
                        }}
                      >
                        Pay Full Outstanding ({selectedInvoice ? formatCurrency(selectedInvoice.pendingAmount) : '₹0'})
                      </Button>
                    </div>
                  </div>
                </div>
                <div>
                  <Label htmlFor="payment-mode">Payment Mode *</Label>
                  <Select 
                    value={paymentMode} 
                    onValueChange={(value) => {
                      setPaymentMode(value);
                      // Clear validation error when user selects
                      if (validationErrors.paymentMode) {
                        setValidationErrors(prev => ({ ...prev, paymentMode: '' }));
                      }
                    }}
                  >
                    <SelectTrigger className={`bg-zinc-900 border-zinc-700 text-white ${validationErrors.paymentMode ? 'border-red-500' : ''}`}>
                      <SelectValue placeholder="Select payment mode" />
                    </SelectTrigger>
                    <SelectContent className="bg-zinc-900 border-zinc-700">
                      <SelectItem value="online">Online</SelectItem>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="credit_card">Credit Card</SelectItem>
                      <SelectItem value="debit_card">Debit Card</SelectItem>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                      <SelectItem value="upi">UPI</SelectItem>
                      <SelectItem value="cheque">Cheque</SelectItem>
                    </SelectContent>
                  </Select>
                  {validationErrors.paymentMode && (
                    <div className="text-red-400 text-xs mt-1">{validationErrors.paymentMode}</div>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="paid-date">Payment Date *</Label>
                <Input
                  id="paid-date"
                  type="date"
                  value={paidDate}
                  max={new Date().toISOString().split('T')[0]} // Prevent future dates
                  onChange={(e) => {
                    setPaidDate(e.target.value);
                    // Clear validation error when user changes date
                    if (validationErrors.paidDate) {
                      setValidationErrors(prev => ({ ...prev, paidDate: '' }));
                    }
                  }}
                  className={`bg-zinc-900 border-zinc-700 text-white ${validationErrors.paidDate ? 'border-red-500' : ''}`}
                  required
                />
                {validationErrors.paidDate && (
                  <div className="text-red-400 text-xs mt-1">{validationErrors.paidDate}</div>
                )}
                <div className="text-xs text-zinc-500 mt-1">
                  Cannot be a future date
                </div>
              </div>

              {/* Next Due Date - Show only if there will be remaining balance after this payment */}
              {selectedInvoice && paymentAmount && (
                Math.round((selectedInvoice.pendingAmount - (parseFloat(paymentAmount) || 0)) * 100) / 100 > 0
              ) && (
                <div>
                  <Label htmlFor="next-due-date">Next Payment Due Date *</Label>
                  <Input
                    id="next-due-date"
                    type="date"
                    value={nextDueDate}
                    min={new Date().toISOString().split('T')[0]} // Today or later
                    onChange={(e) => {
                      setNextDueDate(e.target.value);
                      // Clear validation error when user changes date
                      if (validationErrors.nextDueDate) {
                        setValidationErrors(prev => ({ ...prev, nextDueDate: '' }));
                      }
                    }}
                    className={`bg-zinc-900 border-zinc-700 text-white ${validationErrors.nextDueDate ? 'border-red-500' : ''}`}
                    required
                  />
                  {validationErrors.nextDueDate && (
                    <div className="text-red-400 text-xs mt-1">{validationErrors.nextDueDate}</div>
                  )}
                  <div className="text-xs text-zinc-500 mt-1">
                    Due date for the next installment payment
                  </div>
                </div>
              )}

              {/* Payment Screenshot Upload */}
              <div>
                <Label>Payment Screenshot *</Label>
                {validationErrors.paymentScreenshot && (
                  <div className="text-red-400 text-xs mt-1">{validationErrors.paymentScreenshot}</div>
                )}
                <div className="mt-2">
                  {!paymentScreenshotPreview ? (
                    <div className="border-2 border-dashed border-zinc-700 rounded-lg p-6 text-center">
                      <Upload className="w-8 h-8 text-zinc-500 mx-auto mb-2" />
                      <p className="text-zinc-400 mb-2">Upload payment screenshot</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePaymentScreenshotUpload}
                        className="hidden"
                        id="payment-screenshot-upload"
                      />
                      <label
                        htmlFor="payment-screenshot-upload"
                        className="cursor-pointer bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-md transition-colors"
                      >
                        Choose File
                      </label>
                      <p className="text-xs text-zinc-500 mt-2">Max file size: 5MB</p>
                    </div>
                  ) : (
                    <div className="relative">
                      <img
                        src={paymentScreenshotPreview}
                        alt="Payment Screenshot"
                        className="max-w-xs max-h-48 rounded-lg border border-zinc-700"
                      />
                      <button
                        onClick={removePaymentScreenshot}
                        className="absolute -top-2 -right-2 bg-red-600 hover:bg-red-700 text-white rounded-full p-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment Calculation Preview */}
              {paymentAmount && (
                <div className="bg-zinc-900 p-4 rounded-lg">
                  <Label className="text-sm font-bold mb-2 block">Payment Preview</Label>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-zinc-400">Amount Being Paid:</span>
                      <span className="float-right text-green-400 font-bold">
                        {formatCurrency(Math.round((parseFloat(paymentAmount) || 0) * 100) / 100)}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-400">New Total Paid:</span>
                      <span className="float-right text-green-400 font-bold">
                        {formatCurrency(Math.round((selectedInvoice.paidAmount + (parseFloat(paymentAmount) || 0)) * 100) / 100)}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-400">Remaining Balance:</span>
                      <span className="float-right text-red-400 font-bold">
                        {formatCurrency(Math.round((selectedInvoice.pendingAmount - (parseFloat(paymentAmount) || 0)) * 100) / 100)}
                      </span>
                    </div>
                    <div className="col-span-2 pt-2 border-t border-zinc-700">
                      <span className="text-zinc-400">New Status:</span>
                      <span className="float-right font-bold">
                        {(selectedInvoice.paidAmount + (parseFloat(paymentAmount) || 0)) >= selectedInvoice.totalAmount ? (
                          <span className="text-green-400">PAID</span>
                        ) : (selectedInvoice.paidAmount + (parseFloat(paymentAmount) || 0)) > selectedInvoice.paidAmount ? (
                          <span className="text-yellow-400">PARTIAL</span>
                        ) : (
                          <span className="text-red-400">DUE</span>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="mt-6">
            <Button
              variant="outline"
              className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
              onClick={() => {
                setIsUpdateDialogOpen(false);
                setPaymentAmount('');
                setPaymentMode('online');
                setPaidDate('');
                setNextDueDate('');
                setValidationErrors({});
                setSelectedInvoice(null);
                // Clear screenshot states
                setPaymentScreenshot(null);
                setPaymentScreenshotPreview(null);
              }}
            >
              Cancel
            </Button>
            <Button 
              variant="manual" 
              onClick={handleUpdatePayment}
            >
              Update Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="bg-black border-zinc-800 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="text-red-400">Delete Invoice</DialogTitle>
            <DialogDescription className="text-zinc-400">
              Are you sure you want to delete this invoice? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          
          {invoiceToDelete && (
            <div className="space-y-4">
              <div className="bg-zinc-900 p-4 rounded-lg">
                <div className="text-sm">
                  <div className="font-medium text-white">Invoice: {invoiceToDelete.invoiceNumber}</div>
                  <div className="text-zinc-400">Customer: {invoiceToDelete.customerDetails.name}</div>
                  <div className="text-zinc-400">Course: {invoiceToDelete.courseDetails.title}</div>
                  <div className="text-zinc-400">Amount: {formatCurrency(invoiceToDelete.totalAmount)}</div>
                </div>
              </div>
              
              <div className="bg-red-900/20 border border-red-700 p-3 rounded-lg">
                <div className="text-red-400 text-sm font-medium">⚠️ Warning</div>
                <div className="text-red-300 text-xs mt-1">
                  This will permanently delete the invoice and all associated payment records.
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="mt-6">
            <Button
              variant="outline"
              className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
              onClick={() => {
                setIsDeleteDialogOpen(false);
                setInvoiceToDelete(null);
              }}
            >
              Cancel
            </Button>
            <Button 
              variant="outline"
              className="border-red-700 text-red-400 hover:bg-red-900/20"
              onClick={handleDeleteInvoice}
            >
              Delete Invoice
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Payment Screenshot Dialog */}
      <Dialog open={isScreenshotDialogOpen} onOpenChange={setIsScreenshotDialogOpen}>
        <DialogContent className="bg-black border-zinc-800 text-white max-w-2xl">
          <DialogHeader>
            <DialogTitle>Payment Screenshot</DialogTitle>
            <DialogDescription className="text-zinc-400">
              Payment screenshot for invoice {selectedInvoice?.invoiceNumber}
            </DialogDescription>
          </DialogHeader>
          
          {selectedInvoice?.paymentScreenshot && (
            <div className="flex justify-center">
              <img
                src={selectedInvoice.paymentScreenshot}
                alt="Payment Screenshot"
                className="max-w-full max-h-96 rounded-lg border border-zinc-700"
              />
            </div>
          )}
          
          <DialogFooter>
            <Button
              variant="outline"
              className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
              onClick={() => setIsScreenshotDialogOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remark Dialog */}
      <Dialog open={isRemarkDialogOpen} onOpenChange={setIsRemarkDialogOpen}>
        <DialogContent className="bg-black border-zinc-800 text-white max-w-md">
          <DialogHeader>
            <DialogTitle>Add/Edit Remark</DialogTitle>
            <DialogDescription className="text-zinc-400">
              Add or edit a remark for invoice {selectedInvoiceForRemark?.invoiceNumber}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="remark-text">Remark</Label>
              <textarea
                id="remark-text"
                value={remarkText}
                onChange={(e) => setRemarkText(e.target.value)}
                className="w-full p-3 bg-zinc-900 border border-zinc-700 text-white rounded-lg resize-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                rows={4}
                placeholder="Enter remark for this invoice..."
                maxLength={500}
              />
              <div className="text-xs text-zinc-500 mt-1">
                {remarkText.length}/500 characters
              </div>
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button
              variant="outline"
              className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
              onClick={() => {
                setIsRemarkDialogOpen(false);
                setRemarkText('');
                setSelectedInvoiceForRemark(null);
              }}
            >
              Cancel
            </Button>
            <Button 
              variant="manual" 
              onClick={handleUpdateRemark}
              disabled={remarkText.trim() === (selectedInvoiceForRemark?.remark || '')}
            >
              Save Remark
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create LMS Account Dialog */}
      <Dialog open={isLMSAccountDialogOpen} onOpenChange={setIsLMSAccountDialogOpen}>
        <DialogContent className="bg-black border-zinc-800 text-white max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-green-400" />
              {lmsAccountExists ? 'Existing LMS Account' : 'Create LMS Account'}
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              {lmsAccountExists 
                ? `LMS account already exists for ${selectedInvoiceForLMS?.customerDetails.name}`
                : `Create student login credentials for ${selectedInvoiceForLMS?.customerDetails.name}`
              }
            </DialogDescription>
          </DialogHeader>
          
          {!lmsAccountCreated ? (
            <div className="space-y-4">
              {/* Student Info */}
              <div className="bg-zinc-900 p-3 rounded-lg">
                <div className="text-sm space-y-1">
                  <div><span className="text-zinc-400">Name:</span> <span className="text-white font-medium">{selectedInvoiceForLMS?.customerDetails.name}</span></div>
                  <div><span className="text-zinc-400">Email:</span> <span className="text-white">{selectedInvoiceForLMS?.customerDetails.email}</span></div>
                  <div><span className="text-zinc-400">Phone:</span> <span className="text-white">{selectedInvoiceForLMS?.customerDetails.phone}</span></div>
                  <div><span className="text-zinc-400">Course:</span> <span className="text-white">{selectedInvoiceForLMS?.courseDetails.title}</span></div>
                </div>
              </div>

              {/* Login ID */}
              <div>
                <Label htmlFor="lms-login-id">Student Login ID *</Label>
                <Input
                  id="lms-login-id"
                  value={lmsLoginId}
                  onChange={(e) => setLmsLoginId(e.target.value)}
                  className="bg-zinc-900 border-zinc-700 text-white"
                  placeholder="Enter unique login ID"
                />
                <div className="text-xs text-zinc-500 mt-1">
                  Min 3 characters. This will be used to login to student dashboard.
                </div>
              </div>

              {/* Password */}
              <div>
                <Label htmlFor="lms-password">Password *</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      id="lms-password"
                      type={showLmsPassword ? 'text' : 'password'}
                      value={lmsPassword}
                      onChange={(e) => setLmsPassword(e.target.value)}
                      className="bg-zinc-900 border-zinc-700 text-white pr-10"
                      placeholder="Enter password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLmsPassword(!showLmsPassword)}
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 text-zinc-400 hover:text-white"
                    >
                      {showLmsPassword ? '👁️' : '👁️‍🗨️'}
                    </button>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => setLmsPassword(generateLmsPassword())}
                    className="px-3 border-zinc-700"
                    title="Generate new password"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
                <div className="text-xs text-zinc-500 mt-1">
                  Min 6 characters. Click refresh to auto-generate.
                </div>
              </div>

              {/* Login URL Info */}
              <div className="bg-blue-900/20 border border-blue-700 p-3 rounded-lg">
                <div className="text-blue-400 text-sm font-medium">ℹ️ Student Login</div>
                <div className="text-blue-300 text-xs mt-1">
                  Students can login at: <span className="font-mono">/student/login</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Success Message */}
              <div className="bg-green-900/20 border border-green-700 p-4 rounded-lg text-center">
                <CheckCircle className="h-12 w-12 text-green-400 mx-auto mb-2" />
                <div className="text-green-400 font-medium text-lg">
                  {lmsAccountExists ? 'Account Already Exists!' : 'Account Created Successfully!'}
                </div>
                <div className="text-green-300 text-sm mt-1">
                  {lmsAccountExists 
                    ? 'Student can use these credentials to login'
                    : 'Share these credentials with the student'
                  }
                </div>
              </div>

              {/* Credentials Display */}
              <div className="bg-zinc-900 p-4 rounded-lg space-y-3">
                <div>
                  <Label className="text-zinc-400 text-xs">Student Login ID</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 bg-black p-2 rounded border border-zinc-700">
                      <span className="text-white font-mono">{createdCredentials?.loginId}</span>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(createdCredentials?.loginId || '', 'Login ID')}
                      className="border-zinc-700"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div>
                  <Label className="text-zinc-400 text-xs">Password</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 bg-black p-2 rounded border border-zinc-700">
                      <span className="text-white font-mono">{createdCredentials?.password}</span>
                    </div>
                    {!lmsAccountExists && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyToClipboard(createdCredentials?.password || '', 'Password')}
                        className="border-zinc-700"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  {lmsAccountExists && (
                    <div className="text-xs text-yellow-400 mt-1">
                      Password is hidden for security. Student should use their existing password.
                    </div>
                  )}
                </div>

                <div>
                  <Label className="text-zinc-400 text-xs">Login URL</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 bg-black p-2 rounded border border-zinc-700">
                      <span className="text-white font-mono text-xs">/student/login</span>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard('/student/login', 'Login URL')}
                      className="border-zinc-700"
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Warning */}
              <div className="bg-yellow-900/20 border border-yellow-700 p-3 rounded-lg">
                <div className="text-yellow-400 text-sm font-medium">⚠️ Important</div>
                <div className="text-yellow-300 text-xs mt-1">
                  {lmsAccountExists 
                    ? 'This account was created previously. Student should use their existing password to login.'
                    : 'Make sure to save these credentials. They won\'t be shown again.'
                  }
                </div>
              </div>
            </div>
          )}

          <DialogFooter className="mt-6">
            {!lmsAccountCreated ? (
              <>
                <Button
                  variant="outline"
                  className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
                  onClick={() => {
                    setIsLMSAccountDialogOpen(false);
                    setLmsLoginId('');
                    setLmsPassword('');
                    setSelectedInvoiceForLMS(null);
                    setLmsAccountExists(false);
                  }}
                >
                  Cancel
                </Button>
                <Button 
                  variant="manual" 
                  onClick={handleCreateLMSAccount}
                  disabled={!lmsLoginId || !lmsPassword || lmsLoginId.length < 3 || lmsPassword.length < 6}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Create Account
                </Button>
              </>
            ) : (
              <Button
                variant="manual"
                onClick={() => {
                  setIsLMSAccountDialogOpen(false);
                  setLmsLoginId('');
                  setLmsPassword('');
                  setSelectedInvoiceForLMS(null);
                  setLmsAccountCreated(false);
                  setLmsAccountExists(false);
                  setCreatedCredentials(null);
                }}
                className="w-full"
              >
                Close
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </React.Fragment>
  );
};

export default InvoicesDashboard;