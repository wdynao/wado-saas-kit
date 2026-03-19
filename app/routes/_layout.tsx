import { NavLink, Outlet } from "react-router";
import { Switch } from "@heroui/react";
import React from "react";
import { Sun, Moon } from "lucide-react";

const links = [
  { to: "/creatives", label: "Creatives" },
];

export default function Layout() {
  const [isDark, setIsDark] = React.useState(false);

  const toggleTheme = (selected: boolean) => {
    setIsDark(selected);
    document.documentElement.classList.toggle("dark", selected);
    document.documentElement.classList.toggle("light", !selected);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-muted px-6 py-4 flex items-center justify-between">
        <a href="/" className="text-xl font-bold tracking-[0.3em] text-muted-foreground hover:text-foreground transition-colors">
          43 AD BRAIN
        </a>
        <div className="flex items-center gap-6">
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
          <Switch
            size="sm"
            isSelected={isDark}
            onValueChange={toggleTheme}
            startContent={<Sun size={14} />}
            endContent={<Moon size={14} />}
          />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center">
        <Outlet />
      </main>
    </div>
  );
}
