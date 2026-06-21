import { Link } from "@tanstack/react-router";
import { Wrench } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-card/50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-1">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Wrench className="h-4 w-4" strokeWidth={2.5} />
            </div>
            <span className="font-display text-lg tracking-wider">WRENCHHUB</span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            The mechanic-first platform for tutorials, service manuals and shop reputation.
          </p>
        </div>
        {[
          { title: "Platform", links: [["Browse Tutorials", "/browse"], ["Manuals", "/manuals"], ["Community", "/community"], ["Pricing", "/pricing"]] },
          { title: "For Mechanics", links: [["Become a Creator", "/auth"], ["Upload a Video", "/dashboard"], ["Sell Manuals", "/dashboard"], ["Reviews & Reputation", "/dashboard"]] },
          { title: "Company", links: [["About", "/"], ["Contact", "/"], ["Terms", "/"], ["Privacy", "/"]] },
        ].map((col) => (
          <div key={col.title}>
            <h4 className="font-display text-sm tracking-widest text-primary">{col.title}</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              {col.links.map(([label, to]) => (
                <li key={label}>
                  <Link to={to} className="hover:text-foreground">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="hazard-stripe h-2 w-full" />
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:flex-row">
        <span>© {new Date().getFullYear()} WrenchHub. Built by mechanics, for mechanics.</span>
        <span className="font-mono">v1.0 · ALPHA</span>
      </div>
    </footer>
  );
}
