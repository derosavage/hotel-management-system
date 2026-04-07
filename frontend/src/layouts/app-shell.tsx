import type { PropsWithChildren } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../hooks/use-auth";

export function AppShell({ children }: PropsWithChildren) {
  const { user, logout } = useAuth();

  return (
    <div className="shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">Hotel OS</p>
          <h1>Grand Horizon</h1>
        </div>
        <nav>
          <NavLink to="/">Overview</NavLink>
          <NavLink to="/bookings">Bookings</NavLink>
          <NavLink to="/availability">Availability</NavLink>
          {user?.role !== "CUSTOMER" ? <NavLink to="/operations">Operations</NavLink> : null}
        </nav>
        <div className="sidebar-footer">
          <p>{user?.fullName}</p>
          <span>{user?.role}</span>
          <button onClick={logout}>Sign out</button>
        </div>
      </aside>
      <main className="content">{children}</main>
    </div>
  );
}
