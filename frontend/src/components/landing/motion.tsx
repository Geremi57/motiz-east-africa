import { useEffect, useRef, useState, type ReactNode, type MouseEvent, type CSSProperties } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

/** Shared IntersectionObserver hook: returns true once element enters viewport. */
export function useInView<T extends Element>(options: IntersectionObserverInit = { threshold: 0.2 }) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    }, options);
    io.observe(el);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return { ref, inView };
}

type RevealVariant = "up" | "left" | "right" | "blur" | "scale" | "mask";

/** Reveals children when scrolled into view. Motion defined in styles.css (.reveal-*). */
export function ScrollReveal({
  children,
  variant = "up",
  delay = 0,
  className,
  as: Tag = "div",
}: {
  children: ReactNode;
  variant?: RevealVariant;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "span";
}) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
  const Comp = Tag as "div";
  return (
    <Comp
      ref={ref}
      className={cn("reveal", `reveal-${variant}`, inView && "is-visible", className)}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </Comp>
  );
}

/** Counts up to `value` once visible. Static under reduced motion. */
export function AnimatedCounter({ value, duration = 1600, suffix = "" }: { value: number; duration?: number; suffix?: string }) {
  const { ref, inView } = useInView<HTMLSpanElement>({ threshold: 0.4 });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(value);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 4);
      setN(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration]);
  return (
    <span ref={ref} className="tabular-nums">
      {n.toLocaleString()}
      {suffix}
    </span>
  );
}

/** rAF-throttled scroll progress (0 → 1) of an element across the viewport. */
export function useScrollProgress<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1);
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = (vh * 0.6 - r.top) / r.height;
      setProgress(Math.max(0, Math.min(1, p)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return { ref, progress };
}

export function SectionLabel({ index, children, className }: { index: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-primary", className)}>
      <span className="text-muted-foreground">{index}</span>
      {/* <span className="h-px w-8 bg-primary/60" /> */}
      <span>{children}</span>
    </div>
  );
}

/**
 * Link that respects the existing auth state (useAuth → /me).
 * Signed-in users go straight to `to`; signed-out users go through /auth and return afterwards.
 */
export function AuthLink({
  to,
  children,
  className,
  mode = "signin",
}: {
  to: "/community" | "/dashboard";
  children: ReactNode;
  className?: string;
  mode?: "signin" | "signup";
}) {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!pending || loading) return;
    setPending(false);
    if (user) navigate({ to });
    else navigate({ to: "/auth", search: { mode, redirect: to } });
  }, [pending, loading, user, to, mode, navigate]);

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    if (user) return; // normal navigation
    e.preventDefault();
    setPending(true);
  };

  return (
    <Link to={to} onClick={onClick} className={className} aria-busy={pending || undefined}>
      {children}
    </Link>
  );
}
