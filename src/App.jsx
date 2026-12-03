import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './components/layout/MainLayout';
import { useRestaurant } from './context/RestaurantContext';
import { Dashboard } from './pages/Dashboard';
import { FloorsAndTables } from './pages/FloorsAndTables';
import { POS } from './pages/POS';
import { KitchenDisplay } from './pages/KitchenDisplay';
import { Reservations } from './pages/Reservations';
import { MenuManagement } from './pages/MenuManagement';
import { InventoryManagement } from './pages/InventoryManagement';
import { Customers } from './pages/Customers';
import { DebtLedger } from './pages/DebtLedger';
import { Payments } from './pages/Payments';
import { Expenses } from './pages/Expenses';
import { Employees } from './pages/Employees';
import { FinancialReports } from './pages/FinancialReports';
import { AuditLogs } from './pages/AuditLogs';
import { Settings } from './pages/Settings';
import { Auth } from './pages/Auth';

const ProtectedRoute = ({ children }) => {
  const { authUser } = useRestaurant();
  if (!authUser) {
    return <Navigate to="/auth" replace />;
  }
  return children;
};

export const App = () => {
  return (
    <Routes>
      <Route path="/auth" element={<Auth />} />

      {/* Main Protected Application with Sidebar & Header */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="tables" element={<FloorsAndTables />} />
        <Route path="pos" element={<POS />} />
        <Route path="kds" element={<KitchenDisplay />} />
        <Route path="reservations" element={<Reservations />} />
        <Route path="menu" element={<MenuManagement />} />
        <Route path="inventory" element={<InventoryManagement />} />
        <Route path="customers" element={<Customers />} />
        <Route path="debts" element={<DebtLedger />} />
        <Route path="payments" element={<Payments />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="employees" element={<Employees />} />
        <Route path="reports" element={<FinancialReports />} />
        <Route path="audit-logs" element={<AuditLogs />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Catch-all redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
