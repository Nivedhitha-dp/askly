import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="border-t border-border-soft">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-brand text-xs font-semibold text-white">
            A
          </span>
          <span className="font-display text-base font-semibold">Askly</span>
        </div>
        <p className="text-sm text-ink-muted">
          Built with LangChain, LangGraph, and Claude. Your documents and data stay in your session.
        </p>
        <nav className="flex gap-6 text-sm text-ink-muted">
          <Link to="/product" className="hover:text-ink">
            Product
          </Link>
          <Link to="/app" className="hover:text-ink">
            Launch app
          </Link>
        </nav>
      </div>
    </footer>
  );
}
