import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import { HeroUIProvider } from "@heroui/react";

import type { Route } from "./+types/root";
import "./app.css";

export const links: Route.LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <HeroUIProvider>
      <Outlet />
    </HeroUIProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const is404 = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main className="min-h-screen flex flex-col items-center justify-center text-center px-6 bg-background">
      <a href="https://github.com/wdynao" className="text-xs tracking-[0.3em] text-muted-foreground mb-2">https://github.com/wdynao</a>
      <h2 className="text-lg font-medium text-foreground/70 tracking-widest mb-12">WADO SAAS KIT</h2>
      <h1 className="text-[10rem] font-bold leading-none text-primary">{is404 ? "404" : "ERR"}</h1>
      <p className="mt-6 text-muted-foreground">{is404 ? "Page not found." : "Something went wrong."}</p>
    </main>
  );
}
