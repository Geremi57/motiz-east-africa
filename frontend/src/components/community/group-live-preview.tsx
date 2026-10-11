import { useEffect, useRef, useState } from "react";
import { CalendarPlus, Check, ImagePlus, MessageCircle, Reply, Send, Smile, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { GroupImage } from "./group-image";
import { GroupEventCard } from "./group-event-card";
import { PREVIEW_EVENTS, previewMessages, type PreviewEvent, type PreviewMessage } from "@/lib/group-experiences-preview";
import type { MockGroup, MockPerson } from "@/lib/mock-groups";

type ExperienceState = { messages: PreviewMessage[]; events: PreviewEvent[]; attending: string[] };
function useExperience(groupId: number, account: string) {
  const initial = (): ExperienceState => ({ messages: previewMessages(groupId), events: PREVIEW_EVENTS.filter(e => e.groupId === groupId), attending: [] });
  const [state, setState] = useState<ExperienceState>(initial);
  const [ready, setReady] = useState(false);
  const key = `motiz:group-experiences:v1:${account}:${groupId}`;
  useEffect(() => {
    setReady(false);
    try {
      const raw = localStorage.getItem(key);
      const saved = raw ? JSON.parse(raw) : null;
      const valid = saved && Array.isArray(saved.messages) && saved.messages.every((m: PreviewMessage) => typeof m.text === "string" && m.sender && typeof m.sender.firstName === "string") && Array.isArray(saved.events) && saved.events.every((e: PreviewEvent) => typeof e.title === "string" && e.groupId === groupId) && Array.isArray(saved.attending);
      setState(valid ? saved : initial());
    } catch { setState(initial()); }
    setReady(true);
  }, [key, groupId]);
  function update(next: ExperienceState) {
    if (!ready) return;
    try { localStorage.setItem(key, JSON.stringify(next)); setState(next); }
    catch { toast.error("Device storage is full. Your preview change was not saved."); }
  }
  return { state, update, ready };
}

export function GroupLivePreview({ group, me, account, canParticipate, view, isMod }: { group: MockGroup; me: MockPerson; account: string; canParticipate: boolean; view: "chat" | "events"; isMod: boolean }) {
  const { state, update, ready } = useExperience(group.id, account);
  const [text, setText] = useState("");
  const [reply, setReply] = useState<PreviewMessage>();
  const [image, setImage] = useState<string>();
  const [selected, setSelected] = useState<PreviewEvent>();
  const [creating, setCreating] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const history = useRef<HTMLDivElement>(null);
  const [eventForm, setEventForm] = useState({ title: "", date: "", time: "", location: "", description: "" });
  useEffect(() => { if (view === "chat") history.current?.scrollTo({ top: history.current.scrollHeight, behavior: "instant" }); }, [state.messages.length, view]);

  async function attach(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 1_000_000) { toast.error("Choose an image smaller than 1 MB for this device-only preview."); return; }
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === "string") setImage(reader.result); };
    reader.readAsDataURL(file);
  }
  function send() {
    if ((!text.trim() && !image) || !canParticipate) return;
    update({ ...state, messages: [...state.messages, { id: crypto.randomUUID(), sender: me, text: text.trim(), sentAt: new Date().toISOString(), replyTo: reply?.id, image, reactions: 0 }] });
    setText(""); setReply(undefined); setImage(undefined);
  }
  if (view === "chat") return <section className="overflow-hidden rounded-lg border border-border bg-card">
    <header className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border p-4"><div className="min-w-0"><h2 className="font-display text-2xl">The crew room</h2><p className="text-xs text-muted-foreground">Chat preview · saved on this device · not live</p></div><MessageCircle className="size-5 text-primary" /></header>
    <div ref={history} role="log" aria-label="Group chat history" className="h-[420px] space-y-6 overflow-y-auto overscroll-contain p-4 sm:h-[480px] sm:p-6">
      <p className="text-center font-mono text-[10px] uppercase text-muted-foreground">Illustrative conversation · no online status</p>
      {state.messages.map(m => { const context = state.messages.find(x => x.id === m.replyTo); return <div key={m.id} className="flex items-start gap-3">
        <Avatar className="size-8 shrink-0"><AvatarImage src={m.sender.avatar} /><AvatarFallback>{m.sender.firstName[0]}</AvatarFallback></Avatar>
        <div className="min-w-0 max-w-[85%] flex-1"><div className="mb-1 flex flex-wrap items-center gap-2"><span className="text-xs font-semibold">{m.sender.firstName} {m.sender.lastName}</span><time className="text-[10px] text-muted-foreground">{new Date(m.sentAt).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" })}</time></div>
          <div className="rounded-lg rounded-tl-none border border-border bg-secondary/50 p-3">
            {context && <div className="mb-2 border-l-2 border-primary pl-2 text-xs text-muted-foreground"><span className="font-semibold text-primary">{context.sender.firstName}</span><p className="line-clamp-2">{context.text}</p></div>}
            <p className="break-words whitespace-pre-wrap text-sm leading-relaxed">{m.text}</p>{m.image && <GroupImage src={m.image} alt="Shared in group chat" className="mt-2 max-h-52 w-full rounded object-contain" />}
          </div>
          <div className="mt-1 flex gap-1"><Button variant="ghost" size="sm" className="h-7 px-2" disabled={!canParticipate || !ready} aria-label={`React to message from ${m.sender.firstName}`} onClick={() => update({ ...state, messages: state.messages.map(x => x.id === m.id ? { ...x, reactions: x.reactions + 1 } : x) })}>🔥 {m.reactions || ""}</Button><Button variant="ghost" size="sm" className="h-7 px-2 text-muted-foreground" disabled={!canParticipate} onClick={() => setReply(m)}><Reply className="size-3" />Reply</Button></div>
        </div>
      </div>; })}
      {!state.messages.length && <p className="py-12 text-center font-graffiti text-2xl">Every scene starts with a hello.</p>}
    </div>
    <form onSubmit={e => { e.preventDefault(); send(); }} className="border-t border-border bg-background/50 p-3">
      {reply && <div className="mb-2 flex items-center justify-between border-l-2 border-primary pl-3 text-xs"><span className="truncate">Replying to {reply.sender.firstName}: {reply.text}</span><Button type="button" variant="ghost" size="icon" aria-label="Cancel reply" onClick={() => setReply(undefined)}><X /></Button></div>}
      {image && <div className="mb-2 flex items-center gap-3"><GroupImage src={image} alt="Attached image" className="size-14 rounded object-cover" /><Button type="button" variant="ghost" size="sm" onClick={() => setImage(undefined)}>Remove image</Button></div>}
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2"><Input value={text} onChange={e => setText(e.target.value)} disabled={!canParticipate || !ready} aria-label="Chat message" placeholder={canParticipate ? "Say something to the crew…" : "Join the group to chat"} className="h-11" /><Button type="submit" size="icon" className="size-11" disabled={!canParticipate || !ready || (!text.trim() && !image)} aria-label="Send chat message"><Send /></Button></div>
      <div className="mt-2 flex items-center gap-1"><input ref={fileRef} type="file" accept="image/*" hidden onChange={e => attach(e.target.files?.[0])} /><Button type="button" variant="ghost" size="icon" disabled={!canParticipate} aria-label="Attach chat image" title="Attach image" onClick={() => fileRef.current?.click()}><ImagePlus /></Button><Button type="button" variant="ghost" size="icon" disabled={!canParticipate} aria-label="Add wave emoji" title="Add wave emoji" onClick={() => setText(t => t + " 👋")}><Smile /></Button><span className="ml-auto text-[10px] text-muted-foreground">Device-only demo</span></div>
    </form>
  </section>;

  return <section>
    <div className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"><div className="min-w-0"><h2 className="font-graffiti text-2xl">Take it offline.</h2><p className="mt-2 text-xs text-muted-foreground">Illustrative events · attendance is saved on this device only</p></div>{canParticipate && <Button variant="outline" size="icon" aria-label="Create preview event" title="Create preview event" onClick={() => setCreating(true)}><CalendarPlus /></Button>}</div>
    <div className="grid gap-5 sm:grid-cols-2">{state.events.filter(e => !e.cancelled).map(e => <GroupEventCard key={e.id} event={e} onOpen={setSelected} />)}</div>
    {!state.events.some(e => !e.cancelled) && <div className="relative overflow-hidden py-20 text-center"><GroupImage src={group.cover ?? ""} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" /><div className="relative"><h3 className="font-graffiti text-3xl">A reason to get the keys.</h3><p className="mt-3 text-sm">The next great drive starts with an idea.</p>{canParticipate && <Button className="mt-5" onClick={() => setCreating(true)}>Plan a preview event</Button>}</div></div>}
    <Dialog open={!!selected} onOpenChange={open => { if (!open) setSelected(undefined); }}><DialogContent className="max-h-[90dvh] max-w-xl overflow-y-auto">{selected && <><GroupImage src={selected.image} alt={selected.title} className="aspect-[16/9] w-full rounded object-cover" /><DialogTitle className="font-display text-3xl">{selected.title}</DialogTitle><DialogDescription>{selected.description}</DialogDescription><dl className="grid grid-cols-2 gap-4 text-sm"><div><dt className="text-xs text-muted-foreground">When</dt><dd>{selected.date} · {selected.time}</dd></div><div><dt className="text-xs text-muted-foreground">Where</dt><dd>{selected.location}</dd></div><div><dt className="text-xs text-muted-foreground">Organizer</dt><dd>{selected.organizer}</dd></div><div><dt className="text-xs text-muted-foreground">Status</dt><dd>Illustrative, not a confirmed event</dd></div></dl><Button disabled={!canParticipate} onClick={() => { const going = state.attending.includes(selected.id); update({ ...state, attending: going ? state.attending.filter(id => id !== selected.id) : [...state.attending, selected.id] }); }}>{state.attending.includes(selected.id) ? <><Check />Going · on this device</> : "I'm interested · preview"}</Button>{isMod && <Button variant="outline" onClick={() => { update({ ...state, events: state.events.map(e => e.id === selected.id ? { ...e, cancelled: true } : e) }); setSelected(undefined); }}>Cancel preview event</Button>}<p className="text-xs text-muted-foreground">No organizer is notified. Live events, attendance and notifications need backend integration.</p></>}</DialogContent></Dialog>
    <Dialog open={creating} onOpenChange={setCreating}><DialogContent className="max-h-[90dvh] overflow-y-auto"><DialogTitle className="font-display text-3xl">Give the crew a plan.</DialogTitle><DialogDescription>Create an illustrative event saved on this device, not a public invitation.</DialogDescription><form className="space-y-4" onSubmit={e => { e.preventDefault(); if (!canParticipate) return; update({ ...state, events: [...state.events, { ...eventForm, id: crypto.randomUUID(), groupId: group.id, time: `${eventForm.time} EAT`, organizer: me.firstName, image: group.cover ?? "", type: "Community gathering" }] }); setCreating(false); }}><label className="block text-sm">Event name<Input required value={eventForm.title} onChange={e => setEventForm(f => ({ ...f, title: e.target.value }))} className="mt-1" /></label><div className="grid grid-cols-2 gap-3"><label className="text-sm">Date<Input type="date" required value={eventForm.date} onChange={e => setEventForm(f => ({ ...f, date: e.target.value }))} /></label><label className="text-sm">Time (EAT)<Input type="time" required value={eventForm.time} onChange={e => setEventForm(f => ({ ...f, time: e.target.value }))} /></label></div><label className="block text-sm">Location<Input required value={eventForm.location} onChange={e => setEventForm(f => ({ ...f, location: e.target.value }))} /></label><label className="block text-sm">Details<Textarea required value={eventForm.description} onChange={e => setEventForm(f => ({ ...f, description: e.target.value }))} /></label><Button type="submit">Save preview event</Button></form></DialogContent></Dialog>
  </section>;
}