import { Link } from "@tanstack/react-router";
import { Wrench } from "lucide-react";
import logo from "@/assets/ignition.jpg"

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border bg-card/50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-1">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              {/* <Wrench className="h-4 w-4" strokeWidth={2.5} /> */}
              <div className="flex h-9 w-9 items-center justify-center bg-primary rounded-md text-primary-foreground">
                        {/* <Wrench className="h-5 w-5" strokeWidth={2.5} /> */}
                        <img src={logo} alt="logo" />
                      </div>
            </div>
                      
                      <div className="flex flex-col leading-none">
                        <span className="font-display text-xl tracking-wider">Ignition</span>
                        <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                          East Africa
                        </span>
                      </div>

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
