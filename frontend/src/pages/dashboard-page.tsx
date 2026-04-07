import { useEffect, useState } from "react";
import { api } from "../api/client";
import { StatCard } from "../components/stat-card";
import { useAuth } from "../hooks/use-auth";
import type { DashboardMetrics } from "../types";

export function DashboardPage() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);

  useEffect(() => {
    if (user?.role === "CUSTOMER") {
      return;
    }

    api<DashboardMetrics>("/reports/dashboard").then(setMetrics).catch(() => undefined);
  }, [user?.role]);

  return (
    <section className="page-grid">
      <div className="hero card">
        <p className="eyebrow">Operations dashboard</p>
        <h2>Coordinate front desk, bookings, and housekeeping from one control center.</h2>
        <p>
          The backend enforces room availability in serializable transactions, so concurrent bookings
          cannot reserve the same room for overlapping dates.
        </p>
      </div>
      {user?.role === "CUSTOMER" ? (
        <div className="card">
          <h3>Customer portal</h3>
          <p>Check room availability, reserve rooms, and track your bookings from the menu.</p>
        </div>
      ) : (
        <div className="stat-grid">
          <StatCard label="Occupancy" value={`${metrics?.occupancyRate ?? 0}%`} />
          <StatCard label="Revenue" value={`$${(metrics?.revenue ?? 0).toFixed(2)}`} accent="var(--accent-2)" />
          <StatCard label="Active bookings" value={String(metrics?.activeBookings ?? 0)} accent="var(--accent-3)" />
          <StatCard label="Housekeeping queue" value={String(metrics?.pendingHousekeeping ?? 0)} accent="var(--accent-4)" />
        </div>
      )}
    </section>
  );
}
