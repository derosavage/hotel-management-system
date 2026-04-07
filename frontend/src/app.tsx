import { Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./layouts/app-shell";
import { useAuth } from "./hooks/use-auth";
import { AvailabilityPage } from "./pages/availability-page";
import { BookingsPage } from "./pages/bookings-page";
import { DashboardPage } from "./pages/dashboard-page";
import { LoginPage } from "./pages/login-page";
import { OperationsPage } from "./pages/operations-page";

function ProtectedApp() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/availability" element={<AvailabilityPage />} />
        <Route path="/bookings" element={<BookingsPage />} />
        <Route path="/operations" element={<OperationsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

export function App() {
  const { user } = useAuth();
  return user ? <ProtectedApp /> : <LoginPage />;
}
