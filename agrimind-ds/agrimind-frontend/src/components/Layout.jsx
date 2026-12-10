import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { BarChart3, Droplets, LayoutDashboard, Menu, Sprout, Wheat, X } from "lucide-react";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/crop", label: "Crop Prediction", icon: Sprout },
  { to: "/irrigation", label: "Irrigation Prediction", icon: Droplets },
  { to: "/yield", label: "Yield Prediction", icon: Wheat },
  { to: "/insights", label: "Relationships & Insights", icon: BarChart3 },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="shell">
      <div className="topbar">
        <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={22} /></button>
        <span className="brand-name">AgriMind AI</span>
      </div>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <span className="logo"><Sprout size={20} aria-hidden="true" /></span>
          <span className="brand-name">AgriMind AI</span>
          <button className="icon-btn close" onClick={() => setOpen(false)} aria-label="Close menu"><X size={20} /></button>
        </div>
        <nav aria-label="Main">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <Icon size={18} aria-hidden="true" />{label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="content"><Outlet /></main>
    </div>
  );
}
