import { Link, useLocation } from "react-router-dom";

const links = [
  { to: "/", label: "Home" },
  { to: "/product", label: "Product" },
];

export default function Nav() {
  const location = useLocation();

  return (
    <header className="sticky top-0 z-30 border-b border-border-soft/80 bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-sm font-semibold text-white">
            A
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">Askly</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm font-medium text-ink-muted sm:flex">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={
                location.pathname === l.to
                  ? "text-ink"
                  : "transition hover:text-ink"
              }
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <Link
          to="/app"
          className="rounded-full bg-ink px-5 py-2 text-sm font-medium text-paper transition hover:bg-brand"
        >
          Launch app
        </Link>
      </div>
    </header>
  );
}
