import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { AppLayout } from './components/layout/AppLayout';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { Button } from './components/common/Button';

// Pages
import { LoginPage } from './pages/LoginPage';
import { SetupAdminPage } from './pages/SetupAdminPage';
import { DashboardPage } from './pages/DashboardPage';
import { LeadsPage } from './pages/LeadsPage';
import { LeadDetailPage } from './pages/LeadDetailPage';
import { CustomersPage } from './pages/CustomersPage';
import { CustomerDetailPage } from './pages/CustomerDetailPage';
import { QuotationsPage } from './pages/QuotationsPage';
import { QuotationDetailPage } from './pages/QuotationDetailPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { DailyReportsPage } from './pages/DailyReportsPage';
import { DailyReportDetailPage } from './pages/DailyReportDetailPage';
import { WorkforcePage } from './pages/WorkforcePage';
import { AttendancePage } from './pages/AttendancePage';
import { InventoryPage } from './pages/InventoryPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { InvoicesPage } from './pages/InvoicesPage';
import { InvoiceDetailPage } from './pages/InvoiceDetailPage';
import { ReportsPage } from './pages/ReportsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { UsersPage } from './pages/UsersPage';
import { SettingsPage } from './pages/SettingsPage';
import { ClientPortalPage } from './pages/ClientPortalPage';
import { EstimatorPage } from './pages/EstimatorPage';
import { ShadesPage } from './pages/ShadesPage';
import { PayrollPage } from './pages/PayrollPage';
import { PaintLoader } from './components/common/PaintLoader';

// Protected Route wrapper
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <PaintLoader
        fullScreen
        theme="dark"
        label="Verifying Session..."
        sublabel="Trichy Royal Painting Contractors"
      />
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm max-w-md w-full p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto border border-amber-200">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Access Restricted</h2>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Your account role (<span className="font-semibold text-slate-700 capitalize">{user?.role}</span>)
              does not have authorization to view this module.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => window.location.href = '/'}
            icon={ArrowLeft}
            className="w-full justify-center"
          >
            Return to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return children;
};

// Public Route
const PublicRoute = ({ children }) => {
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <PaintLoader
        fullScreen
        theme="dark"
        label="Loading Workspace..."
        sublabel="Trichy Royal Painting Contractors"
      />
    );
  }

  return children;
};

export const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Routes>
            {/* Public Auth Routes */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <LoginPage />
                </PublicRoute>
              }
            />
            <Route path="/setup-admin" element={<SetupAdminPage />} />
            {/* Public Client Transparency Pass (No Login Required) */}
            <Route path="/portal/:token" element={<ClientPortalPage />} />

            {/* Authenticated Dashboard Routes */}
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardPage />} />

              {/* CRM / Leads */}
              <Route
                path="leads"
                element={
                  <ProtectedRoute allowedRoles={['owner', 'supervisor']}>
                    <LeadsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="leads/:id"
                element={
                  <ProtectedRoute allowedRoles={['owner', 'supervisor']}>
                    <LeadDetailPage />
                  </ProtectedRoute>
                }
              />

              {/* Customers */}
              <Route
                path="customers"
                element={
                  <ProtectedRoute allowedRoles={['owner', 'supervisor', 'accountant']}>
                    <CustomersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="customers/:id"
                element={
                  <ProtectedRoute allowedRoles={['owner', 'supervisor', 'accountant']}>
                    <CustomerDetailPage />
                  </ProtectedRoute>
                }
              />

              {/* Quotations */}
              <Route
                path="quotations"
                element={
                  <ProtectedRoute allowedRoles={['owner', 'supervisor', 'accountant']}>
                    <QuotationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="quotations/:id"
                element={
                  <ProtectedRoute allowedRoles={['owner', 'supervisor', 'accountant']}>
                    <QuotationDetailPage />
                  </ProtectedRoute>
                }
              />

              {/* Projects */}
              <Route path="projects" element={<ProjectsPage />} />
              <Route path="projects/:id" element={<ProjectDetailPage />} />

              {/* Daily Work Reports */}
              <Route path="daily-reports" element={<DailyReportsPage />} />
              <Route path="daily-reports/:id" element={<DailyReportDetailPage />} />

              {/* Workforce & Attendance */}
              <Route
                path="workforce"
                element={
                  <ProtectedRoute allowedRoles={['owner', 'supervisor']}>
                    <WorkforcePage />
                  </ProtectedRoute>
                }
              />
              <Route path="attendance" element={<AttendancePage />} />
              <Route
                path="payroll"
                element={
                  <ProtectedRoute allowedRoles={['owner', 'accountant', 'supervisor']}>
                    <PayrollPage />
                  </ProtectedRoute>
                }
              />

              {/* Surface Area & Paint Estimator */}
              <Route path="estimator" element={<EstimatorPage />} />

              {/* Digital Color Shade & Texture Palette */}
              <Route path="shades" element={<ShadesPage />} />

              {/* Inventory / Materials */}
              <Route
                path="inventory"
                element={
                  <ProtectedRoute allowedRoles={['owner', 'supervisor', 'accountant']}>
                    <InventoryPage />
                  </ProtectedRoute>
                }
              />

              {/* Financials: Expenses */}
              <Route
                path="expenses"
                element={
                  <ProtectedRoute allowedRoles={['owner', 'accountant', 'supervisor']}>
                    <ExpensesPage />
                  </ProtectedRoute>
                }
              />

              {/* Financials: Invoices & Payments */}
              <Route
                path="invoices"
                element={
                  <ProtectedRoute allowedRoles={['owner', 'accountant']}>
                    <InvoicesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="invoices/:id"
                element={
                  <ProtectedRoute allowedRoles={['owner', 'accountant']}>
                    <InvoiceDetailPage />
                  </ProtectedRoute>
                }
              />

              {/* Analytics & Reports */}
              <Route
                path="reports"
                element={
                  <ProtectedRoute allowedRoles={['owner', 'accountant']}>
                    <ReportsPage />
                  </ProtectedRoute>
                }
              />

              {/* Notifications */}
              <Route path="notifications" element={<NotificationsPage />} />

              {/* Administration */}
              <Route
                path="users"
                element={
                  <ProtectedRoute allowedRoles={['owner']}>
                    <UsersPage />
                  </ProtectedRoute>
                }
              />
              <Route path="settings" element={<SettingsPage />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
