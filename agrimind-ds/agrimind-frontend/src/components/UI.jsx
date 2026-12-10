import { AlertCircle, Inbox, Loader2 } from "lucide-react";

export const Card = ({ className = "", children }) => <section className={`card ${className}`}>{children}</section>;

export function PageHeader({ title, description }) {
  return (
    <header className="page-header">
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </header>
  );
}

export const Spinner = ({ label = "Loading" }) => (
  <span className="spinner" role="status"><Loader2 size={16} className="spin" aria-hidden="true" />{label}</span>
);

export function EmptyState({ title, children }) {
  return (
    <div className="empty">
      <Inbox size={28} aria-hidden="true" />
      <h3>{title}</h3>
      <div>{children}</div>
    </div>
  );
}

export const ErrorBanner = ({ message }) => (
  <div className="error" role="alert"><AlertCircle size={18} aria-hidden="true" /><span>{message}</span></div>
);
