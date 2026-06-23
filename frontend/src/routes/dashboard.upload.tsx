import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Upload, Video, FileText, X } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/dashboard/upload")({
  component: UploadPage,
});

function UploadPage() {
  const [mode, setMode] = useState<"video" | "manual">("video");
  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <div className="text-xs uppercase tracking-[0.25em] text-primary">// New upload</div>
        <h1 className="mt-1 font-display text-4xl">Share what you know.</h1>
        <p className="text-muted-foreground">
          Upload a tutorial video or a full service manual. We handle hosting and payouts.
        </p>
      </div>

      <div className="flex rounded-md border border-border p-1">
        {[
          { id: "video", label: "Video Tutorial", icon: Video },
          { id: "manual", label: "Service Manual", icon: FileText },
        ].map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id as typeof mode)}
            className={`flex flex-1 items-center justify-center gap-2 rounded px-4 py-2 text-sm font-medium transition ${
              mode === m.id ? "bg-primary text-primary-foreground" : "text-muted-foreground"
            }`}
          >
            <m.icon className="h-4 w-4" /> {m.label}
          </button>
        ))}
      </div>

      <form className="panel space-y-6 rounded-lg p-6">
        <div>
          <Label className="text-xs uppercase tracking-widest text-muted-foreground">
            {mode === "video" ? "Video file" : "Manual PDF"}
          </Label>
          <div className="mt-2 flex flex-col items-center justify-center rounded-md border-2 border-dashed border-border bg-background py-12">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Upload className="h-6 w-6" />
            </div>
            <div className="mt-4 text-sm font-medium">Drop your {mode === "video" ? "MP4/MOV" : "PDF"} here</div>
            <div className="mt-1 text-xs text-muted-foreground">
              {mode === "video" ? "Up to 2 GB · 4K supported" : "Up to 500 MB"}
            </div>
            <Button type="button" variant="outline" size="sm" className="mt-4">
              Choose file
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" placeholder={mode === "video" ? "e.g. Replacing valve cover gasket on 2009 Camry" : "e.g. Honda Civic Complete Service Manual"} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="vehicle">Vehicle</Label>
            <Input id="vehicle" placeholder="Toyota Camry 2007–2011" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="category">Category</Label>
            <select id="category" className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
              {["Engine", "Brakes", "Electrical", "Transmission", "Exhaust", "Diagnostics"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <Label htmlFor="desc">Description</Label>
            <Textarea id="desc" rows={4} placeholder="What problem does this solve? What tools are needed?" />
          </div>
          {mode === "video" ? (
            <div className="space-y-1.5">
              <Label htmlFor="diff">Difficulty</Label>
              <select id="diff" className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option>Easy</option><option>Medium</option><option>Hard</option>
              </select>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label htmlFor="price">Price (USD)</Label>
              <Input id="price" type="number" placeholder="29" />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="access">Access</Label>
            <select id="access" className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
              <option>Free</option><option>Pro only</option>
            </select>
          </div>
        </div>

        <div>
          <Label className="text-xs uppercase tracking-widest text-muted-foreground">Tags</Label>
          <div className="mt-2 flex flex-wrap gap-2">
            {["Honda", "Engine", "Gaskets"].map((t) => (
              <Badge key={t} variant="secondary" className="gap-1">
                {t}
                <X className="h-3 w-3 cursor-pointer" />
              </Badge>
            ))}
            <Input className="h-7 w-32" placeholder="Add tag…" />
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-border pt-6">
          <Button type="button" variant="ghost">Save draft</Button>
          <Button type="submit" size="lg"><Upload className="h-4 w-4" /> Publish</Button>
        </div>
      </form>
    </div>
  );
}
