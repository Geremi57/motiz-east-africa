import { useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ImagePlus, Send, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/lib/auth";
import { useMessagesPreview } from "./messages-context";

const MAX_ATTACHMENT_BYTES = 1_000_000;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Could not read that image."));
    };
    reader.onerror = () => reject(reader.error ?? new Error("Could not read that image."));
    reader.readAsDataURL(file);
  });
}

export function MessageComposer({ conversationId }: { conversationId: string }) {
  const { user } = useAuth();
  const { sendMessage } = useMessagesPreview();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  const [text, setText] = useState("");
  const [image, setImage] = useState<string>();
  const [attaching, setAttaching] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  if (!user) {
    return (
      <div className="shrink-0 border-t border-border bg-card/95 p-3 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium">Sign in to reply</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              You can browse this preview, but writing needs a MotiZ account.
            </p>
          </div>
          <Button asChild className="shrink-0">
            <Link to="/auth" search={{ mode: "signin", redirect: pathname }}>
              Sign in
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  function resizeTextarea(element: HTMLTextAreaElement) {
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 128)}px`;
  }

  function handleTextChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setText(event.target.value);
    resizeTextarea(event.target);
  }

  function submit() {
    if (!text.trim() && !image) return;

    if (sendMessage(conversationId, { text, image })) {
      setText("");
      setImage(undefined);
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
        textareaRef.current.focus();
      }
    } else {
      toast.error("That message couldn't be added to this preview.");
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submit();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  }

  async function handleAttachment(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Choose an image file for this preview.");
      return;
    }

    if (file.size > MAX_ATTACHMENT_BYTES) {
      toast.error("Choose an image smaller than 1 MB for this device-only preview.");
      return;
    }

    setAttaching(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setImage(dataUrl);
    } catch {
      toast.error("That image couldn't be read. Try another file.");
    } finally {
      setAttaching(false);
    }
  }

  const canSend = Boolean(text.trim() || image);

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      aria-label="Message composer"
      className="shrink-0 border-t border-border bg-card/95 p-3 sm:p-4"
    >
      {image && (
        <div className="mb-2 flex items-center gap-3 rounded-lg border border-border/80 bg-background/60 p-2">
          <img
            src={image}
            alt="Attached preview"
            className="h-14 w-14 shrink-0 rounded-md object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium">Image attached</p>
            <p className="mt-0.5 text-[10px] text-muted-foreground">
              Stored on this device only
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0"
            aria-label="Remove attached image"
            onClick={() => setImage(undefined)}
          >
            <X />
          </Button>
        </div>
      )}

      <div className="flex items-end gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleAttachment}
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-11 w-11 shrink-0"
          aria-label="Attach an image"
          title="Attach an image (device preview)"
          disabled={attaching}
          onClick={() => fileInputRef.current?.click()}
        >
          <ImagePlus />
        </Button>

        <Textarea
          ref={textareaRef}
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder="Write a message…"
          aria-label="Message"
          className="max-h-32 min-h-11 flex-1 resize-none border-border/80 bg-background/60 py-3 text-sm"
        />

        <Button
          type="submit"
          size="icon"
          className="h-11 w-11 shrink-0"
          aria-label="Send message"
          disabled={!canSend}
        >
          <Send />
        </Button>
      </div>

      <div className="mt-2 flex items-center justify-between gap-3 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
        <span className="hidden sm:inline">Enter to send · Shift+Enter for a new line</span>
        <span className="sm:ml-auto">Preview · saved on this device</span>
      </div>
    </form>
  );
}
