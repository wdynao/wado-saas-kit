import { NavLink, Outlet } from "react-router";

const links = [
  { to: "/", label: "Home" },
  { to: "/creatives", label: "Creatives" },
  { to: "/demo", label: "Demo" },
  { to: "/about", label: "About" },
];

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-muted px-6 py-4 flex items-center justify-between">
        <a href="/" className="text-xs tracking-[0.3em] text-muted-foreground hover:text-foreground transition-colors">
          WADO SAAS KIT
        </a>
        <nav className="flex gap-6">
          {links.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `text-sm tracking-wider transition-colors ${isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="flex-1 flex items-center justify-center">
        <Outlet />
      </main>

      <footer className="border-t border-muted px-6 py-4 text-center">
        <a
          href="https://github.com/wdynao"
          className="text-xs tracking-[0.3em] text-muted-foreground hover:text-foreground transition-colors"
        >
          github.com/wdynao
        </a>
      </footer>
    </div>
  );
}
