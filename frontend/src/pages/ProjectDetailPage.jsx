import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Receipt,
  CreditCard,
  CalendarCheck2,
  Users,
  Plus,
  ArrowRight,
  TrendingUp,
  ShieldAlert,
  MapPin,
  Building,
  User,
  Check,
  Edit2,
  Trash2,
  SlidersHorizontal,
  PiggyBank,
  FileText,
  Phone,
  ArrowUpRight,
  Package,
  Boxes,
  Paintbrush,
  PieChart,
  Coins,
  Layers,
  Share2,
  ExternalLink,
  Palette,
  ChevronDown,
  MoreHorizontal,
  Award,
  Droplets,
} from 'lucide-react';
import { projectsApi, expensesApi, inventoryApi, authApi, workersApi } from '../services/api';
import { useNotification } from '../context/NotificationContext';
import { useAuth } from '../context/AuthContext';
import { StatusBadge } from '../components/common/StatusBadge';
import { Button } from '../components/common/Button';
import { Tabs } from '../components/common/Tabs';
import { DataTable } from '../components/common/DataTable';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import { Input } from '../components/common/Input';
import { Select } from '../components/common/Select';
import { WarrantyCertificateModal } from '../components/project/WarrantyCertificateModal';
import { MoistureMeterLogSection } from '../components/project/MoistureMeterLogSection';
import { MaterialYieldVarianceTracker } from '../components/project/MaterialYieldVarianceTracker';
import { formatDate, formatDateTime, formatINR, formatPhone } from '../utils/formatters';

const PROJECT_STATUS_OPTIONS = [
  'Planned',
  'Scheduled',
  'In Progress',
  'On Hold',
  'Delayed',
  'Completed',
  'Cancelled',
];

const EXPENSE_CATEGORIES = [
  'Asian Paints & Materials',
  'Painter Daily Wages',
  'Equipment & Scaffolding Rental',
  'Transport & Fuel',
  'Food & Site Refreshments',
  'Miscellaneous Site Ops',
];

const MATERIAL_CATEGORIES = [
  'Paint',
  'Primer',
  'Wall Putty',
  'Enamel & Luster',
  'Distemper',
  'Wood Polish & Varnish',
  'Brushes & Rollers',
  'Sandpaper & Abrasives',
  'Consumables & Solvents',
  'Scaffolding & Tools',
];

const MATERIAL_BRANDS = [
  'Asian Paints',
  'Berger Paints',
  'Dulux',
  'Nerolac',
  'Birla Opus',
  'Dr. Fixit',
  '3M',
  'Local / Regional Supplier',
  'Other',
];

const MATERIAL_UNITS = [
  'Liters',
  'Kilograms',
  'Packets',
  'Pieces',
  'Rolls',
  'Sheets',
  'Sets',
];

const PAYMENT_METHODS = [
  'UPI / GPay',
  'Cash',
  'NEFT / Bank Transfer',
  'Cheque',
  'Credit / Supplier Account',
];

export const ProjectDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useNotification();
  const { hasRole, user } = useAuth();

  const [data, setData] = useState(null);
  const [supervisors, setSupervisors] = useState([]);
  const [availableMaterials, setAvailableMaterials] = useState([]);
  const [availableSuppliers, setAvailableSuppliers] = useState([]);
  const [availableWorkers, setAvailableWorkers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Quick Action & More Menu Dropdowns
  const [isQuickActionOpen, setIsQuickActionOpen] = useState(false);
  const quickActionRef = useRef(null);
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);
  const [isWarrantyModalOpen, setIsWarrantyModalOpen] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (quickActionRef.current && !quickActionRef.current.contains(e.target)) {
        setIsQuickActionOpen(false);
      }
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setIsMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Edit Contract Modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    status: 'In Progress',
    agreedAmount: '',
    budgetAmount: '',
    expectedCompletionDate: '',
    supervisorId: '',
    notes: '',
  });
  const [isUpdatingProject, setIsUpdatingProject] = useState(false);
  const [isDeletingProject, setIsDeletingProject] = useState(false);

  // Progress Update Modal
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const [progressForm, setProgressForm] = useState({
    progressPercentage: 0,
    status: 'In Progress',
    notes: '',
  });
  const [isSavingProgress, setIsSavingProgress] = useState(false);

  // Expense Modal (Create & Edit)
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState(null);
  const [expenseForm, setExpenseForm] = useState({
    category: 'Asian Paints & Materials',
    amount: '',
    payee: '',
    paymentMethod: 'UPI / GPay',
    date: new Date().toISOString().split('T')[0],
    description: '',
    referenceNumber: '',
  });
  const [isSavingExpense, setIsSavingExpense] = useState(false);

  // Material Purchase & Allocation Modal
  const [isMaterialModalOpen, setIsMaterialModalOpen] = useState(false);
  const [materialForm, setMaterialForm] = useState({
    movementType: 'Purchase', // 'Purchase' (Direct Site Purchase) or 'Issue to Project' (From Central Godown)
    materialId: '',
    customItemName: '',
    category: 'Paint',
    brand: 'Asian Paints',
    quantity: '',
    unit: 'Liters',
    unitPrice: '',
    supplierId: '',
    supplierName: '',
    billNumber: '',
    paymentMethod: 'UPI / GPay',
    movementDate: new Date().toISOString().split('T')[0],
    notes: '',
    createExpenseVoucher: true,
  });
  const [isSavingMaterial, setIsSavingMaterial] = useState(false);

  // Daywise Worker Attendance Modal
  const [isWorkerAttendanceModalOpen, setIsWorkerAttendanceModalOpen] = useState(false);
  const [workerAttendanceForm, setWorkerAttendanceForm] = useState({
    workerId: '',
    date: new Date().toISOString().split('T')[0],
    status: 'Present',
    hoursWorked: 8,
    dailyWage: '',
    checkInTime: '08:30 AM',
    checkOutTime: '05:30 PM',
    notes: '',
  });
  const [isSavingWorkerAttendance, setIsSavingWorkerAttendance] = useState(false);

  // Customer Payment / Money Received Modal
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    amount: '',
    paymentMethod: 'UPI / GPay',
    date: new Date().toISOString().split('T')[0],
    transactionReference: '',
    notes: '',
    invoiceId: '',
  });
  const [isSavingPayment, setIsSavingPayment] = useState(false);

  // Delay resolution modal
  const [isDelayModalOpen, setIsDelayModalOpen] = useState(false);
  const [delayForm, setDelayForm] = useState({ delayReason: '', correctiveAction: '' });

  // Add checklist task state
  const [newTaskText, setNewTaskText] = useState('');

  const fetchProjectDetails = async () => {
    setIsLoading(true);
    try {
      const res = await projectsApi.getById(id);
      setData(res.data);
      const prj = res.data?.project;
      if (prj) {
        const prg = prj.progressPercentage ?? prj.completionPercent ?? 0;
        setProgressForm({
          progressPercentage: prg,
          status: prj.status || 'In Progress',
          notes: prj.notes || '',
        });
        setDelayForm({
          delayReason: prj.delayReason || '',
          correctiveAction: prj.correctiveAction || '',
        });
        setEditForm({
          title: prj.title || '',
          status: prj.status || 'In Progress',
          agreedAmount: String(prj.contractValue || prj.agreedAmount || ''),
          budgetAmount: String(prj.budgetAmount || ''),
          expectedCompletionDate: prj.expectedCompletionDate
            ? new Date(prj.expectedCompletionDate).toISOString().split('T')[0]
            : '',
          supervisorId: prj.supervisorId?._id || prj.supervisorId || '',
          notes: prj.notes || '',
        });
      }
    } catch (err) {
      addToast(err.message || 'Failed to load project details', 'error');
    } finally {
      setIsLoading(false);
    }
  };
  const fetchProject = fetchProjectDetails;

  const loadSupervisors = async () => {
    try {
      const res = await authApi.listUsers();
      setSupervisors((res.data || []).filter((u) => u.role === 'supervisor' || u.role === 'owner'));
    } catch (err) {
      console.error(err);
    }
  };

  const loadInventoryResources = async () => {
    try {
      const [matRes, supRes] = await Promise.all([
        inventoryApi.listMaterials({ limit: 100 }),
        inventoryApi.listSuppliers(),
      ]);
      setAvailableMaterials(matRes.data || []);
      setAvailableSuppliers(supRes.data || []);
    } catch (err) {
      console.error('Failed to load inventory resources', err);
    }
  };

  const loadWorkers = async () => {
    try {
      const res = await workersApi.list({ limit: 100 });
      setAvailableWorkers(res.data?.workers || res.data || []);
    } catch (err) {
      console.error('Failed to load workers', err);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
    loadSupervisors();
    loadInventoryResources();
    loadWorkers();
  }, [id]);

  // Material Purchase & Site Dispatch Handlers
  const openNewMaterialModal = () => {
    setMaterialForm({
      movementType: 'Purchase',
      materialId: '',
      customItemName: '',
      category: 'Paint',
      brand: 'Asian Paints',
      quantity: '',
      unit: 'Liters',
      unitPrice: '',
      supplierId: availableSuppliers[0]?._id || '',
      supplierName: availableSuppliers[0]?.name || '',
      billNumber: '',
      paymentMethod: 'UPI / GPay',
      movementDate: new Date().toISOString().split('T')[0],
      notes: '',
      createExpenseVoucher: true,
    });
    setIsMaterialModalOpen(true);
  };

  const handleMaterialSelect = (matId) => {
    if (!matId) {
      setMaterialForm((prev) => ({
        ...prev,
        materialId: '',
      }));
      return;
    }
    const selected = availableMaterials.find((m) => m._id === matId);
    if (selected) {
      setMaterialForm((prev) => ({
        ...prev,
        materialId: selected._id,
        customItemName: selected.name,
        category: selected.category || prev.category,
        brand: selected.brand || prev.brand,
        unit: selected.unit || prev.unit,
        unitPrice: String(selected.purchasePrice || prev.unitPrice || ''),
      }));
    }
  };

  const handleSaveMaterial = async (e) => {
    if (e) e.preventDefault();
    setIsSavingMaterial(true);
    try {
      const payload = {
        movementType: materialForm.movementType,
        materialId: materialForm.materialId || undefined,
        customItemName: materialForm.customItemName.trim() || undefined,
        category: materialForm.category,
        brand: materialForm.brand,
        quantity: Number(materialForm.quantity),
        unit: materialForm.unit,
        unitPrice: Number(materialForm.unitPrice) || 0,
        supplierId: materialForm.supplierId || undefined,
        supplierName: materialForm.supplierName || undefined,
        billNumber: materialForm.billNumber || undefined,
        paymentMethod: materialForm.paymentMethod,
        movementDate: materialForm.movementDate,
        notes: materialForm.notes,
        createExpenseVoucher: materialForm.createExpenseVoucher,
      };
      await projectsApi.addMaterial(id, payload);
      addToast(
        materialForm.movementType === 'Issue to Project'
          ? 'Material dispatched from godown to site'
          : 'Site material purchase recorded successfully'
      );
      setIsMaterialModalOpen(false);
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to record site material', 'error');
    } finally {
      setIsSavingMaterial(false);
    }
  };

  const handleDeleteMaterial = async (movementId, itemName) => {
    if (
      !window.confirm(
        `Are you sure you want to remove material record "${itemName || 'Item'}"? This will reverse any stock deduction and remove the linked expense.`
      )
    ) {
      return;
    }
    try {
      await projectsApi.deleteMaterial(id, movementId);
      addToast('Material record removed and stock ledger reversed');
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to remove material record', 'error');
    }
  };

  // Worker Attendance Handlers
  const openNewWorkerAttendanceModal = () => {
    const firstWorker = availableWorkers[0];
    setWorkerAttendanceForm({
      workerId: firstWorker?._id || '',
      date: new Date().toISOString().split('T')[0],
      status: 'Present',
      hoursWorked: 8,
      dailyWage: firstWorker?.dailyWage || '',
      checkInTime: '08:30 AM',
      checkOutTime: '05:30 PM',
      notes: '',
    });
    setIsWorkerAttendanceModalOpen(true);
  };

  const handleWorkerSelect = (workerId) => {
    const found = availableWorkers.find((w) => w._id === workerId);
    setWorkerAttendanceForm((prev) => ({
      ...prev,
      workerId,
      dailyWage: found?.dailyWage || prev.dailyWage,
    }));
  };

  const handleSaveWorkerAttendance = async (e) => {
    e.preventDefault();
    if (!workerAttendanceForm.workerId) {
      addToast('Please select a worker', 'error');
      return;
    }
    setIsSavingWorkerAttendance(true);
    try {
      await projectsApi.logWorkerAttendance(id, workerAttendanceForm);
      addToast('Worker attendance & wage recorded for site', 'success');
      setIsWorkerAttendanceModalOpen(false);
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to record worker attendance', 'error');
    } finally {
      setIsSavingWorkerAttendance(false);
    }
  };

  const handleDeleteWorkerAttendance = async (attendanceId) => {
    if (!window.confirm('Are you sure you want to remove this worker attendance record?')) return;
    try {
      await projectsApi.deleteWorkerAttendance(id, attendanceId);
      addToast('Worker site entry removed', 'success');
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to remove worker attendance', 'error');
    }
  };

  // Customer Payment Handlers
  const openNewPaymentModal = () => {
    setPaymentForm({
      amount: pendingCustomerPayment > 0 ? String(pendingCustomerPayment) : '',
      paymentMethod: 'UPI / GPay',
      date: new Date().toISOString().split('T')[0],
      transactionReference: '',
      notes: '',
      invoiceId: '',
    });
    setIsPaymentModalOpen(true);
  };

  const handleSaveCustomerPayment = async (e) => {
    e.preventDefault();
    const amt = Number(paymentForm.amount);
    if (!amt || amt <= 0) {
      addToast('Please enter a valid payment amount', 'error');
      return;
    }
    setIsSavingPayment(true);
    try {
      await projectsApi.recordCustomerPayment(id, paymentForm);
      addToast('Customer payment recorded & pending balance updated', 'success');
      setIsPaymentModalOpen(false);
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to record customer payment', 'error');
    } finally {
      setIsSavingPayment(false);
    }
  };

  const handleDeleteCustomerPayment = async (paymentId) => {
    if (!window.confirm('Are you sure you want to remove this customer payment record?')) return;
    try {
      await projectsApi.deleteCustomerPayment(id, paymentId);
      addToast('Payment record removed and pending balance updated', 'success');
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to remove payment record', 'error');
    }
  };

  // 1. Handle Progress Update Directly
  const handleSaveProgress = async (e) => {
    if (e) e.preventDefault();
    setIsSavingProgress(true);
    try {
      const payload = {
        progressPercentage: Number(progressForm.progressPercentage),
        status: progressForm.status,
      };
      if (progressForm.notes) {
        payload.notes = progressForm.notes;
      }
      await projectsApi.update(id, payload);
      addToast(`Site progress updated to ${progressForm.progressPercentage}%`);
      setIsProgressModalOpen(false);
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to update progress', 'error');
    } finally {
      setIsSavingProgress(false);
    }
  };

  // Quick Preset Progress
  const handleQuickProgressUpdate = async (percentage) => {
    try {
      const newStatus = percentage === 100 ? 'Completed' : 'In Progress';
      await projectsApi.update(id, {
        progressPercentage: percentage,
        status: newStatus,
      });
      addToast(`Progress updated to ${percentage}%`);
      setProgressForm((prev) => ({ ...prev, progressPercentage: percentage, status: newStatus }));
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to update progress', 'error');
    }
  };

  // 2. Handle In-Page Expense (Create or Edit)
  const openNewExpenseModal = () => {
    setEditingExpenseId(null);
    setExpenseForm({
      category: 'Asian Paints & Materials',
      amount: '',
      payee: '',
      paymentMethod: 'UPI / GPay',
      date: new Date().toISOString().split('T')[0],
      description: '',
      referenceNumber: '',
    });
    setIsExpenseModalOpen(true);
  };

  const openEditExpenseModal = (exp) => {
    setEditingExpenseId(exp._id);
    setExpenseForm({
      category: exp.category || 'Asian Paints & Materials',
      amount: String(exp.amount || ''),
      payee: exp.payee || '',
      paymentMethod: exp.paymentMethod || 'UPI / GPay',
      date: exp.date ? new Date(exp.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      description: exp.description || '',
      referenceNumber: exp.referenceNumber || '',
    });
    setIsExpenseModalOpen(true);
  };

  const handleSaveExpense = async (e) => {
    e.preventDefault();
    setIsSavingExpense(true);
    try {
      const payload = {
        projectId: id,
        category: expenseForm.category,
        amount: Number(expenseForm.amount),
        payee: expenseForm.payee.trim() || 'Store / Vendor',
        paymentMethod: expenseForm.paymentMethod,
        date: expenseForm.date,
        description: expenseForm.description.trim() || expenseForm.payee,
        referenceNumber: expenseForm.referenceNumber,
      };

      if (editingExpenseId) {
        await expensesApi.update(editingExpenseId, payload);
        addToast('Expense voucher updated successfully');
      } else {
        await expensesApi.create(payload);
        addToast('Expense voucher recorded successfully');
      }

      setIsExpenseModalOpen(false);
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to save expense voucher', 'error');
    } finally {
      setIsSavingExpense(false);
    }
  };

  const handleDeleteExpense = async (expenseId, voucherNumber) => {
    if (!window.confirm(`Are you sure you want to delete expense voucher ${voucherNumber || ''}?`)) {
      return;
    }
    try {
      await expensesApi.delete(expenseId);
      addToast('Expense voucher deleted successfully');
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to delete expense', 'error');
    }
  };

  // 3. Handle General Contract Edit
  const handleUpdateProject = async (e) => {
    e.preventDefault();
    setIsUpdatingProject(true);
    try {
      await projectsApi.update(id, {
        title: editForm.title,
        status: editForm.status,
        agreedAmount: Number(editForm.agreedAmount) || 0,
        budgetAmount: Number(editForm.budgetAmount) || 0,
        expectedCompletionDate: editForm.expectedCompletionDate || undefined,
        supervisorId: editForm.supervisorId || undefined,
        notes: editForm.notes,
      });
      addToast('Project details updated successfully');
      setIsEditModalOpen(false);
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to update project', 'error');
    } finally {
      setIsUpdatingProject(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!window.confirm(`Are you sure you want to permanently delete project ${data?.project?.title} (${data?.project?.projectNumber})?`)) {
      return;
    }
    setIsDeletingProject(true);
    try {
      await projectsApi.delete(id);
      addToast('Project deleted successfully');
      navigate('/projects');
    } catch (err) {
      addToast(err.message || 'Failed to delete project', 'error');
    } finally {
      setIsDeletingProject(false);
    }
  };

  // Checklist handler with normalized task field
  const handleChecklistToggle = async (taskIndex) => {
    if (!data?.project?.completionChecklist) return;
    const updatedChecklist = data.project.completionChecklist.map((item, i) => {
      if (i === taskIndex) {
        return {
          task: item.task || item.taskName,
          isCompleted: !item.isCompleted,
          completedAt: !item.isCompleted ? new Date() : null,
        };
      }
      return {
        task: item.task || item.taskName,
        isCompleted: item.isCompleted,
        completedAt: item.completedAt,
      };
    });

    try {
      await projectsApi.update(id, { completionChecklist: updatedChecklist });
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to update checklist item', 'error');
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;

    const currentChecklist = (data?.project?.completionChecklist || []).map((t) => ({
      task: t.task || t.taskName,
      isCompleted: t.isCompleted,
      completedAt: t.completedAt,
    }));

    const updatedChecklist = [
      ...currentChecklist,
      {
        task: newTaskText.trim(),
        isCompleted: false,
      },
    ];

    try {
      await projectsApi.update(id, { completionChecklist: updatedChecklist });
      setNewTaskText('');
      addToast('Quality inspection task added');
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to add task', 'error');
    }
  };

  const handleSaveDelayResolution = async (e) => {
    e.preventDefault();
    try {
      await projectsApi.update(id, {
        delayReason: delayForm.delayReason,
        correctiveAction: delayForm.correctiveAction,
      });
      addToast('Delay resolution plan updated');
      setIsDelayModalOpen(false);
      fetchProjectDetails();
    } catch (err) {
      addToast(err.message || 'Failed to save delay info', 'error');
    }
  };

  if (isLoading) {
    return (
      <LoadingSpinner
        label="Loading project execution workspace & financial ledger..."
        size="lg"
        className="min-h-[60vh]"
      />
    );
  }

  const {
    project,
    dailyReports = [],
    expenses = [],
    invoices = [],
    payments = [],
    materialMovements = [],
    attendances = [],
    financials = {},
    pnl: backendPnl,
  } = data || {};

  if (!project) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-neutral-100 text-center max-w-md mx-auto my-12 shadow-card-clean">
        <p className="text-neutral-900 font-bold text-sm">Project Record Not Found</p>
        <Link to="/projects" className="inline-block mt-4">
          <Button variant="outline" size="sm" icon={ArrowLeft}>
            Back to Projects
          </Button>
        </Link>
      </div>
    );
  }

  // Financial & P&L calculations (accurate with daywise site labour & material consumption)
  const contractValue = project.contractValue || project.agreedAmount || 0;
  const totalInvoiced = (invoices || []).reduce((sum, inv) => sum + (inv.totalAmount || 0), 0);
  const customerPayments = (payments || []).filter((p) => p.paymentType === 'Customer Inflow');
  const totalCollected = customerPayments.length > 0
    ? customerPayments.reduce((sum, p) => sum + (p.amount || 0), 0)
    : (invoices || []).reduce((sum, inv) => sum + (inv.paidAmount || 0), 0);
  const pendingCustomerPayment = financials?.pendingCustomerPayment ?? Math.max(0, contractValue - totalCollected);
  const collectionPercentage = contractValue > 0 ? Number(((totalCollected / contractValue) * 100).toFixed(1)) : 0;

  // Daywise worker attendance labour cost
  const attendanceLaborCost = attendances.reduce((sum, att) => {
    const wage = att.workerId?.dailyWage || 0;
    let cost = wage;
    if (att.status === 'Half Day') cost = wage * 0.5;
    else if (att.status === 'Absent' || att.status === 'Leave') cost = 0;
    if ((att.hoursWorked || 8) > 8) cost += (att.hoursWorked - 8) * (wage / 8);
    return sum + cost;
  }, 0);

  const voucherLaborCost = (expenses || []).filter((e) => e.category === 'Labor Wages' || e.category === 'Painter Daily Wages').reduce((s, e) => s + e.amount, 0);
  const effectiveLaborCost = attendanceLaborCost > 0 ? attendanceLaborCost : voucherLaborCost;
  const materialCost = (materialMovements || []).reduce((s, m) => s + (m.totalCost || 0), 0) +
    (expenses || []).filter((e) => e.category === 'Materials' || e.category === 'Asian Paints & Materials').reduce((s, e) => s + e.amount, 0);
  const otherCost = (expenses || []).filter((e) => !['Materials', 'Asian Paints & Materials', 'Labor Wages', 'Painter Daily Wages'].includes(e.category)).reduce((s, e) => s + e.amount, 0);
  const directCost = materialCost + effectiveLaborCost + otherCost;

  const pnl = backendPnl || {
    agreedRevenue: contractValue,
    totalInvoiced,
    totalCollected,
    pendingCustomerPayment,
    collectionPercentage,
    outstandingInvoiced: Math.max(0, totalInvoiced - totalCollected),
    budgetedCost: project.budgetAmount || 0,
    totalDirectCost: directCost,
    breakdown: {
      materialCost,
      laborCost: effectiveLaborCost,
      attendanceLaborCost,
      voucherLaborCost,
      equipmentCost: (expenses || []).filter((e) => e.category === 'Equipment & Scaffolding Rental').reduce((s, e) => s + e.amount, 0),
      transportCost: (expenses || []).filter((e) => e.category === 'Transport & Fuel').reduce((s, e) => s + e.amount, 0),
      foodCost: (expenses || []).filter((e) => e.category === 'Food & Refreshments').reduce((s, e) => s + e.amount, 0),
      miscCost: 0,
    },
    grossProfit: contractValue - directCost,
    grossMarginPercentage: contractValue > 0 ? Number((((contractValue - directCost) / contractValue) * 100).toFixed(1)) : 0,
    realizedProfit: totalCollected - directCost,
    costVariance: directCost - (project.budgetAmount || 0),
    budgetConsumptionPercentage: project.budgetAmount > 0 ? Number(((directCost / project.budgetAmount) * 100).toFixed(1)) : 0,
    isOverBudget: directCost > (project.budgetAmount || 0),
  };

  const totalExpenses = (expenses || []).reduce((sum, exp) => sum + (exp.amount || 0), 0);
  const currentProgress = project.progressPercentage ?? project.completionPercent ?? 0;

  return (
    <div className="space-y-6">
      {/* 1. Executive Project Header & Command Bar */}
      <div className="bg-white rounded-3xl border border-neutral-100/90 shadow-card-clean p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          {/* Left: Identity, Title, Badges & Metadata Chips */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Link
                to="/projects"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 bg-neutral-100/80 hover:bg-neutral-200/80 px-2.5 py-1 rounded-full transition-colors"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Projects</span>
              </Link>
              <span className="text-xs font-mono font-semibold text-neutral-400">
                #{project.projectNumber}
              </span>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-neutral-900 font-sans">
                {project.title}
              </h1>
              <StatusBadge status={project.status} size="sm" />
              {project.riskLevel === 'High' && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3 text-rose-600" />
                  High Risk
                </span>
              )}
            </div>

            {/* Context Metadata Chips */}
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap text-xs text-neutral-500 font-medium">
              <div className="inline-flex items-center gap-1.5 bg-neutral-50 px-2.5 py-1 rounded-lg border border-neutral-100">
                <User className="w-3.5 h-3.5 text-neutral-400" />
                <span className="text-neutral-400">Supervisor:</span>
                <span className="font-semibold text-neutral-800">{project.supervisorId?.name || 'Unassigned'}</span>
              </div>
              <div className="inline-flex items-center gap-1.5 bg-neutral-50 px-2.5 py-1 rounded-lg border border-neutral-100">
                <Building className="w-3.5 h-3.5 text-neutral-400" />
                <span className="text-neutral-400">Client:</span>
                <span className="font-semibold text-neutral-800">{project.customerId?.name || 'Client'}</span>
                {project.customerId?.phone && (
                  <a
                    href={`tel:${project.customerId.phone}`}
                    className="text-neutral-400 hover:text-neutral-700 ml-0.5"
                    title={`Call ${project.customerId.phone}`}
                  >
                    <Phone className="w-3 h-3" />
                  </a>
                )}
              </div>
              <div className="inline-flex items-center gap-1.5 bg-neutral-50 px-2.5 py-1 rounded-lg border border-neutral-100">
                <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                <span className="font-semibold text-neutral-800">{project.siteAddress?.area || 'Trichy'}</span>
              </div>
              <div className="inline-flex items-center gap-1.5 bg-neutral-50 px-2.5 py-1 rounded-lg border border-neutral-100">
                <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                <span className="text-neutral-400">Target:</span>
                <span className="font-semibold text-neutral-800">
                  {formatDate(project.expectedEndDate || project.expectedCompletionDate)}
                </span>
              </div>
            </div>
          </div>

          {/* Right: Consolidated Action Command Cluster */}
          <div className="flex items-center gap-2.5 flex-wrap self-start lg:self-center">
            {/* 1. Primary Action Dropdown */}
            <div className="relative" ref={quickActionRef}>
              <button
                type="button"
                onClick={() => setIsQuickActionOpen(!isQuickActionOpen)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-neutral-900 text-white hover:bg-neutral-800 transition-all duration-150 shadow-sm active:scale-95 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Record Action</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isQuickActionOpen ? 'rotate-180' : ''}`} />
              </button>

              {isQuickActionOpen && (
                <div className="absolute right-0 mt-2 w-60 max-w-[calc(100vw-32px)] rounded-2xl bg-white border border-neutral-200/80 shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1.5 text-[10px] font-bold text-neutral-400 uppercase tracking-wider font-mono">
                    Site Field Actions
                  </div>

                  {hasRole('owner', 'accountant', 'supervisor') && (
                    <button
                      id="btn-receive-customer-money"
                      onClick={() => {
                        setIsQuickActionOpen(false);
                        openNewPaymentModal();
                      }}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-xs font-semibold text-neutral-700 hover:text-emerald-700 hover:bg-emerald-50 transition-colors group cursor-pointer"
                    >
                      <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                        <Coins className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-neutral-900 group-hover:text-emerald-800">Receive Payment</div>
                        <div className="text-[10px] text-neutral-400 font-normal">Customer money receipt</div>
                      </div>
                    </button>
                  )}

                  {hasRole('owner', 'supervisor', 'accountant') && (
                    <button
                      id="btn-purchase-material"
                      onClick={() => {
                        setIsQuickActionOpen(false);
                        openNewMaterialModal();
                      }}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-xs font-semibold text-neutral-700 hover:text-indigo-700 hover:bg-indigo-50 transition-colors group cursor-pointer"
                    >
                      <div className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                        <Package className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-neutral-900 group-hover:text-indigo-800">Purchase Material</div>
                        <div className="text-[10px] text-neutral-400 font-normal">Paint, primer, putty batch</div>
                      </div>
                    </button>
                  )}

                  {hasRole('owner', 'supervisor') && (
                    <button
                      id="btn-log-daily-worker"
                      onClick={() => {
                        setIsQuickActionOpen(false);
                        openNewWorkerAttendanceModal();
                      }}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-xs font-semibold text-neutral-700 hover:text-blue-700 hover:bg-blue-50 transition-colors group cursor-pointer"
                    >
                      <div className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                        <Users className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-neutral-900 group-hover:text-blue-800">Log Daily Worker</div>
                        <div className="text-[10px] text-neutral-400 font-normal">Shift roster & wages</div>
                      </div>
                    </button>
                  )}

                  {hasRole('owner', 'supervisor', 'accountant') && (
                    <button
                      id="btn-quick-expense"
                      onClick={() => {
                        setIsQuickActionOpen(false);
                        openNewExpenseModal();
                      }}
                      className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-xs font-semibold text-neutral-700 hover:text-amber-700 hover:bg-amber-50 transition-colors group cursor-pointer"
                    >
                      <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                        <Receipt className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-neutral-900 group-hover:text-amber-800">Record Site Expense</div>
                        <div className="text-[10px] text-neutral-400 font-normal">Scaffold, fuel, tea & food</div>
                      </div>
                    </button>
                  )}

                  <div className="my-1 border-t border-neutral-100" />

                  <Link
                    to={`/daily-reports?action=new&projectId=${project._id}`}
                    onClick={() => setIsQuickActionOpen(false)}
                    className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-xs font-semibold text-neutral-700 hover:text-neutral-900 hover:bg-neutral-50 transition-colors group"
                  >
                    <div className="w-7 h-7 rounded-lg bg-neutral-100 text-neutral-700 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-neutral-900">Daily Work Report</div>
                      <div className="text-[10px] text-neutral-400 font-normal">Log coat progress & photos</div>
                    </div>
                  </Link>
                </div>
              )}
            </div>

            {/* 2. Progress Stage Button */}
            {hasRole('owner', 'supervisor') && (
              <button
                type="button"
                onClick={() => {
                  setProgressForm({
                    progressPercentage: currentProgress,
                    status: project.status,
                    notes: project.notes || '',
                  });
                  setIsProgressModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-neutral-100 text-neutral-800 hover:bg-neutral-200 transition-colors cursor-pointer"
                title="Click to update execution stage"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-neutral-600" />
                <span>Stage: {currentProgress}%</span>
              </button>
            )}

            {/* 3. Share Live Pass (WhatsApp) */}
            <button
              type="button"
              onClick={() => {
                const url = `${window.location.origin}/portal/${project.clientPortalToken || project._id}`;
                const clean = (project.customerId?.phone || '').replace(/[^\d]/g, '');
                const phone = clean.length === 10 ? '91' + clean : clean;
                const text = `🎨 *Trichy Royal Painting Contractors — Live Homeowner Pass*\n\nVanakkam ${project.customerId?.name || 'Homeowner'},\nTrack daily painting progress, photo logs, and milestone stages for your property in ${project.siteAddress?.area || 'Trichy'}:\n🔗 *Live Pass:* ${url}\n\nNo login required!`;
                window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 transition-colors cursor-pointer"
              title="Share live pass directly with homeowner on WhatsApp"
            >
              <Share2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Share Pass</span>
            </button>

            {/* 3b. Official Workmanship Warranty Certificate */}
            <button
              type="button"
              onClick={() => setIsWarrantyModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold bg-amber-50 text-amber-900 border border-amber-300 hover:bg-amber-100 transition-colors cursor-pointer"
              title="Generate Official Durability Warranty Certificate"
            >
              <Award className="w-3.5 h-3.5 text-amber-600" />
              <span>Warranty Certificate</span>
            </button>

            {/* 4. More Options Dropdown (...) */}
            <div className="relative" ref={moreMenuRef}>
              <button
                type="button"
                onClick={() => setIsMoreMenuOpen(!isMoreMenuOpen)}
                className="p-2 rounded-full border border-neutral-200 hover:bg-neutral-100 text-neutral-700 transition-colors cursor-pointer"
                title="More project actions"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>

              {isMoreMenuOpen && (
                <div className="absolute right-0 mt-2 w-52 max-w-[calc(100vw-32px)] rounded-2xl bg-white border border-neutral-200/80 shadow-xl py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <a
                    href={`/portal/${project.clientPortalToken || project._id}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setIsMoreMenuOpen(false)}
                    className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-neutral-500" />
                    <span>Open Client Pass</span>
                  </a>

                  {hasRole('owner', 'supervisor') && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMoreMenuOpen(false);
                        setIsEditModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-neutral-700 hover:bg-neutral-50 hover:text-neutral-900 transition-colors text-left cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-neutral-500" />
                      <span>Edit Contract Terms</span>
                    </button>
                  )}

                  {hasRole('owner', 'supervisor') && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsMoreMenuOpen(false);
                        setIsDelayModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-amber-700 hover:bg-amber-50 transition-colors text-left cursor-pointer"
                    >
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      <span>Log Delay Mitigation</span>
                    </button>
                  )}

                  {hasRole('owner') && (
                    <>
                      <div className="my-1 border-t border-neutral-100" />
                      <button
                        type="button"
                        onClick={() => {
                          setIsMoreMenuOpen(false);
                          handleDeleteProject();
                        }}
                        disabled={isDeletingProject}
                        className="w-full flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors text-left cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                        <span>Delete Contract</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Executive Project Command Bento Hub */}
      <div className="bg-white rounded-3xl border border-neutral-100/90 shadow-card-clean p-6 sm:p-7 space-y-6">
        {/* Upper Track: Milestone Execution Velocity & Quick Advance */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-xs font-bold text-neutral-900 uppercase tracking-wider font-mono">
                Site Execution Progress
              </span>
              <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                {currentProgress}% Completed
              </span>
            </div>

            {/* Quick Set Advance Pills */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[11px] font-semibold text-neutral-400 mr-1">Quick Set:</span>
              {[25, 50, 75, 100].map((pct) => (
                <button
                  key={pct}
                  onClick={() => handleQuickProgressUpdate(pct)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    currentProgress === pct
                      ? 'bg-neutral-900 text-white shadow-xs font-bold'
                      : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-700'
                  }`}
                >
                  {pct}%
                </button>
              ))}
              <Button
                variant="outline"
                size="xs"
                icon={SlidersHorizontal}
                onClick={() => {
                  setProgressForm({
                    progressPercentage: currentProgress,
                    status: project.status,
                    notes: project.notes || '',
                  });
                  setIsProgressModalOpen(true);
                }}
              >
                Custom
              </Button>
            </div>
          </div>

          {/* Progress Bar Track */}
          <div className="w-full bg-neutral-100 rounded-full h-3.5 overflow-hidden p-0.5 border border-neutral-200/50">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                project.status === 'Delayed'
                  ? 'bg-rose-500'
                  : currentProgress >= 100
                  ? 'bg-emerald-500'
                  : 'bg-gradient-to-r from-amber-400 via-emerald-400 to-emerald-600'
              }`}
              style={{ width: `${Math.min(100, Math.max(2, currentProgress))}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-neutral-400 font-mono">
            <span>Start: {formatDate(project.startDate)}</span>
            <span>Target: {formatDate(project.expectedEndDate || project.expectedCompletionDate)}</span>
          </div>

          {project.status === 'Delayed' && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-rose-800 font-medium">
                <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
                <span>Site execution delayed: <strong>{project.delayReason || 'Mitigation required'}</strong></span>
              </div>
              <button
                type="button"
                onClick={() => setIsDelayModalOpen(true)}
                className="px-3 py-1 bg-white border border-rose-300 text-rose-700 hover:bg-rose-100 rounded-full font-bold text-xs transition-colors shrink-0 cursor-pointer"
              >
                Resolve Delay
              </button>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="border-t border-neutral-100" />

        {/* Lower Bento Grid: 4 Core Financial & Margin Command Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Contract Revenue */}
          <div className="bg-neutral-50/70 rounded-2xl p-4 sm:p-5 border border-neutral-100 hover:border-neutral-200 transition-all duration-200 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-neutral-500 leading-normal">Agreed Contract Value</span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100 shrink-0">
                  Zero Tax
                </span>
              </div>
              <div className="text-2xl font-extrabold text-neutral-900 tracking-tight my-2 font-sans">
                {formatINR(contractValue)}
              </div>
            </div>
            <div className="text-[11px] text-neutral-400 font-medium pt-2 border-t border-neutral-100">
              Contract #{project.projectNumber} • Net agreed
            </div>
          </div>

          {/* Card 2: Customer Collections */}
          <div
            onClick={() => setActiveTab('payments')}
            className="bg-neutral-50/70 rounded-2xl p-4 sm:p-5 border border-neutral-100 hover:border-emerald-200 hover:bg-emerald-50/30 transition-all duration-200 cursor-pointer flex flex-col justify-between group"
            title="Click to view Customer Payments & Receipts ledger"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-neutral-500 group-hover:text-emerald-800 transition-colors leading-normal">
                  Customer Collections
                </span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full shrink-0">
                  {collectionPercentage}% Paid
                </span>
              </div>
              <div className="text-2xl font-extrabold text-emerald-600 tracking-tight my-2 font-sans">
                {formatINR(totalCollected)}
              </div>
            </div>
            <div className="text-[11px] font-semibold text-amber-700 group-hover:text-amber-800 transition-colors pt-2 border-t border-neutral-100 flex items-center justify-between">
              <span>Pending: {formatINR(pendingCustomerPayment)}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-amber-700 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 3: Total Direct Site Cost */}
          <div
            onClick={() => setActiveTab('pnl')}
            className="bg-neutral-50/70 rounded-2xl p-4 sm:p-5 border border-neutral-100 hover:border-neutral-200 hover:bg-neutral-100/50 transition-all duration-200 cursor-pointer flex flex-col justify-between group"
            title="Click to view full P&L Statement and Cost breakdown"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-neutral-500 group-hover:text-neutral-900 transition-colors leading-normal">
                  Direct Site Costs
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                  pnl.isOverBudget
                    ? 'text-rose-700 bg-rose-50 border-rose-200'
                    : 'text-neutral-700 bg-neutral-100 border-neutral-200'
                }`}>
                  {pnl.isOverBudget ? 'Over Budget' : 'Within Budget'}
                </span>
              </div>
              <div className="text-2xl font-extrabold text-neutral-900 tracking-tight my-2 font-sans">
                {formatINR(pnl.totalDirectCost)}
              </div>
            </div>
            <div className="text-[11px] text-neutral-500 font-medium pt-2 border-t border-neutral-100 flex items-center justify-between">
              <span>Mat: {formatINR(pnl.breakdown?.materialCost || 0)} • Lab: {formatINR(pnl.breakdown?.laborCost || 0)}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-neutral-700 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Card 4: Gross Profit & Margin Yield */}
          <div
            onClick={() => setActiveTab('pnl')}
            className="bg-neutral-50/70 rounded-2xl p-4 sm:p-5 border border-neutral-100 hover:border-emerald-200 hover:bg-emerald-50/30 transition-all duration-200 cursor-pointer flex flex-col justify-between group"
            title="Click to view Margin Analysis"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-neutral-500 group-hover:text-emerald-800 transition-colors leading-normal">
                  Estimated Gross Profit
                </span>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
                  {pnl.grossMarginPercentage}% Margin
                </span>
              </div>
              <div className="text-2xl font-extrabold text-emerald-600 tracking-tight my-2 font-sans">
                {formatINR(pnl.grossProfit)}
              </div>
            </div>
            <div className="text-[11px] font-semibold text-emerald-700 group-hover:text-emerald-800 transition-colors pt-2 border-t border-neutral-100 flex items-center justify-between">
              <span>{pnl.grossProfit >= 0 ? '✓ Profitable Yield' : '⚠ Negative Margin'}</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-neutral-400 group-hover:text-emerald-700 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        </div>
      </div>

      {/* 5. Tabs Navigation */}
      <div>
        <Tabs
          tabs={[
            { id: 'overview', label: 'Milestones & Tasks', icon: CheckCircle2 },
            {
              id: 'workers',
              label: 'Daily Site Workers & Wages',
              badge: attendances.length,
              icon: Users,
            },
            {
              id: 'payments',
              label: 'Customer Payments & Pending',
              badge: customerPayments.length,
              icon: Coins,
            },
            {
              id: 'materials',
              label: 'Material Purchases & Stock',
              badge: materialMovements.length,
              icon: Package,
            },
            {
              id: 'pnl',
              label: 'Accurate P&L & Financials',
              icon: TrendingUp,
            },
            {
              id: 'expenses',
              label: 'Site Expense Vouchers',
              badge: expenses.length,
              icon: Receipt,
            },
            {
              id: 'reports',
              label: 'Daily Progress Reports',
              badge: dailyReports.length,
              icon: CalendarCheck2,
            },
            {
              id: 'invoices',
              label: 'Milestone Invoices',
              badge: invoices.length,
              icon: CreditCard,
            },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        {/* Tab 1: Overview & Checklist */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-5">
              {/* Quality Checklist */}
              <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean p-6">
                <div className="flex items-center justify-between pb-3.5 border-b border-neutral-100 mb-4">
                  <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wide">
                    Surface Preparation & Handover Quality Inspection Checklist
                  </h3>
                  <span className="text-[11px] text-neutral-400 font-semibold">
                    {(project.completionChecklist || []).filter((t) => t.isCompleted).length} of {(project.completionChecklist || []).length} done
                  </span>
                </div>

                <div className="space-y-2.5">
                  {(project.completionChecklist || []).length === 0 ? (
                    <p className="text-xs text-neutral-400 py-6 text-center">
                      No quality inspection tasks yet. Add standard items below.
                    </p>
                  ) : (
                    (project.completionChecklist || []).map((task, idx) => (
                      <div
                        key={idx}
                        onClick={() => handleChecklistToggle(idx)}
                        className={`p-3.5 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                          task.isCompleted
                            ? 'bg-[#f0fdf4] border-[#dcfce7] text-[#15803d]'
                            : 'bg-neutral-50/70 border-neutral-200/70 text-neutral-800 hover:bg-neutral-100/80'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                              task.isCompleted
                                ? 'bg-emerald-600 border-emerald-600 text-white'
                                : 'border-neutral-300 bg-white'
                            }`}
                          >
                            {task.isCompleted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>
                          <span
                            className={`text-xs ${
                              task.isCompleted ? 'line-through text-neutral-400 font-medium' : 'font-semibold text-neutral-800'
                            }`}
                          >
                            {task.task || task.taskName}
                          </span>
                        </div>
                        {task.completedAt && (
                          <span className="text-[10px] text-emerald-700 font-semibold">
                            Completed {formatDate(task.completedAt)}
                          </span>
                        )}
                      </div>
                    ))
                  )}
                </div>

                {/* Add Task Form */}
                <form onSubmit={handleAddTask} className="mt-5 flex items-center gap-2.5">
                  <input
                    type="text"
                    placeholder="e.g. Inspect primer coat for surface pinholes and moisture..."
                    value={newTaskText}
                    onChange={(e) => setNewTaskText(e.target.value)}
                    className="flex-1 text-xs rounded-full border border-neutral-200 px-4 py-2.5 bg-neutral-50/60 focus:bg-white text-neutral-800 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
                  />
                  <Button type="submit" variant="primary" size="sm" icon={Plus}>
                    Add Task
                  </Button>
                </form>
              </div>
            </div>

            {/* Right: Site and Supervisor Details */}
            <div className="space-y-5">
              <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean p-6 text-xs space-y-4">
                <h3 className="font-bold text-neutral-900 uppercase tracking-wide border-b border-neutral-100 pb-2.5">
                  Contract & Site Assignment
                </h3>

                <div>
                  <p className="text-neutral-400 text-[11px] font-medium">Client Profile</p>
                  <p className="font-bold text-neutral-900 text-sm mt-0.5">
                    {project.customerId?.name || 'Customer'}
                  </p>
                  <p className="text-neutral-500 mt-0.5 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-neutral-400" />
                    <span>{formatPhone(project.customerId?.phone)}</span>
                  </p>
                </div>

                <div>
                  <p className="text-neutral-400 text-[11px] font-medium">Assigned Site Supervisor</p>
                  <p className="font-bold text-neutral-800 mt-0.5">
                    {project.supervisorId?.name || 'Unassigned'}
                  </p>
                  <p className="text-neutral-500">{project.supervisorId?.phone}</p>
                </div>

                <div>
                  <p className="text-neutral-400 text-[11px] font-medium">Site Address</p>
                  <p className="font-semibold text-neutral-800 mt-0.5">
                    {project.siteAddress?.street ? `${project.siteAddress.street}, ` : ''}
                    {project.siteAddress?.area || 'Trichy'}
                  </p>
                </div>

                {project.notes && (
                  <div className="p-3.5 rounded-2xl bg-neutral-50 border border-neutral-100 text-neutral-600">
                    <span className="font-bold text-neutral-800">Site Notes: </span>
                    {project.notes}
                  </div>
                )}
              </div>
            </div>

            {/* Asian Paints SmartCare Pre-Painting Moisture Meter Log */}
            <div className="lg:col-span-3">
              <MoistureMeterLogSection
                project={project}
                onProjectUpdated={fetchProjectDetails}
              />
            </div>
          </div>
        )}

        {/* Tab: Daily Site Workers & Wages */}
        {activeTab === 'workers' && (
          <div className="space-y-4">
            {/* Summary 4-Metrics Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
                <p className="text-xs font-medium text-neutral-500">Daywise Site Labour Cost</p>
                <p className="text-2xl font-extrabold text-amber-600 mt-2">
                  {formatINR(pnl.breakdown?.laborCost || 0)}
                </p>
                <p className="text-[11px] text-neutral-400 font-medium mt-1">
                  {attendances.length} shift(s) computed for this site
                </p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
                <p className="text-xs font-medium text-neutral-500">Total Shifts Logged</p>
                <p className="text-2xl font-extrabold text-neutral-900 mt-2">
                  {attendances.length}
                </p>
                <p className="text-[11px] text-neutral-500 font-medium mt-1">
                  {attendances.filter((a) => a.status === 'Present').length} Full Days • {attendances.filter((a) => a.status === 'Half Day').length} Half Days
                </p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
                <p className="text-xs font-medium text-neutral-500">Total Crew Hours Worked</p>
                <p className="text-2xl font-extrabold text-indigo-600 mt-2">
                  {attendances.reduce((sum, a) => sum + (a.hoursWorked || 8), 0)} hrs
                </p>
                <p className="text-[11px] text-neutral-400 font-medium mt-1">
                  On-site painting & surface prep
                </p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
                <p className="text-xs font-medium text-neutral-500">Profit Deduction</p>
                <p className="text-2xl font-extrabold text-rose-600 mt-2">
                  −{formatINR(pnl.breakdown?.laborCost || 0)}
                </p>
                <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                  Subtracted from Contract Value
                </p>
              </div>
            </div>

            {/* Explanatory Banner */}
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-amber-950">
                    Daywise Labour Cost & Site Profitability Tracking
                  </p>
                  <p className="text-amber-900/80 text-[11px] mt-0.5">
                    Log each painter and helper who works on this site. Daywise wages are automatically aggregated into <strong>Total Site Labour Cost ({formatINR(pnl.breakdown?.laborCost || 0)})</strong> and deducted alongside material expenses to calculate your exact site Gross Profit (<strong>{formatINR(pnl.grossProfit)}</strong>).
                  </p>
                </div>
              </div>
              {hasRole('owner', 'supervisor') && (
                <Button
                  variant="primary"
                  size="sm"
                  icon={Plus}
                  onClick={openNewWorkerAttendanceModal}
                  className="shrink-0"
                >
                  + Log Daily Worker
                </Button>
              )}
            </div>

            {/* Worker Shifts DataTable */}
            <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean overflow-hidden">
              <div className="p-5 border-b border-neutral-100 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider">
                    Site Worker Attendance & Wage Ledger ({attendances.length})
                  </h3>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Daily records of painters, helpers, hours worked, and calculated wage cost for this site.
                  </p>
                </div>
                {hasRole('owner', 'supervisor') && (
                  <Button
                    variant="outline"
                    size="xs"
                    icon={Plus}
                    onClick={openNewWorkerAttendanceModal}
                  >
                    Add Worker Shift
                  </Button>
                )}
              </div>

              <DataTable
                data={attendances}
                emptyMessage="No worker attendance logged for this site yet. Log daywise crew attendance to calculate site labor cost and track profit margins."
                emptyAction={
                  hasRole('owner', 'supervisor') && (
                    <Button variant="primary" size="sm" icon={Plus} onClick={openNewWorkerAttendanceModal}>
                      + Log First Worker Shift
                    </Button>
                  )
                }
                columns={[
                  {
                    header: 'Date & Day',
                    render: (att) => (
                      <div>
                        <span className="font-bold text-neutral-900">{formatDate(att.date)}</span>
                        <span className="text-[10px] text-neutral-400 block font-mono">
                          {new Date(att.date).toLocaleDateString('en-IN', { weekday: 'short' })}
                        </span>
                      </div>
                    ),
                  },
                  {
                    header: 'Worker Name & Trade',
                    render: (att) => (
                      <div>
                        <div className="font-bold text-neutral-900 flex items-center gap-1.5">
                          <span>{att.workerId?.name || 'Worker'}</span>
                        </div>
                        <div className="text-[11px] text-neutral-400 flex items-center gap-2 mt-0.5">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-neutral-100 text-neutral-700">
                            {att.workerId?.trade || 'Master Painter'}
                          </span>
                          {att.workerId?.phone && (
                            <span className="text-neutral-400">{formatPhone(att.workerId.phone)}</span>
                          )}
                        </div>
                      </div>
                    ),
                  },
                  {
                    header: 'Shift Status',
                    render: (att) => {
                      const isPresent = att.status === 'Present';
                      const isHalf = att.status === 'Half Day';
                      const isOvertime = att.status === 'Overtime';
                      return (
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            isPresent
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-300/40'
                              : isHalf
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : isOvertime
                              ? 'bg-purple-50 text-purple-800 border border-purple-200'
                              : 'bg-rose-50 text-rose-800 border border-rose-200'
                          }`}
                        >
                          {att.status || 'Present'}
                        </span>
                      );
                    },
                  },
                  {
                    header: 'Hours & Shift Timing',
                    render: (att) => (
                      <div className="text-xs">
                        <span className="font-bold text-neutral-800">
                          {att.hoursWorked || 8} hrs
                        </span>
                        <span className="text-neutral-400 text-[11px] block">
                          {att.checkInTime || '08:30 AM'} – {att.checkOutTime || '05:30 PM'}
                        </span>
                      </div>
                    ),
                  },
                  {
                    header: 'Daily Wage Rate',
                    align: 'right',
                    render: (att) => (
                      <div className="text-xs font-semibold text-neutral-700">
                        {formatINR(att.dailyWage || att.workerId?.dailyWage || 0)}
                        <span className="text-[10px] text-neutral-400 block font-normal">/ day</span>
                      </div>
                    ),
                  },
                  {
                    header: "Day's Labour Cost",
                    align: 'right',
                    render: (att) => {
                      const wage = att.dailyWage || att.workerId?.dailyWage || 0;
                      let cost = wage;
                      if (att.status === 'Half Day') cost = wage * 0.5;
                      else if (['Absent', 'Leave'].includes(att.status)) cost = 0;
                      if ((att.hoursWorked || 8) > 8) cost += ((att.hoursWorked || 8) - 8) * (wage / 8);
                      return (
                        <div className="text-right">
                          <span className="font-extrabold text-sm text-amber-600 block">
                            {formatINR(cost)}
                          </span>
                          <span className="text-[10px] text-neutral-400">
                            {att.status === 'Half Day' ? '0.5x wage' : (att.hoursWorked || 8) > 8 ? `incl. OT` : 'Full Shift'}
                          </span>
                        </div>
                      );
                    },
                  },
                  {
                    header: 'Task / Notes',
                    render: (att) => (
                      <span className="text-xs text-neutral-600">
                        {att.notes || '—'}
                      </span>
                    ),
                  },
                  {
                    header: 'Actions',
                    align: 'center',
                    render: (att) =>
                      hasRole('owner', 'supervisor') && (
                        <button
                          type="button"
                          onClick={() => handleDeleteWorkerAttendance(att._id)}
                          className="p-1.5 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Delete Worker Attendance Shift"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ),
                  },
                ]}
              />
            </div>
          </div>
        )}

        {/* Tab: Customer Payments & Pending */}
        {activeTab === 'payments' && (
          <div className="space-y-4">
            {/* Summary 4-Metrics Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
                <p className="text-xs font-medium text-neutral-500">Agreed Contract Value</p>
                <p className="text-2xl font-extrabold text-neutral-900 mt-2">
                  {formatINR(contractValue)}
                </p>
                <p className="text-[11px] text-neutral-400 font-medium mt-1">
                  Sanctioned site contract revenue
                </p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
                <p className="text-xs font-medium text-neutral-500">Customer Money Received</p>
                <p className="text-2xl font-extrabold text-emerald-600 mt-2">
                  {formatINR(totalCollected)}
                </p>
                <p className="text-[11px] text-emerald-700 font-bold mt-1">
                  {collectionPercentage}% of contract collected
                </p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
                <p className="text-xs font-medium text-neutral-500">Pending Customer Payment</p>
                <p className="text-2xl font-extrabold text-amber-600 mt-2">
                  {formatINR(pendingCustomerPayment)}
                </p>
                <p className="text-[11px] text-amber-700 font-semibold mt-1">
                  {contractValue > 0 ? (100 - collectionPercentage).toFixed(1) : 0}% balance outstanding
                </p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
                <p className="text-xs font-medium text-neutral-500">Realized Cash Profit</p>
                <p className={`text-2xl font-extrabold mt-2 ${pnl.realizedProfit >= 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {formatINR(pnl.realizedProfit)}
                </p>
                <p className="text-[11px] text-neutral-500 font-medium mt-1">
                  Collected ({formatINR(totalCollected)}) − Costs ({formatINR(pnl.totalDirectCost)})
                </p>
              </div>
            </div>

            {/* Collection Progress Bar */}
            <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-bold text-neutral-900 uppercase tracking-wide">
                    Customer Payment Collection Progress
                  </h4>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    {formatINR(totalCollected)} collected out of {formatINR(contractValue)} contract total
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-black text-emerald-600">
                    {collectionPercentage}%
                  </span>
                  <span className="text-xs text-neutral-500 font-semibold ml-1.5">
                    ({formatINR(pendingCustomerPayment)} pending)
                  </span>
                </div>
              </div>
              <div className="w-full bg-neutral-100 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, collectionPercentage)}%` }}
                />
              </div>
            </div>

            {/* Explanatory Banner */}
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <Coins className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-emerald-950">
                    Customer Money Given & Pending Payment Tracker
                  </p>
                  <p className="text-emerald-900/80 text-[11px] mt-0.5">
                    Record each payment received from the customer (via Cash, UPI, Bank Transfer, or Cheque). The system instantly updates the <strong>Pending Customer Payment ({formatINR(pendingCustomerPayment)})</strong> and computes your actual <strong>Realized Cash Profit ({formatINR(pnl.realizedProfit)})</strong> in hand.
                  </p>
                </div>
              </div>
              {hasRole('owner', 'accountant', 'supervisor') && (
                <Button
                  variant="primary"
                  size="sm"
                  icon={Coins}
                  onClick={openNewPaymentModal}
                  className="shrink-0"
                >
                  + Receive Money
                </Button>
              )}
            </div>

            {/* Customer Receipts DataTable */}
            <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean overflow-hidden">
              <div className="p-5 border-b border-neutral-100 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider">
                    Customer Payment Receipts Ledger ({customerPayments.length})
                  </h3>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Official ledger of all customer funds credited towards this contract.
                  </p>
                </div>
                {hasRole('owner', 'accountant', 'supervisor') && (
                  <Button
                    variant="outline"
                    size="xs"
                    icon={Coins}
                    onClick={openNewPaymentModal}
                  >
                    Receive Payment
                  </Button>
                )}
              </div>

              <DataTable
                data={customerPayments}
                emptyMessage="No customer payments recorded yet. Click '+ Receive Money' to record customer payment inflows and update pending balances."
                emptyAction={
                  hasRole('owner', 'accountant', 'supervisor') && (
                    <Button variant="primary" size="sm" icon={Coins} onClick={openNewPaymentModal}>
                      + Record First Payment
                    </Button>
                  )
                }
                columns={[
                  {
                    header: 'Receipt #',
                    render: (p) => (
                      <span className="font-mono text-xs font-bold text-neutral-800 bg-neutral-100 px-2.5 py-1 rounded-md">
                        {p.paymentNumber || 'RCPT'}
                      </span>
                    ),
                  },
                  {
                    header: 'Payment Date',
                    render: (p) => (
                      <div>
                        <span className="font-bold text-neutral-900">{formatDate(p.date)}</span>
                        <span className="text-[10px] text-neutral-400 block">
                          {formatDateTime(p.createdAt || p.date)}
                        </span>
                      </div>
                    ),
                  },
                  {
                    header: 'Amount Received',
                    align: 'right',
                    render: (p) => (
                      <span className="font-black text-base text-emerald-600">
                        {formatINR(p.amount)}
                      </span>
                    ),
                  },
                  {
                    header: 'Payment Method',
                    render: (p) => (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-neutral-100 text-neutral-800 border border-neutral-200">
                        {p.paymentMethod || 'UPI / GPay'}
                      </span>
                    ),
                  },
                  {
                    header: 'Transaction / UTR #',
                    render: (p) => (
                      <span className="font-mono text-xs text-neutral-600">
                        {p.transactionReference || '—'}
                      </span>
                    ),
                  },
                  {
                    header: 'Milestone / Notes',
                    render: (p) => (
                      <div className="text-xs">
                        <span className="font-medium text-neutral-800 block">
                          {p.notes || 'Customer milestone advance'}
                        </span>
                        {p.invoiceId && (
                          <span className="text-[10px] text-indigo-600 font-semibold block mt-0.5">
                            Linked to Invoice #{p.invoiceId.invoiceNumber || ''}
                          </span>
                        )}
                      </div>
                    ),
                  },
                  {
                    header: 'Verification Status',
                    align: 'center',
                    render: () => (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-300/40">
                        ✓ Verified & Credited
                      </span>
                    ),
                  },
                  {
                    header: 'Actions',
                    align: 'center',
                    render: (p) =>
                      hasRole('owner', 'accountant') && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCustomerPayment(p._id)}
                          className="p-1.5 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                          title="Remove Customer Payment Record"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ),
                  },
                ]}
              />
            </div>
          </div>
        )}

        {/* Tab 2: Material Purchases & Site Dispatches */}
        {activeTab === 'materials' && (
          <div className="space-y-4">
            {/* Theoretical vs. Actual Consumption Yield Tracker */}
            <MaterialYieldVarianceTracker
              materialMovements={materialMovements}
              totalSqFt={project.totalAreaSqFt || (project.agreedAmount ? Math.round(project.agreedAmount / 35) : 2200)}
              projectAgreedAmount={project.agreedAmount}
              projectName={project.title}
              supervisorName={project.supervisorId?.name || 'Site Supervisor'}
              supervisorPhone={project.supervisorId?.phone || ''}
            />

            {/* Summary Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-neutral-100/90 shadow-card-clean">
              <div>
                <p className="text-xs font-bold text-neutral-800">
                  Total Site Material Purchases & Consumption:{' '}
                  <span className="text-indigo-600 font-extrabold text-base sm:text-lg ml-1">
                    {formatINR(pnl.breakdown?.materialCost || 0)}
                  </span>
                </p>
                <p className="text-[11px] text-neutral-400 mt-0.5">
                  {materialMovements.length} material item(s) logged (direct store purchases & warehouse allocations) for this project.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  icon={Package}
                  onClick={openNewMaterialModal}
                >
                  + Record Site Material Purchase
                </Button>
              </div>
            </div>

            {/* Material Movements Table */}
            <DataTable
              columns={[
                {
                  header: 'Material Item / SKU',
                  render: (m) => (
                    <div>
                      <div className="font-bold text-neutral-900 flex items-center gap-1.5">
                        <span>{m.materialId?.name || m.customItemName || 'Material Item'}</span>
                      </div>
                      <div className="text-[11px] text-neutral-400 flex items-center gap-2 mt-0.5">
                        <span className="font-mono text-[10px] bg-neutral-100 px-1.5 py-0.5 rounded text-neutral-600">
                          {m.materialId?.sku || 'SITE-SPECIFIC'}
                        </span>
                        <span>{m.materialId?.brand || m.materialId?.category || 'Asian Paints'}</span>
                      </div>
                    </div>
                  ),
                },
                {
                  header: 'Purchase / Allocation Type',
                  render: (m) => {
                    const isPurchase = m.movementType === 'Purchase';
                    const isReturn = m.movementType === 'Return from Project';
                    return (
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          isReturn
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : isPurchase
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-300/40'
                            : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                        }`}
                      >
                        {isReturn
                          ? '↺ Site Return'
                          : isPurchase
                          ? '✓ Direct Store Purchase'
                          : '📦 Central Godown Dispatch'}
                      </span>
                    );
                  },
                },
                {
                  header: 'Quantity & Unit Rate',
                  render: (m) => (
                    <div className="text-xs">
                      <span className="font-bold text-neutral-800">
                        {m.quantity} {m.materialId?.unit || 'Units'}
                      </span>
                      <span className="text-neutral-400 text-[11px] block">
                        @ {formatINR(m.unitPrice)} / {m.materialId?.unit || 'Unit'}
                      </span>
                    </div>
                  ),
                },
                {
                  header: 'Total Cost',
                  align: 'right',
                  render: (m) => (
                    <span
                      className={`font-extrabold text-sm ${
                        m.movementType === 'Return from Project' ? 'text-amber-600' : 'text-neutral-900'
                      }`}
                    >
                      {m.movementType === 'Return from Project' ? '-' : ''}
                      {formatINR(m.totalCost)}
                    </span>
                  ),
                },
                {
                  header: 'Supplier / Bill #',
                  render: (m) => (
                    <div className="text-xs">
                      <span className="font-medium text-neutral-700">
                        {m.supplierId?.name || (m.movementType === 'Issue to Project' ? 'Trichy Central Godown' : 'Store Vendor')}
                      </span>
                      {m.billNumber && (
                        <span className="text-neutral-400 text-[11px] block font-mono">
                          Bill: {m.billNumber}
                        </span>
                      )}
                    </div>
                  ),
                },
                {
                  header: 'Date & Mode',
                  render: (m) => (
                    <div className="text-xs">
                      <span className="text-neutral-600">{formatDate(m.movementDate || m.createdAt)}</span>
                      {m.paymentMethod && (
                        <span className="text-[10px] text-neutral-400 block">{m.paymentMethod}</span>
                      )}
                    </div>
                  ),
                },
                {
                  header: 'Actions',
                  align: 'right',
                  render: (m) => (
                    <button
                      onClick={() =>
                        handleDeleteMaterial(
                          m._id,
                          m.materialId?.name || m.customItemName || 'Material Item'
                        )
                      }
                      className="p-1.5 rounded-full text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Remove Material Allocation"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  ),
                },
              ]}
              data={materialMovements}
              emptyMessage="No material purchases or warehouse issues logged specifically for this site yet. Click '+ Record Site Material Purchase' to add paints, primers, putty, or consumables."
            />
          </div>
        )}

        {/* Tab 3: Accurate P&L Statement & Financial Ledger */}
        {activeTab === 'pnl' && (
          <div className="space-y-6">
            {/* Executive Summary 4 Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
                <p className="text-xs font-medium text-neutral-500">Agreed Contract Revenue</p>
                <p className="text-2xl font-extrabold text-neutral-900 mt-2">
                  {formatINR(pnl.agreedRevenue)}
                </p>
                <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                  100% Contract Revenue Baseline
                </p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
                <p className="text-xs font-medium text-neutral-500">Total Direct Site Cost</p>
                <p className="text-2xl font-extrabold text-rose-600 mt-2">
                  {formatINR(pnl.totalDirectCost)}
                </p>
                <p className="text-[11px] text-neutral-500 font-medium mt-1">
                  {pnl.agreedRevenue > 0
                    ? `${((pnl.totalDirectCost / pnl.agreedRevenue) * 100).toFixed(1)}% of Revenue`
                    : 'Direct Cost'}
                </p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
                <p className="text-xs font-medium text-neutral-500">Estimated Gross Profit</p>
                <p className="text-2xl font-extrabold text-emerald-600 mt-2">
                  {formatINR(pnl.grossProfit)}
                </p>
                <p className="text-[11px] text-emerald-700 font-bold mt-1">
                  {pnl.grossMarginPercentage}% Gross Margin
                </p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-neutral-100 shadow-card-clean">
                <p className="text-xs font-medium text-neutral-500">Realized Cash Profit</p>
                <p className={`text-2xl font-extrabold mt-2 ${pnl.realizedProfit >= 0 ? 'text-emerald-600' : 'text-amber-600'}`}>
                  {formatINR(pnl.realizedProfit)}
                </p>
                <p className="text-[11px] text-neutral-500 font-medium mt-1">
                  Collections ({formatINR(pnl.totalCollected)}) − Direct Costs
                </p>
              </div>
            </div>

            {/* Budget Variance Card */}
            <div className={`p-5 rounded-2xl border ${
              pnl.isOverBudget ? 'bg-rose-50/70 border-rose-200' : 'bg-emerald-50/70 border-emerald-300/40'
            } flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    pnl.isOverBudget ? 'bg-rose-600 text-white' : 'bg-emerald-600 text-white'
                  }`}>
                    {pnl.isOverBudget ? '⚠ Cost Overrun Warning' : '✓ Under Budget (Healthy Margin)'}
                  </span>
                  <span className="text-xs font-bold text-neutral-800">
                    Budget: {formatINR(pnl.budgetedCost)} vs Incurred: {formatINR(pnl.totalDirectCost)}
                  </span>
                </div>
                <p className="text-xs text-neutral-600">
                  {pnl.isOverBudget
                    ? `Site execution is running ${formatINR(Math.abs(pnl.costVariance))} over the sanctioned budget.`
                    : `Site execution is saving ${formatINR(Math.abs(pnl.costVariance))} below sanctioned budget.`}
                </p>
              </div>
              <div className="text-right sm:w-48">
                <div className="text-xs font-extrabold text-neutral-800 mb-1">
                  {pnl.budgetConsumptionPercentage}% Budget Used
                </div>
                <div className="w-full bg-neutral-200/80 rounded-full h-2.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      pnl.isOverBudget ? 'bg-rose-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, pnl.budgetConsumptionPercentage)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Visual Cost Category Distribution */}
            <div className="bg-white p-6 rounded-2xl border border-neutral-100 shadow-card-clean space-y-4">
              <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider">
                Site Cost Distribution by Category
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Materials */}
                <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-100 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-neutral-700">Paint & Materials</span>
                    <span className="text-neutral-900 font-extrabold">{formatINR(pnl.breakdown?.materialCost || 0)}</span>
                  </div>
                  <div className="w-full bg-neutral-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-indigo-500 h-full rounded-full"
                      style={{
                        width: `${
                          pnl.totalDirectCost > 0
                            ? Math.round(((pnl.breakdown?.materialCost || 0) / pnl.totalDirectCost) * 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                  <div className="text-[11px] text-neutral-400">
                    {pnl.totalDirectCost > 0
                      ? `${Math.round(((pnl.breakdown?.materialCost || 0) / pnl.totalDirectCost) * 100)}% of direct costs`
                      : '0%'}
                  </div>
                </div>

                {/* Labor */}
                <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-100 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-neutral-700">Painter Wages & Labor</span>
                    <span className="text-neutral-900 font-extrabold">{formatINR(pnl.breakdown?.laborCost || 0)}</span>
                  </div>
                  <div className="w-full bg-neutral-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-amber-500 h-full rounded-full"
                      style={{
                        width: `${
                          pnl.totalDirectCost > 0
                            ? Math.round(((pnl.breakdown?.laborCost || 0) / pnl.totalDirectCost) * 100)
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                  <div className="text-[11px] text-neutral-400">
                    {pnl.totalDirectCost > 0
                      ? `${Math.round(((pnl.breakdown?.laborCost || 0) / pnl.totalDirectCost) * 100)}% of direct costs`
                      : '0%'}
                  </div>
                </div>

                {/* Equipment & Overheads */}
                <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-100 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-neutral-700">Equipment, Transport & Ops</span>
                    <span className="text-neutral-900 font-extrabold">
                      {formatINR(
                        (pnl.breakdown?.equipmentCost || 0) +
                          (pnl.breakdown?.transportCost || 0) +
                          (pnl.breakdown?.foodCost || 0) +
                          (pnl.breakdown?.miscCost || 0)
                      )}
                    </span>
                  </div>
                  <div className="w-full bg-neutral-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-indigo-500 h-full rounded-full"
                      style={{
                        width: `${
                          pnl.totalDirectCost > 0
                            ? Math.round(
                                (((pnl.breakdown?.equipmentCost || 0) +
                                  (pnl.breakdown?.transportCost || 0) +
                                  (pnl.breakdown?.foodCost || 0) +
                                  (pnl.breakdown?.miscCost || 0)) /
                                  pnl.totalDirectCost) *
                                  100
                              )
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                  <div className="text-[11px] text-neutral-400">
                    {pnl.totalDirectCost > 0
                      ? `${Math.round(
                          (((pnl.breakdown?.equipmentCost || 0) +
                            (pnl.breakdown?.transportCost || 0) +
                            (pnl.breakdown?.foodCost || 0) +
                            (pnl.breakdown?.miscCost || 0)) /
                            pnl.totalDirectCost) *
                            100
                        )}% of direct costs`
                      : '0%'}
                  </div>
                </div>
              </div>
            </div>

            {/* Comprehensive P&L Statement Ledger Table */}
            <div className="bg-white rounded-2xl border border-neutral-100/90 shadow-card-clean overflow-hidden">
              <div className="p-5 border-b border-neutral-100 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-neutral-900 uppercase tracking-wider">
                    Itemized Profit & Loss Ledger
                  </h3>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Audit-ready line-by-line financial statement for this painting contract.
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-[#18191B] border-b border-neutral-800 text-[11px] font-bold text-white uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4 text-center text-white font-bold w-14">S.No</th>
                      <th className="py-3 px-5 text-white font-bold">Financial Component</th>
                      <th className="py-3 px-5 text-white font-bold">Accounting Source</th>
                      <th className="py-3 px-5 text-white font-bold text-right">Actual Incurred / Realized</th>
                      <th className="py-3 px-5 text-white font-bold text-right">% of Revenue</th>
                      <th className="py-3 px-5 text-white font-bold text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {/* Revenue Rows */}
                    <tr className="bg-neutral-50/40 font-bold text-neutral-900">
                      <td className="py-3 px-4 text-center font-mono text-neutral-400 font-semibold text-[11px] w-14">1</td>
                      <td className="py-3 px-5">Total Contract Value (Agreed)</td>
                      <td className="py-3 px-5 font-normal text-neutral-500">Client Contract Sum</td>
                      <td className="py-3 px-5 text-right font-extrabold text-neutral-900">{formatINR(pnl.agreedRevenue)}</td>
                      <td className="py-3 px-5 text-right font-semibold">100.0%</td>
                      <td className="py-3 px-5 text-center">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-neutral-900 text-white">Baseline</span>
                      </td>
                    </tr>
                    <tr className="text-neutral-700">
                      <td className="py-2.5 px-4 text-center font-mono text-neutral-400 font-semibold text-[11px] w-14">2</td>
                      <td className="py-2.5 px-5 pl-8">Progress Invoices Issued</td>
                      <td className="py-2.5 px-5 text-neutral-500">{invoices.length} Milestone Invoice(s)</td>
                      <td className="py-2.5 px-5 text-right font-medium">{formatINR(pnl.totalInvoiced)}</td>
                      <td className="py-2.5 px-5 text-right text-neutral-400">
                        {pnl.agreedRevenue > 0 ? `${((pnl.totalInvoiced / pnl.agreedRevenue) * 100).toFixed(1)}%` : '—'}
                      </td>
                      <td className="py-2.5 px-5 text-center">
                        <span className="text-[10px] font-semibold text-neutral-500">Billed</span>
                      </td>
                    </tr>
                    <tr className="text-neutral-700">
                      <td className="py-2.5 px-4 text-center font-mono text-neutral-400 font-semibold text-[11px] w-14">3</td>
                      <td className="py-2.5 px-5 pl-8">Customer Payments Realized (Inflow)</td>
                      <td className="py-2.5 px-5 text-neutral-500">Bank / UPI Receipts</td>
                      <td className="py-2.5 px-5 text-right font-bold text-emerald-600">{formatINR(pnl.totalCollected)}</td>
                      <td className="py-2.5 px-5 text-right text-neutral-400">
                        {pnl.agreedRevenue > 0 ? `${((pnl.totalCollected / pnl.agreedRevenue) * 100).toFixed(1)}%` : '—'}
                      </td>
                      <td className="py-2.5 px-5 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">Collected</span>
                      </td>
                    </tr>

                    {/* Direct Costs Section Header */}
                    <tr className="bg-neutral-100/60 font-bold text-neutral-800 text-[11px] tracking-wide uppercase">
                      <td colSpan="6" className="py-2.5 px-5">Less: Direct Site Execution Costs</td>
                    </tr>

                    {/* Cost 1: Materials */}
                    <tr className="text-neutral-800 hover:bg-neutral-50/50">
                      <td className="py-3 px-4 text-center font-mono text-neutral-400 font-semibold text-[11px] w-14">4</td>
                      <td className="py-3 px-5 font-semibold">1. Asian Paints, Primers & Wall Putty</td>
                      <td className="py-3 px-5 text-neutral-500">
                        {materialMovements.length} purchases & warehouse issues
                      </td>
                      <td className="py-3 px-5 text-right font-bold text-neutral-900">
                        {formatINR(pnl.breakdown?.materialCost || 0)}
                      </td>
                      <td className="py-3 px-5 text-right text-neutral-600">
                        {pnl.agreedRevenue > 0 ? `${(((pnl.breakdown?.materialCost || 0) / pnl.agreedRevenue) * 100).toFixed(1)}%` : '0%'}
                      </td>
                      <td className="py-3 px-5 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 text-indigo-700">Materials</span>
                      </td>
                    </tr>

                    {/* Cost 2: Labor */}
                    <tr className="text-neutral-800 hover:bg-neutral-50/50">
                      <td className="py-3 px-4 text-center font-mono text-neutral-400 font-semibold text-[11px] w-14">5</td>
                      <td className="py-3 px-5 font-semibold">2. Painter Daily Wages & Master Craftsmen</td>
                      <td className="py-3 px-5 text-neutral-500">Site wage vouchers</td>
                      <td className="py-3 px-5 text-right font-bold text-neutral-900">
                        {formatINR(pnl.breakdown?.laborCost || 0)}
                      </td>
                      <td className="py-3 px-5 text-right text-neutral-600">
                        {pnl.agreedRevenue > 0 ? `${(((pnl.breakdown?.laborCost || 0) / pnl.agreedRevenue) * 100).toFixed(1)}%` : '0%'}
                      </td>
                      <td className="py-3 px-5 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800">Labor</span>
                      </td>
                    </tr>

                    {/* Cost 3: Equipment */}
                    <tr className="text-neutral-800 hover:bg-neutral-50/50">
                      <td className="py-3 px-4 text-center font-mono text-neutral-400 font-semibold text-[11px] w-14">6</td>
                      <td className="py-3 px-5 font-semibold">3. Equipment & Scaffolding Rental</td>
                      <td className="py-3 px-5 text-neutral-500">High-reach scaffolding & sprayers</td>
                      <td className="py-3 px-5 text-right font-bold text-neutral-900">
                        {formatINR(pnl.breakdown?.equipmentCost || 0)}
                      </td>
                      <td className="py-3 px-5 text-right text-neutral-600">
                        {pnl.agreedRevenue > 0 ? `${(((pnl.breakdown?.equipmentCost || 0) / pnl.agreedRevenue) * 100).toFixed(1)}%` : '0%'}
                      </td>
                      <td className="py-3 px-5 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 text-neutral-700">Rental</span>
                      </td>
                    </tr>

                    {/* Cost 4: Transport */}
                    <tr className="text-neutral-800 hover:bg-neutral-50/50">
                      <td className="py-3 px-4 text-center font-mono text-neutral-400 font-semibold text-[11px] w-14">7</td>
                      <td className="py-3 px-5 font-semibold">4. Transport, Material Freight & Fuel</td>
                      <td className="py-3 px-5 text-neutral-500">Tempo / Auto delivery logistics</td>
                      <td className="py-3 px-5 text-right font-bold text-neutral-900">
                        {formatINR(pnl.breakdown?.transportCost || 0)}
                      </td>
                      <td className="py-3 px-5 text-right text-neutral-600">
                        {pnl.agreedRevenue > 0 ? `${(((pnl.breakdown?.transportCost || 0) / pnl.agreedRevenue) * 100).toFixed(1)}%` : '0%'}
                      </td>
                      <td className="py-3 px-5 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 text-neutral-700">Logistics</span>
                      </td>
                    </tr>

                    {/* Cost 5: Food & Misc */}
                    <tr className="text-neutral-800 hover:bg-neutral-50/50">
                      <td className="py-3 px-4 text-center font-mono text-neutral-400 font-semibold text-[11px] w-14">8</td>
                      <td className="py-3 px-5 font-semibold">5. Food, Site Utilities & Misc.</td>
                      <td className="py-3 px-5 text-neutral-500">Site refreshments & consumables</td>
                      <td className="py-3 px-5 text-right font-bold text-neutral-900">
                        {formatINR((pnl.breakdown?.foodCost || 0) + (pnl.breakdown?.miscCost || 0))}
                      </td>
                      <td className="py-3 px-5 text-right text-neutral-600">
                        {pnl.agreedRevenue > 0 ? `${((((pnl.breakdown?.foodCost || 0) + (pnl.breakdown?.miscCost || 0)) / pnl.agreedRevenue) * 100).toFixed(1)}%` : '0%'}
                      </td>
                      <td className="py-3 px-5 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 text-neutral-700">Ops</span>
                      </td>
                    </tr>

                    {/* Total Cost Highlight Row */}
                    <tr className="bg-rose-50/50 font-bold text-neutral-900 border-t-2 border-neutral-200">
                      <td className="py-3.5 px-4 text-center font-mono text-rose-700 font-semibold text-[11px] w-14">9</td>
                      <td className="py-3.5 px-5 text-rose-900 font-extrabold">TOTAL DIRECT SITE COSTS</td>
                      <td className="py-3.5 px-5 font-normal text-rose-700">All materials + labor + rentals</td>
                      <td className="py-3.5 px-5 text-right font-black text-rose-700 text-sm">{formatINR(pnl.totalDirectCost)}</td>
                      <td className="py-3.5 px-5 text-right font-bold text-rose-800">
                        {pnl.agreedRevenue > 0 ? `${((pnl.totalDirectCost / pnl.agreedRevenue) * 100).toFixed(1)}%` : '0%'}
                      </td>
                      <td className="py-3.5 px-5 text-center">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">Cost Outflow</span>
                      </td>
                    </tr>

                    {/* Gross Profit Highlight Row */}
                    <tr className="bg-emerald-50/60 font-extrabold text-neutral-900 border-t-2 border-emerald-300">
                      <td className="py-4 px-4 text-center font-mono text-emerald-800 font-bold text-[11px] w-14">10</td>
                      <td className="py-4 px-5 text-emerald-900 text-sm">ESTIMATED GROSS PROFIT (P&L)</td>
                      <td className="py-4 px-5 font-normal text-emerald-700">Revenue − Total Direct Cost</td>
                      <td className="py-4 px-5 text-right font-black text-emerald-700 text-base">{formatINR(pnl.grossProfit)}</td>
                      <td className="py-4 px-5 text-right font-black text-emerald-800 text-sm">
                        {pnl.grossMarginPercentage}% Margin
                      </td>
                      <td className="py-4 px-5 text-center">
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-emerald-600 text-white shadow-xs">
                          {pnl.grossMarginPercentage >= 25 ? '✓ Strong Margin' : 'Normal'}
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Daily Reports */}
        {activeTab === 'reports' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Link to={`/daily-reports?action=new&projectId=${project._id}`}>
                <Button variant="primary" size="sm" icon={Plus}>
                  Log Today's Work Report
                </Button>
              </Link>
            </div>

            {dailyReports.length === 0 ? (
              <div className="bg-white rounded-2xl p-8 border border-neutral-100 text-center text-xs text-neutral-400 shadow-card-clean">
                No daily progress reports recorded yet for this project.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {dailyReports.map((report) => (
                  <div
                    key={report._id}
                    className="bg-white p-5 rounded-2xl border border-neutral-100/90 shadow-card-clean space-y-3"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-neutral-100 text-xs">
                      <span className="font-bold text-neutral-900">
                        {formatDate(report.reportDate)}
                      </span>
                      <span className="text-neutral-500 font-medium">
                        {report.workerCount || 0} Workers Deployed
                      </span>
                    </div>

                    <p className="text-xs text-neutral-700 leading-relaxed">
                      {report.workDescription}
                    </p>

                    <div className="flex items-center justify-between text-[11px] text-neutral-500 pt-2 border-t border-neutral-100">
                      <span>Area Coated: <strong>{report.sqFtCompletedToday || 0} sq ft</strong></span>
                      {report.isVerifiedByOwner && (
                        <span className="text-emerald-700 font-bold">✓ Verified by Owner</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Site Expenses (with In-Page Add & Edit Modal) */}
        {activeTab === 'expenses' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-neutral-800">
                  Total Site Expenditure: <span className="text-emerald-600 font-extrabold">{formatINR(totalExpenses)}</span>
                </p>
                <p className="text-[11px] text-neutral-400">
                  {expenses.length} expense vouchers recorded for materials, wages, and operations.
                </p>
              </div>
              <Button variant="primary" size="sm" icon={Plus} onClick={openNewExpenseModal}>
                + Record Site Expense
              </Button>
            </div>

            <DataTable
              columns={[
                {
                  header: 'Expense Voucher',
                  render: (exp) => (
                    <div>
                      <div className="font-bold text-neutral-900">{exp.expenseNumber}</div>
                      <div className="text-[11px] text-neutral-400">{exp.description}</div>
                    </div>
                  ),
                },
                {
                  header: 'Category',
                  render: (exp) => (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-neutral-100 text-neutral-800">
                      {exp.category}
                    </span>
                  ),
                },
                {
                  header: 'Payee / Vendor',
                  render: (exp) => (
                    <span className="text-neutral-700 font-medium">{exp.payee || 'Vendor'}</span>
                  ),
                },
                {
                  header: 'Amount',
                  align: 'right',
                  render: (exp) => (
                    <span className="font-extrabold text-neutral-900 text-sm">{formatINR(exp.amount)}</span>
                  ),
                },
                {
                  header: 'Date',
                  render: (exp) => (
                    <span className="text-neutral-500 text-xs">{formatDate(exp.date)}</span>
                  ),
                },
                {
                  header: 'Status',
                  render: (exp) => (
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      exp.approvalStatus === 'Approved'
                        ? 'bg-[#eef9f2] text-[#15803d]'
                        : 'bg-amber-50 text-amber-800'
                    }`}>
                      {exp.approvalStatus || 'Recorded'}
                    </span>
                  ),
                },
                {
                  header: 'Actions',
                  align: 'right',
                  render: (exp) => (
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => openEditExpenseModal(exp)}
                        className="p-1.5 rounded-full text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 transition-colors"
                        title="Edit Expense"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteExpense(exp._id, exp.expenseNumber)}
                        className="p-1.5 rounded-full text-neutral-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete Expense"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ),
                },
              ]}
              data={expenses}
              emptyMessage="No direct expenses logged for this project yet. Click '+ Record Site Expense' to add one."
            />
          </div>
        )}

        {/* Tab 4: Invoices */}
        {activeTab === 'invoices' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <Link to={`/invoices?action=new&projectId=${project._id}`}>
                <Button variant="primary" size="sm" icon={Plus}>
                  Issue Milestone Invoice
                </Button>
              </Link>
            </div>

            <DataTable
              columns={[
                {
                  header: 'Invoice #',
                  render: (inv) => (
                    <Link
                      to={`/invoices/${inv._id}`}
                      className="font-bold text-neutral-900 hover:underline"
                    >
                      {inv.invoiceNumber}
                    </Link>
                  ),
                },
                {
                  header: 'Status',
                  render: (inv) => <StatusBadge status={inv.status} size="xs" />,
                },
                {
                  header: 'Billed Amount',
                  align: 'right',
                  render: (inv) => (
                    <span className="font-bold text-neutral-900">{formatINR(inv.totalAmount)}</span>
                  ),
                },
                {
                  header: 'Balance Due',
                  align: 'right',
                  render: (inv) => (
                    <span
                      className={`font-bold ${
                        (inv.balanceDue || 0) > 0 ? 'text-amber-600' : 'text-emerald-600'
                      }`}
                    >
                      {formatINR(inv.balanceDue || 0)}
                    </span>
                  ),
                },
                {
                  header: 'Due Date',
                  render: (inv) => (
                    <span className="text-neutral-500 text-xs">{formatDate(inv.dueDate)}</span>
                  ),
                },
              ]}
              data={invoices}
              emptyMessage="No milestone invoices issued for this project yet."
              onRowClick={(inv) => navigate(`/invoices/${inv._id}`)}
            />
          </div>
        )}
      </div>

      {/* 6. MODALS */}

      {/* Progress Update Modal */}
      <Modal
        isOpen={isProgressModalOpen}
        onClose={() => setIsProgressModalOpen(false)}
        maxWidth="max-w-md"
        title="Update Site Progress & Stage"
        subtitle={`Advance execution progress for ${project.title}`}
      >
        <form onSubmit={handleSaveProgress} className="space-y-5">
          {/* Progress Slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-neutral-800">
                Completion Percentage:
              </label>
              <span className="text-lg font-extrabold text-emerald-600">
                {progressForm.progressPercentage}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={progressForm.progressPercentage}
              onChange={(e) =>
                setProgressForm({ ...progressForm, progressPercentage: Number(e.target.value) })
              }
              className="w-full accent-neutral-900 h-2 bg-neutral-200 rounded-lg cursor-pointer"
            />
            {/* Quick buttons */}
            <div className="flex items-center justify-between mt-2">
              {[0, 25, 50, 75, 100].map((val) => (
                <button
                  type="button"
                  key={val}
                  onClick={() => setProgressForm({ ...progressForm, progressPercentage: val })}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    progressForm.progressPercentage === val
                      ? 'bg-neutral-900 text-white'
                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                  }`}
                >
                  {val}%
                </button>
              ))}
            </div>
          </div>

          <Select
            label="Project Execution Status"
            value={progressForm.status}
            onChange={(e) => setProgressForm({ ...progressForm, status: e.target.value })}
            options={PROJECT_STATUS_OPTIONS}
          />

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">
              Progress Notes / Work Summary
            </label>
            <textarea
              rows={3}
              value={progressForm.notes}
              onChange={(e) => setProgressForm({ ...progressForm, notes: e.target.value })}
              placeholder="e.g. Completed wall sanding and primer coat. Asian Paints Apex Ultima emulsion coat commencing tomorrow..."
              className="w-full text-xs rounded-2xl border border-neutral-200 p-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsProgressModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSavingProgress}>
              Save Progress
            </Button>
          </div>
        </form>
      </Modal>

      {/* Record / Edit Expense Voucher Modal */}
      <Modal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        maxWidth="max-w-lg"
        title={editingExpenseId ? 'Edit Site Expense Voucher' : 'Record New Site Expense'}
        subtitle={`Voucher charged to contract ${project.projectNumber}`}
      >
        <form onSubmit={handleSaveExpense} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Expense Category"
              value={expenseForm.category}
              onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
              options={EXPENSE_CATEGORIES}
              required
            />
            <Input
              label="Amount (₹)"
              type="number"
              min="1"
              value={expenseForm.amount}
              onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
              placeholder="e.g. 4500"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Payee / Store / Vendor"
              value={expenseForm.payee}
              onChange={(e) => setExpenseForm({ ...expenseForm, payee: e.target.value })}
              placeholder="e.g. Sri Balaji Paints & Hardware"
              required
            />
            <Select
              label="Payment Mode"
              value={expenseForm.paymentMethod}
              onChange={(e) => setExpenseForm({ ...expenseForm, paymentMethod: e.target.value })}
              options={PAYMENT_METHODS}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Expense Date"
              type="date"
              value={expenseForm.date}
              onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
              required
            />
            <Input
              label="Bill / Reference # (Optional)"
              value={expenseForm.referenceNumber}
              onChange={(e) => setExpenseForm({ ...expenseForm, referenceNumber: e.target.value })}
              placeholder="e.g. INV-9042 or UPI Ref"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">
              Description / Materials Purchased
            </label>
            <textarea
              rows={2}
              value={expenseForm.description}
              onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
              placeholder="e.g. 2 x 20L Asian Paints TruCare Exterior Wall Primer + 4 masking tapes"
              className="w-full text-xs rounded-2xl border border-neutral-200 p-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsExpenseModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSavingExpense}>
              {editingExpenseId ? 'Update Voucher' : 'Record Expense'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delay Resolution Modal */}
      <Modal
        isOpen={isDelayModalOpen}
        onClose={() => setIsDelayModalOpen(false)}
        maxWidth="max-w-md"
        title="Site Delay Resolution Plan"
        subtitle="Document bottleneck cause and corrective mitigation actions"
      >
        <form onSubmit={handleSaveDelayResolution} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">
              Delay Reason (e.g. Monsoon rain in Srirangam, plaster curing delay)
            </label>
            <textarea
              rows={3}
              value={delayForm.delayReason}
              onChange={(e) => setDelayForm({ ...delayForm, delayReason: e.target.value })}
              className="w-full text-xs rounded-2xl border border-neutral-200 p-3 text-neutral-800"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">
              Corrective Action (e.g. Deploy 2 additional painters on weekend)
            </label>
            <textarea
              rows={3}
              value={delayForm.correctiveAction}
              onChange={(e) => setDelayForm({ ...delayForm, correctiveAction: e.target.value })}
              className="w-full text-xs rounded-2xl border border-neutral-200 p-3 text-neutral-800"
              required
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsDelayModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Resolution Plan
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Contract Workspace Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        maxWidth="max-w-lg"
        title="Edit Project Workspace"
        subtitle={`Update terms and operational details for ${project.title}`}
      >
        <form onSubmit={handleUpdateProject} className="space-y-4">
          <Input
            label="Project Title"
            value={editForm.title}
            onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Execution Status"
              value={editForm.status}
              onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
              options={PROJECT_STATUS_OPTIONS}
              required
            />
            <Input
              label="Target Finish Date"
              type="date"
              value={editForm.expectedCompletionDate}
              onChange={(e) => setEditForm({ ...editForm, expectedCompletionDate: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Agreed Contract Revenue (₹)"
              type="number"
              value={editForm.agreedAmount}
              onChange={(e) => setEditForm({ ...editForm, agreedAmount: e.target.value })}
              required
            />
            <Input
              label="Target Budget Ceiling (₹)"
              type="number"
              value={editForm.budgetAmount}
              onChange={(e) => setEditForm({ ...editForm, budgetAmount: e.target.value })}
            />
          </div>

          <Select
            label="Assigned Site Supervisor"
            value={editForm.supervisorId}
            onChange={(e) => setEditForm({ ...editForm, supervisorId: e.target.value })}
          >
            <option value="">Select Supervisor...</option>
            {supervisors.map((s) => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.role})
              </option>
            ))}
          </Select>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">
              Internal Execution Notes
            </label>
            <textarea
              rows={2}
              value={editForm.notes}
              onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
              placeholder="e.g. Scaffolding setup completed. Client requested second primer coat on East elevation..."
              className="w-full text-xs rounded-2xl border border-neutral-200 p-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsEditModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isUpdatingProject}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Material Purchase & Site Allocation Modal */}
      <Modal
        isOpen={isMaterialModalOpen}
        onClose={() => setIsMaterialModalOpen(false)}
        maxWidth="max-w-xl"
        title="Record Site Material Purchase / Allocation"
        subtitle={`Track paint, primer, putty, or consumables for ${project.title}`}
      >
        <form onSubmit={handleSaveMaterial} className="space-y-4">
          {/* Toggle between Direct Site Purchase & Godown Dispatch */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-neutral-100 rounded-2xl">
            <button
              type="button"
              onClick={() => setMaterialForm({ ...materialForm, movementType: 'Purchase' })}
              className={`py-2 px-3 text-xs font-bold rounded-xl transition-all ${
                materialForm.movementType === 'Purchase'
                  ? 'bg-neutral-900 text-white shadow-xs'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              ✓ Direct Store Purchase
            </button>
            <button
              type="button"
              onClick={() => setMaterialForm({ ...materialForm, movementType: 'Issue to Project' })}
              className={`py-2 px-3 text-xs font-bold rounded-xl transition-all ${
                materialForm.movementType === 'Issue to Project'
                  ? 'bg-neutral-900 text-white shadow-xs'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              📦 Central Godown Dispatch
            </button>
          </div>

          {/* Material Select */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">
              Select Material from Catalog
            </label>
            <select
              value={materialForm.materialId}
              onChange={(e) => handleMaterialSelect(e.target.value)}
              className="w-full text-xs rounded-2xl border border-neutral-200 p-3 bg-white text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
            >
              <option value="">-- Or enter Custom / Unlisted Item below --</option>
              {availableMaterials.map((mat) => (
                <option key={mat._id} value={mat._id}>
                  {mat.name} ({mat.brand} • {mat.category}) — Godown Stock: {mat.currentStock} {mat.unit}
                </option>
              ))}
            </select>
            {materialForm.materialId && (
              <p className="text-[11px] text-indigo-600 font-medium mt-1">
                📦 Current Central Godown Stock:{' '}
                <strong>
                  {availableMaterials.find((m) => m._id === materialForm.materialId)?.currentStock}{' '}
                  {availableMaterials.find((m) => m._id === materialForm.materialId)?.unit}
                </strong>
              </p>
            )}
          </div>

          {/* Item Name / Custom Item */}
          <Input
            label="Item Description / Material Name"
            placeholder="e.g. Asian Paints Apex Ultima White 20L"
            value={materialForm.customItemName}
            onChange={(e) => setMaterialForm({ ...materialForm, customItemName: e.target.value })}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Brand / Manufacturer"
              value={materialForm.brand}
              onChange={(e) => setMaterialForm({ ...materialForm, brand: e.target.value })}
              options={MATERIAL_BRANDS}
              required
            />
            <Select
              label="Material Category"
              value={materialForm.category}
              onChange={(e) => setMaterialForm({ ...materialForm, category: e.target.value })}
              options={MATERIAL_CATEGORIES}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <Input
              label="Quantity Purchased / Issued"
              type="number"
              step="any"
              placeholder="e.g. 20"
              value={materialForm.quantity}
              onChange={(e) => setMaterialForm({ ...materialForm, quantity: e.target.value })}
              required
            />
            <Select
              label="Unit of Measurement"
              value={materialForm.unit}
              onChange={(e) => setMaterialForm({ ...materialForm, unit: e.target.value })}
              options={MATERIAL_UNITS}
              required
            />
            <Input
              label="Unit Rate (₹ / Unit)"
              type="number"
              step="any"
              placeholder="e.g. 380"
              value={materialForm.unitPrice}
              onChange={(e) => setMaterialForm({ ...materialForm, unitPrice: e.target.value })}
              required
            />
          </div>

          {/* Live Computed Total Cost Card */}
          <div className="p-3.5 rounded-2xl bg-neutral-50 border border-neutral-100 flex items-center justify-between">
            <span className="text-xs font-bold text-neutral-700">Calculated Material Cost:</span>
            <span className="text-lg font-extrabold text-neutral-900">
              {formatINR((Number(materialForm.quantity) || 0) * (Number(materialForm.unitPrice) || 0))}
            </span>
          </div>

          {/* Supplier and Bill Number */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Supplier / Store Name
              </label>
              <input
                type="text"
                list="suppliers-list"
                placeholder="e.g. Asian Paints Regional Depot Trichy"
                value={materialForm.supplierName}
                onChange={(e) => {
                  const val = e.target.value;
                  const matched = availableSuppliers.find((s) => s.name === val);
                  setMaterialForm({
                    ...materialForm,
                    supplierName: val,
                    supplierId: matched ? matched._id : '',
                  });
                }}
                className="w-full text-xs rounded-2xl border border-neutral-200 p-3 bg-white text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
              />
              <datalist id="suppliers-list">
                {availableSuppliers.map((sup) => (
                  <option key={sup._id} value={sup.name} />
                ))}
              </datalist>
            </div>

            <Input
              label="Bill / Invoice / DC Number"
              placeholder="e.g. AP-INV-9932"
              value={materialForm.billNumber}
              onChange={(e) => setMaterialForm({ ...materialForm, billNumber: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Payment Method"
              value={materialForm.paymentMethod}
              onChange={(e) => setMaterialForm({ ...materialForm, paymentMethod: e.target.value })}
              options={PAYMENT_METHODS}
              required
            />
            <Input
              label="Purchase / Delivery Date"
              type="date"
              value={materialForm.movementDate}
              onChange={(e) => setMaterialForm({ ...materialForm, movementDate: e.target.value })}
              required
            />
          </div>

          {materialForm.movementType === 'Purchase' && (
            <div className="p-3 rounded-2xl bg-neutral-50 border border-neutral-200 flex items-center gap-2.5">
              <input
                type="checkbox"
                id="createExpenseVoucherCheck"
                checked={materialForm.createExpenseVoucher}
                onChange={(e) =>
                  setMaterialForm({ ...materialForm, createExpenseVoucher: e.target.checked })
                }
                className="w-4 h-4 rounded text-neutral-900 focus:ring-neutral-900 border-neutral-300"
              />
              <label htmlFor="createExpenseVoucherCheck" className="text-xs text-neutral-800 font-medium cursor-pointer">
                <strong>Sync with Site Expenses:</strong> Automatically create linked Expense voucher under Materials for accounting.
              </label>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">
              Site Application / Usage Notes
            </label>
            <textarea
              rows={2}
              value={materialForm.notes}
              onChange={(e) => setMaterialForm({ ...materialForm, notes: e.target.value })}
              placeholder="e.g. For first coat exterior painting and parapet wall water-proofing..."
              className="w-full text-xs rounded-2xl border border-neutral-200 p-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsMaterialModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSavingMaterial}>
              Save Material Record
            </Button>
          </div>
        </form>
      </Modal>

      {/* Daywise Worker Attendance & Wage Modal */}
      <Modal
        isOpen={isWorkerAttendanceModalOpen}
        onClose={() => setIsWorkerAttendanceModalOpen(false)}
        maxWidth="max-w-lg"
        title="Log Daywise Site Worker & Wage"
        subtitle={`Track day's labour shift & calculate labour cost for ${project.title}`}
      >
        <form onSubmit={handleSaveWorkerAttendance} className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
            <Users className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Daywise Labour Cost Calculation</p>
              <p className="text-[11px] text-amber-800 mt-0.5">
                The shift wage is directly charged to this painting contract and factored into the site's total direct costs to compute accurate net profit.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Select Worker <span className="text-rose-500">*</span>
              </label>
              <select
                value={workerAttendanceForm.workerId}
                onChange={(e) => handleWorkerSelect(e.target.value)}
                required
                className="w-full text-xs rounded-2xl border border-neutral-200 p-2.5 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 bg-white"
              >
                <option value="">-- Choose Painter / Crew --</option>
                {availableWorkers.map((w) => (
                  <option key={w._id} value={w._id}>
                    {w.name} — {w.trade || 'Painter'} (₹{w.dailyWage || 0}/day)
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Attendance Date"
              type="date"
              value={workerAttendanceForm.date}
              onChange={(e) =>
                setWorkerAttendanceForm({ ...workerAttendanceForm, date: e.target.value })
              }
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Shift Status"
              value={workerAttendanceForm.status}
              onChange={(e) =>
                setWorkerAttendanceForm({
                  ...workerAttendanceForm,
                  status: e.target.value,
                  hoursWorked: e.target.value === 'Half Day' ? 4 : 8,
                })
              }
              options={[
                { value: 'Present', label: 'Present (Full Day - 8 hrs)' },
                { value: 'Half Day', label: 'Half Day (4 hrs)' },
                { value: 'Overtime', label: 'Overtime / Extended Shift' },
                { value: 'Absent', label: 'Absent' },
                { value: 'Leave', label: 'Leave' },
              ]}
              required
            />

            <Input
              label="Hours Worked"
              type="number"
              min="0"
              max="24"
              step="0.5"
              value={workerAttendanceForm.hoursWorked}
              onChange={(e) =>
                setWorkerAttendanceForm({
                  ...workerAttendanceForm,
                  hoursWorked: Number(e.target.value),
                })
              }
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <Input
              label="Daily Wage Rate (₹)"
              type="number"
              min="0"
              placeholder="e.g. 850"
              value={workerAttendanceForm.dailyWage}
              onChange={(e) =>
                setWorkerAttendanceForm({
                  ...workerAttendanceForm,
                  dailyWage: e.target.value,
                })
              }
              required
            />

            <Input
              label="Check-in Time"
              type="text"
              placeholder="08:30 AM"
              value={workerAttendanceForm.checkInTime}
              onChange={(e) =>
                setWorkerAttendanceForm({
                  ...workerAttendanceForm,
                  checkInTime: e.target.value,
                })
              }
            />

            <Input
              label="Check-out Time"
              type="text"
              placeholder="05:30 PM"
              value={workerAttendanceForm.checkOutTime}
              onChange={(e) =>
                setWorkerAttendanceForm({
                  ...workerAttendanceForm,
                  checkOutTime: e.target.value,
                })
              }
            />
          </div>

          {/* Calculated Cost Pill */}
          <div className="p-3 rounded-2xl bg-neutral-900 text-white flex items-center justify-between text-xs">
            <div>
              <span className="text-neutral-400 block text-[11px]">Calculated Day's Site Labour Cost:</span>
              <span className="font-extrabold text-base text-amber-400">
                {(() => {
                  const wage = Number(workerAttendanceForm.dailyWage) || 0;
                  let cost = wage;
                  if (workerAttendanceForm.status === 'Half Day') cost = wage * 0.5;
                  else if (['Absent', 'Leave'].includes(workerAttendanceForm.status)) cost = 0;
                  if ((Number(workerAttendanceForm.hoursWorked) || 8) > 8) {
                    cost += ((Number(workerAttendanceForm.hoursWorked) || 8) - 8) * (wage / 8);
                  }
                  return formatINR(cost);
                })()}
              </span>
            </div>
            <span className="text-[11px] text-neutral-300 bg-neutral-800 px-2.5 py-1 rounded-full">
              Charged to {project.projectNumber}
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">
              Site Work Assigned / Remarks
            </label>
            <textarea
              rows={2}
              value={workerAttendanceForm.notes}
              onChange={(e) =>
                setWorkerAttendanceForm({ ...workerAttendanceForm, notes: e.target.value })
              }
              placeholder="e.g. Master coat putty application in Hall & Master bedroom..."
              className="w-full text-xs rounded-2xl border border-neutral-200 p-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsWorkerAttendanceModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSavingWorkerAttendance}
            >
              Save Worker Shift & Cost
            </Button>
          </div>
        </form>
      </Modal>

      {/* Customer Payment / Receive Money Modal */}
      <Modal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        maxWidth="max-w-lg"
        title="Record Customer Payment"
        subtitle={`Receive money given by customer for ${project.title}`}
      >
        <form onSubmit={handleSaveCustomerPayment} className="space-y-4">
          {/* Outstanding Balance Banner */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold text-emerald-800 uppercase tracking-wide">
                Current Pending Customer Balance
              </p>
              <p className="text-2xl font-black text-emerald-700 mt-0.5">
                {formatINR(pendingCustomerPayment)}
              </p>
              <p className="text-[11px] text-emerald-600 mt-0.5">
                Total Contract: {formatINR(contractValue)} • Already Paid: {formatINR(totalCollected)}
              </p>
            </div>
            {pendingCustomerPayment > 0 && (
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={() =>
                  setPaymentForm({
                    ...paymentForm,
                    amount: String(pendingCustomerPayment),
                  })
                }
                className="bg-white text-emerald-700 border-emerald-300 hover:bg-emerald-100"
              >
                Fill Full Balance
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <Input
                label="Amount Received (₹)"
                type="number"
                min="1"
                placeholder="e.g. 50000"
                value={paymentForm.amount}
                onChange={(e) =>
                  setPaymentForm({ ...paymentForm, amount: e.target.value })
                }
                required
              />
              {/* Quick Percentage Buttons */}
              {contractValue > 0 && (
                <div className="flex items-center gap-1.5 mt-1.5">
                  <span className="text-[10px] text-neutral-400 font-semibold">Quick:</span>
                  {[20, 25, 50].map((pct) => {
                    const amt = Math.round((contractValue * pct) / 100);
                    return (
                      <button
                        key={pct}
                        type="button"
                        onClick={() =>
                          setPaymentForm({ ...paymentForm, amount: String(amt) })
                        }
                        className="text-[10px] px-2 py-0.5 bg-neutral-100 hover:bg-neutral-200 rounded font-semibold text-neutral-700"
                      >
                        {pct}% ({formatINR(amt)})
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <Input
              label="Payment Received Date"
              type="date"
              value={paymentForm.date}
              onChange={(e) =>
                setPaymentForm({ ...paymentForm, date: e.target.value })
              }
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select
              label="Payment Method"
              value={paymentForm.paymentMethod}
              onChange={(e) =>
                setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })
              }
              options={PAYMENT_METHODS}
              required
            />

            <Input
              label="Transaction Ref / UTR / Cheque #"
              placeholder="e.g. UPI-9284729182 / Cheque #8372"
              value={paymentForm.transactionReference}
              onChange={(e) =>
                setPaymentForm({
                  ...paymentForm,
                  transactionReference: e.target.value,
                })
              }
            />
          </div>

          {invoices.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Link to Milestone Invoice (Optional)
              </label>
              <select
                value={paymentForm.invoiceId}
                onChange={(e) =>
                  setPaymentForm({ ...paymentForm, invoiceId: e.target.value })
                }
                className="w-full text-xs rounded-2xl border border-neutral-200 p-2.5 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900 bg-white"
              >
                <option value="">-- Direct Project Milestone / Advance (No specific invoice) --</option>
                {invoices.map((inv) => (
                  <option key={inv._id} value={inv._id}>
                    Invoice #{inv.invoiceNumber} — {formatINR(inv.totalAmount)} (Pending: {formatINR(Math.max(0, inv.totalAmount - (inv.paidAmount || 0)))})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1">
              Receipt Remarks / Notes
            </label>
            <textarea
              rows={2}
              value={paymentForm.notes}
              onChange={(e) =>
                setPaymentForm({ ...paymentForm, notes: e.target.value })
              }
              placeholder="e.g. Advance paid by homeowner via GPay for 1st coat putty and primer completion..."
              className="w-full text-xs rounded-2xl border border-neutral-200 p-3 text-neutral-800 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
            />
          </div>

          {/* New Pending Balance Simulation */}
          {Number(paymentForm.amount) > 0 && (
            <div className="p-3 rounded-2xl bg-neutral-900 text-white flex items-center justify-between text-xs">
              <div>
                <span className="text-neutral-400 block text-[11px]">Updated Pending Customer Balance:</span>
                <span className="font-extrabold text-base text-emerald-400">
                  {formatINR(Math.max(0, pendingCustomerPayment - Number(paymentForm.amount)))}
                </span>
              </div>
              <span className="text-[11px] text-neutral-300 bg-neutral-800 px-2.5 py-1 rounded-full">
                Realized Cash Profit: +{formatINR(Number(paymentForm.amount))}
              </span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-neutral-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsPaymentModalOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              isLoading={isSavingPayment}
            >
              Record Payment & Update Pending Balance
            </Button>
          </div>
        </form>
      </Modal>

      {/* Official Durability Warranty Certificate Modal */}
      <WarrantyCertificateModal
        isOpen={isWarrantyModalOpen}
        onClose={() => setIsWarrantyModalOpen(false)}
        project={project}
        customer={project.customerId}
      />
    </div>
  );
};
