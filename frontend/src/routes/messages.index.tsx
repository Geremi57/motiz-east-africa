import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CarFront, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GroupImage } from "@/components/community/group-image";
import { groupMedia } from "@/lib/group-media";

export const Route = createFileRoute("/messages/")({
  component: MessagesEmptyState,
});

function MessagesEmptyState() {
  return (
    <div className="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      <GroupImage
        src={groupMedia.meet}
        alt=""
        className="absolute inset-0 h-full w-full object-cover opacity-[0.14]"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-card/55 via-card/85 to-card" />
      <div className="absolute inset-0 grid-bg opacity-[0.12]" />

      <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center px-6 py-10 text-center sm:px-10">
        <span className="grid h-16 w-16 place-items-center rounded-2xl border border-primary/30 bg-primary/10 text-primary shadow-glow">
          <CarFront className="h-7 w-7" />
        </span>

        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.25em] text-primary">
          // Your garage line
        </p>
        <h2 className="mt-2 font-graffiti text-4xl leading-tight sm:text-5xl">
          Pick a conversation.
        </h2>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
          Parts runs, meet plans, build advice and road stories — the people you
          roll with are one thread away.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded border border-primary/30 bg-primary/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-primary">
            <LockKeyhole className="h-3 w-3" /> Preview inbox
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
            Saved on this device
          </span>
        </div>

        <Button asChild variant="outline" className="mt-7">
          <Link to="/community">
            Find people in Community <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="relative border-t border-border/60 px-6 py-3 text-center font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
        MotiZ direct lines · live delivery arrives with the messaging service
      </div>
    </div>
  );
}
