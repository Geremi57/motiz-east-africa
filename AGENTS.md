# Architecture rules
- Keep the existing Go cookie-session authentication and frontend workspace intact; Cloud does not replace existing accounts.
- Groups demo data stays in a dedicated typed mock module; device-local, versioned snapshots persist demo interactions without creating a real Groups backend.
- AI matching uses server-only Lovable Gateway helpers and TanStack server boundaries; candidate content and credentials never originate from client-controlled prompts.
- Build scripts expose frontend build output at the repository-root dist directory because deployment inspects that location.
- Shared group imagery is bundled locally and rendered through a reusable fallback image component to avoid blocked remote photo services.