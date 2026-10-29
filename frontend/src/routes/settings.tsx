import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { API_URL } from "@/lib/api";
import {
  User as UserIcon,
  ShieldCheck,
  Lock,
  Bell,
  Car,
  Receipt,
  Wrench,
  Megaphone,
  TriangleAlert,
  Eye,
  Save,
  Plus,
  LogOut,
  Monitor,
  Smartphone,
  Trash2,
  Download,
  PauseCircle,
  Image as ImageIcon,
  BadgeCheck,
  BarChart3,
  Users as UsersIcon,
  Star,
  BookOpen,
  Upload as UploadIcon,
} from "lucide-react";

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { LoadingScreen } from "@/components/ui/loading-screen";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — MotiZ" },
      {
        name: "description",
        content:
          "Manage your MotiZ account: profile details, privacy, notifications, security, vehicles and purchases.",
      },
      { property: "og:title", content: "Settings — MotiZ" },
      {
        property: "og:description",
        content: "Manage your MotiZ account, privacy, notifications and security preferences.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: SettingsPage,
});

type SectionId =
  | "profile"
  | "account"
  | "privacy"
  | "notifications"
  | "security"
  | "vehicles"
  | "purchases"
  | "mechanic"
  | "business"
  | "danger";

type Role = "customer" | "mechanic" | "admin" | "business";

/* ------------------------------------------------------------------ */
/* Shell                                                               */
/* ------------------------------------------------------------------ */

function SettingsPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [section, setSection] = useState<SectionId>("profile");


  const avatarInputRef = useRef<HTMLInputElement>(null);
const [avatar, setAvatar] = useState<string | null>(user?.avatar ?? null);
const [uploadingAvatar, setUploadingAvatar] = useState(false);

useEffect(() => {
  setAvatar(user?.avatar ?? null);
}, [user?.avatar]);

const handleAvatarChange = async (
  event: React.ChangeEvent<HTMLInputElement>,
) => {
  const file = event.target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    toast.error("Please select an image.");
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    toast.error("Avatar must be smaller than 2 MB.");
    return;
  }

  const formData = new FormData();
  formData.append("avatar", file);

  try {
    setUploadingAvatar(true);

    const response = await fetch(`${API_URL}/me/avatar`, {
      method: "POST",
      credentials: "include",
      body: formData,
    });

    if (!response.ok) {
      const message = await response.text();
      throw new Error(message || "Failed to upload avatar");
    }

    const data = await response.json();

    setAvatar(data.avatar);

    toast.success("Avatar updated");
  } catch (error) {
    console.error("Avatar upload failed:", error);
    toast.error("Failed to update avatar");
  } finally {
    setUploadingAvatar(false);
    event.target.value = "";
  }
};

  useEffect(() => {
    if (!loading && !user) {
      navigate({ to: "/auth", search: { mode: "signin" } });
    }
  }, [loading, user, navigate]);

  const role = ((user?.role ?? "customer") as Role);

  const nav = useMemo(() => {
    const base: { id: SectionId; label: string; icon: typeof UserIcon }[] = [
      { id: "profile", label: "Profile", icon: UserIcon },
      { id: "account", label: "Account", icon: ShieldCheck },
      { id: "privacy", label: "Privacy", icon: Eye },
      { id: "notifications", label: "Notifications", icon: Bell },
      { id: "security", label: "Security", icon: Lock },
      { id: "vehicles", label: "Vehicles", icon: Car },
      { id: "purchases", label: "Purchases", icon: Receipt },
    ];
    if (role === "mechanic") base.push({ id: "mechanic", label: "Mechanic tools", icon: Wrench });
    if (role === "business") base.push({ id: "business", label: "Business", icon: Megaphone });
    base.push({ id: "danger", label: "Danger zone", icon: TriangleAlert });
    return base;
  }, [role]);

  if (loading) return <LoadingScreen />;
  if (!user) return null;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 md:py-12">
        <header className="mb-6">
          <h1 className="font-display text-4xl tracking-wider md:text-5xl">Settings</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your account, privacy and preferences. Public info lives on your profile.
          </p>
        </header>

        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Sidebar (desktop) / horizontal tabs (mobile) */}
          <nav className="lg:w-60 lg:flex-shrink-0">
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
              {nav.map((n) => {
                const active = section === n.id;
                const danger = n.id === "danger";
                return (
                  <button
                    key={n.id}
                    onClick={() => setSection(n.id)}
                    className={`flex flex-shrink-0 items-center gap-2.5 rounded-md px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : danger
                          ? "text-destructive hover:bg-destructive/10"
                          : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    }`}
                  >
                    <n.icon className="h-4 w-4" />
                    <span className="whitespace-nowrap">{n.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>

          <div className="min-w-0 flex-1 space-y-6">
            {section === "profile" && <ProfileSection role={role} user={user} />}
            {section === "account" && <AccountSection user={user} />}
            {section === "privacy" && <PrivacySection />}
            {section === "notifications" && <NotificationsSection />}
            {section === "security" && <SecuritySection />}
            {section === "vehicles" && <VehiclesSection />}
            {section === "purchases" && <PurchasesSection />}
            {section === "mechanic" && <MechanicSection />}
            {section === "business" && <BusinessSection />}
            {section === "danger" && <DangerSection />}
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Primitives                                                          */
/* ------------------------------------------------------------------ */

function Panel({
  title,
  description,
  children,
  footer,
  tone = "default",
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  tone?: "default" | "danger";
}) {
  return (
    <section
      className={`rounded-xl border bg-card shadow transition-colors ${
        tone === "danger" ? "border-destructive/40" : "border-border"
      }`}
    >
      <div className="border-b border-border/70 px-5 py-4">
        <h2
          className={`font-display text-xl tracking-wide ${tone === "danger" ? "text-destructive" : ""}`}
        >
          {title}
        </h2>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="space-y-5 px-5 py-5">{children}</div>
      {footer && (
        <div className="flex items-center justify-end gap-3 border-t border-border/70 px-5 py-4">
          {footer}
        </div>
      )}
    </section>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-xs uppercase tracking-widest text-muted-foreground">{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function ToggleRow({
  label,
  description,
  defaultChecked = false,
  onToggle,
}: {
  label: string;
  description?: string;
  defaultChecked?: boolean;
  onToggle?: (v: boolean) => void;
}) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <div className="flex items-start justify-between gap-4 rounded-lg border border-border/60 px-4 py-3 transition-colors hover:border-border">
      <div className="min-w-0">
        <div className="text-sm font-medium">{label}</div>
        {description && <div className="text-xs text-muted-foreground">{description}</div>}
      </div>
      <Switch
        checked={checked}
        onCheckedChange={(v) => {
          setChecked(v);
          onToggle?.(v);
          toast.success(`${label} ${v ? "enabled" : "disabled"}`);
        }}
      />
    </div>
  );
}

function ShortcutCard({
  icon: Icon,
  title,
  description,
  onClick,
}: {
  icon: typeof UserIcon;
  title: string;
  description: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick ?? (() => toast("Coming soon", { description: title }))}
      className="flex w-full items-start gap-3 rounded-lg border border-border/60 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:shadow"
    >
      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md bg-primary/15 text-primary">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <div className="text-sm font-semibold">{title}</div>
        <div className="text-xs text-muted-foreground">{description}</div>
      </div>
    </button>
  );
}

function useDirtyForm<T extends Record<string, string>>(initial: T) {
  const [values, setValues] = useState<T>(initial);
  const dirty = useMemo(
    () => Object.keys(initial).some((k) => values[k] !== initial[k]),
    [values, initial],
  );
  const set = (key: keyof T) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));
  return { values, set, dirty, setValues };
}

function SaveBar({ dirty, onSave }: { dirty: boolean; onSave: () => void }) {
  return (
    <>
      {dirty && (
        <span className="mr-auto text-xs uppercase tracking-widest text-primary">
          Unsaved changes
        </span>
      )}
      <Button disabled={!dirty} onClick={onSave}>
        <Save className="h-4 w-4" /> Save changes
      </Button>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

function ProfileSection({ role, user }: { role: Role; user: any }) {
  
  const initial = useMemo(
    () => ({
      displayName: user.firstname ?? "",
      username: (user.firstname ?? "user").toLowerCase().replace(/\s+/g, ""),
      bio: "",
      about: user.aboutme ?? "",
      location: "Nairobi, Kenya",
      website: "",
      phone: "",
      birthday: "",
    }),
    [user],
  );
  const form = useDirtyForm(initial);

  const avatarInputRef = useRef<HTMLInputElement>(null);
const [avatar, setAvatar] = useState<string | null>(user?.avatar ?? null);
const [uploadingAvatar, setUploadingAvatar] = useState(false);

useEffect(() => {
  setAvatar(user?.avatar ?? null);
}, [user?.avatar]);

const handleAvatarChange = async (
  event: React.ChangeEvent<HTMLInputElement>,
) => {
  const file = event.target.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("image/")) {
    toast.error("Please select an image.");
    return;
  }

  if (file.size > 2 * 1024 * 1024) {
    toast.error("Avatar must be smaller than 2 MB.");
    return;
  }

  const formData = new FormData();
  formData.append("avatar", file);

  try {
    setUploadingAvatar(true);

    const response = await fetch(`${API_URL}/me/avatar`, {
      method: "POST",
      credentials: "include",
      body: formData,
    });

    if (!response.ok) {
      const message = await response.text();
      throw new Error(message || "Failed to upload avatar");
    }

    const data = await response.json();

    setAvatar(data.avatar);

    toast.success("Avatar updated");
  } catch (error) {
    console.error("Avatar upload failed:", error);
    toast.error("Failed to update avatar");
  } finally {
    setUploadingAvatar(false);
    event.target.value = "";
  }
};

  const mechInitial = useMemo(
    () => ({
      garage: user.shopName ?? "",
      years: "",
      brands: "",
      certifications: "",
      address: "",
      hours: "Mon–Sat, 8:00 – 18:00",
    }),
    [user],
  );
  const mech = useDirtyForm(mechInitial);

  const bizInitial = useMemo(
    () => ({
      businessName: user.shopName ?? "",
      businessDescription: "",
      contact: "",
      website: "",
      logo: "",
    }),
    [user],
  );
  const biz = useDirtyForm(bizInitial);

  return (
    <>
      <Panel
        title="Public profile"
        description="This information appears on your public MotiZ profile."
        footer={
          <SaveBar
            dirty={form.dirty}
            onSave={() => toast.success("Profile updated", { description: "Your public profile has been refreshed." })}
          />
        }
      >
        <div className="grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">


         <div className="flex items-center gap-4">
  <div className="h-20 w-20 overflow-hidden rounded-full bg-primary">
    {avatar ? (
      <img
        src={`${API_URL}${avatar.startsWith("/") ? avatar : `/${avatar}`}`}
        alt={`${user.firstname ?? ""} ${user.lastname ?? ""}`.trim() || "Avatar"}
        className="h-full w-full object-cover"
      />
    ) : (
      <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-primary-foreground">
        {(user.firstname?.[0] ?? "M").toUpperCase()}
      </div>
    )}
  </div>

  <div className="space-y-2">
    <input
      ref={avatarInputRef}
      type="file"
      accept="image/png,image/jpeg"
      className="hidden"
      onChange={handleAvatarChange}
    />

    <Button
      variant="outline"
      size="sm"
      disabled={uploadingAvatar}
      onClick={() => avatarInputRef.current?.click()}
    >
      <ImageIcon className="h-4 w-4" />
      {uploadingAvatar ? "Uploading..." : "Change avatar"}
    </Button>

    <p className="text-xs text-muted-foreground">
      JPG or PNG, max 2 MB.
    </p>
  </div>
</div>



          <div className="rounded-lg border border-dashed border-border p-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium">Cover image</div>
                <div className="text-xs text-muted-foreground">1600 × 400 recommended.</div>
              </div>
              <Button variant="outline" size="sm" onClick={() => toast("Cover upload coming soon")}>
                Upload
              </Button>
            </div>
          </div>
        </div>

        <Separator />

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Display name">
            <Input value={form.values.displayName} onChange={form.set("displayName")} />
          </Field>
          <Field label="Username" hint="motiz.app/profile/your-username">
            <Input value={form.values.username} onChange={form.set("username")} />
          </Field>
        </div>

        <Field label="Bio" hint="A short one-liner shown under your name.">
          <Input
            value={form.values.bio}
            onChange={form.set("bio")}
            placeholder="Diesel specialist. Land Cruiser fanatic."
          />
        </Field>

        <Field label="About me">
          <Textarea
            rows={5}
            value={form.values.about}
            onChange={form.set("about")}
            placeholder="Tell the community about yourself..."
          />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Location">
            <Input value={form.values.location} onChange={form.set("location")} />
          </Field>
          <Field label="Website">
            <Input
              value={form.values.website}
              onChange={form.set("website")}
              placeholder="https://"
            />
          </Field>
          <Field label="Phone number">
            <Input value={form.values.phone} onChange={form.set("phone")} placeholder="+254 ..." />
          </Field>
          <Field label="Birthday (optional)">
            <Input type="date" value={form.values.birthday} onChange={form.set("birthday")} />
          </Field>
        </div>
      </Panel>

      {role === "mechanic" && (
        <Panel
          title="Mechanic details"
          description="Shown on your profile to help customers find and trust you."
          footer={
            <SaveBar dirty={mech.dirty} onSave={() => toast.success("Mechanic details saved")} />
          }
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Garage name">
              <Input value={mech.values.garage} onChange={mech.set("garage")} />
            </Field>
            <Field label="Years of experience">
              <Input type="number" value={mech.values.years} onChange={mech.set("years")} />
            </Field>
          </div>
          <Field label="Brands serviced" hint="Comma separated, e.g. Toyota, Nissan, Isuzu">
            <Input value={mech.values.brands} onChange={mech.set("brands")} />
          </Field>
          <Field label="Certifications">
            <Textarea rows={3} value={mech.values.certifications} onChange={mech.set("certifications")} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Business address">
              <Input value={mech.values.address} onChange={mech.set("address")} />
            </Field>
            <Field label="Working hours">
              <Input value={mech.values.hours} onChange={mech.set("hours")} />
            </Field>
          </div>
        </Panel>
      )}

      {role === "business" && (
        <Panel
          title="Business details"
          description="Public information for your business or sponsor account."
          footer={<SaveBar dirty={biz.dirty} onSave={() => toast.success("Business details saved")} />}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Business name">
              <Input value={biz.values.businessName} onChange={biz.set("businessName")} />
            </Field>
            <Field label="Website">
              <Input value={biz.values.website} onChange={biz.set("website")} placeholder="https://" />
            </Field>
          </div>
          <Field label="Business description">
            <Textarea rows={4} value={biz.values.businessDescription} onChange={biz.set("businessDescription")} />
          </Field>
          <Field label="Contact information" hint="Phone, email or WhatsApp shown to customers.">
            <Input value={biz.values.contact} onChange={biz.set("contact")} />
          </Field>
          <Field label="Company logo">
            <Button variant="outline" size="sm" onClick={() => toast("Logo upload coming soon")}>
              <ImageIcon className="h-4 w-4" /> Upload logo
            </Button>
          </Field>
        </Panel>
      )}
    </>
  );
}

function AccountSection({ user }: { user: any }) {
  const form = useDirtyForm({ email: user.email ?? "", username: (user.firstname ?? "").toLowerCase() });
  const [pwd, setPwd] = useState({ current: "", next: "", confirm: "" });
  const pwdReady = pwd.current && pwd.next.length >= 8 && pwd.next === pwd.confirm;

  return (
    <>
      <Panel
        title="Account"
        description="Your login identity on MotiZ."
        footer={<SaveBar dirty={form.dirty} onSave={() => toast.success("Account updated")} />}
      >
        <Field label="Email">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input value={form.values.email} onChange={form.set("email")} className="flex-1" />
            <Badge className="w-fit gap-1 bg-primary/15 text-primary hover:bg-primary/15">
              <BadgeCheck className="h-3 w-3" /> Verified
            </Badge>
          </div>
        </Field>
        <Field label="Username">
          <Input value={form.values.username} onChange={form.set("username")} />
        </Field>
      </Panel>

      <Panel
        title="Change password"
        description="Use at least 8 characters with a mix of letters and numbers."
        footer={
          <Button
            disabled={!pwdReady}
            onClick={() => {
              setPwd({ current: "", next: "", confirm: "" });
              toast.success("Password changed");
            }}
          >
            <Lock className="h-4 w-4" /> Update password
          </Button>
        }
      >
        <Field label="Current password">
          <Input
            type="password"
            value={pwd.current}
            onChange={(e) => setPwd((p) => ({ ...p, current: e.target.value }))}
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="New password">
            <Input
              type="password"
              value={pwd.next}
              onChange={(e) => setPwd((p) => ({ ...p, next: e.target.value }))}
            />
          </Field>
          <Field
            label="Confirm new password"
            hint={pwd.confirm && pwd.next !== pwd.confirm ? "Passwords do not match." : undefined}
          >
            <Input
              type="password"
              value={pwd.confirm}
              onChange={(e) => setPwd((p) => ({ ...p, confirm: e.target.value }))}
            />
          </Field>
        </div>
      </Panel>

      <Panel title="Two-factor authentication" description="Add an extra layer of protection.">
        <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-dashed border-border p-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-sm font-medium">Authenticator app</div>
            <div className="text-xs text-muted-foreground">Coming soon to MotiZ accounts.</div>
          </div>
          <Button variant="outline" size="sm" disabled>
            Set up 2FA
          </Button>
        </div>
      </Panel>
    </>
  );
}

function PrivacySection() {
  const audience = [
    { value: "everyone", label: "Everyone" },
    { value: "followers", label: "Followers only" },
    { value: "nobody", label: "No one" },
  ];
  return (
    <>
      <Panel title="Privacy" description="Control what others can see and do on your profile.">
        <ToggleRow label="Public profile" description="Anyone can view your profile page." defaultChecked />
        <ToggleRow label="Show email" description="Display your email on your public profile." />
        <ToggleRow label="Show phone" description="Display your phone number publicly." />
        <ToggleRow label="Allow direct messages" description="Let members message you." defaultChecked />
        <ToggleRow label="Allow group invitations" description="Members can invite you to groups." defaultChecked />
      </Panel>

      <Panel title="Interactions" description="Choose who can interact with your content.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Who can comment on my posts">
            <Select defaultValue="everyone">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {audience.map((a) => (
                  <SelectItem key={a.value} value={a.value}>
                    {a.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Who can tag me">
            <Select defaultValue="followers">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {audience.map((a) => (
                  <SelectItem key={a.value} value={a.value}>
                    {a.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
      </Panel>
    </>
  );
}

function NotificationsSection() {
  const items: { label: string; description: string; on?: boolean }[] = [
    { label: "Comments", description: "Someone comments on your post.", on: true },
    { label: "Likes", description: "Someone likes your post or video.", on: true },
    { label: "Replies", description: "Replies to your comments.", on: true },
    { label: "Reviews", description: "A customer leaves you a review.", on: true },
    { label: "Messages", description: "New direct messages.", on: true },
    { label: "Community mentions", description: "Someone mentions @you.", on: true },
    { label: "Tutorial purchases", description: "A manual or tutorial is purchased.", on: true },
    { label: "Marketing emails", description: "Product news and offers from MotiZ." },
  ];
  return (
    <Panel title="Notifications" description="Choose what MotiZ should notify you about.">
      {items.map((i) => (
        <ToggleRow key={i.label} label={i.label} description={i.description} defaultChecked={i.on} />
      ))}
    </Panel>
  );
}

function SecuritySection() {
  const sessions = [
    {
      id: "s1",
      device: "Chrome on macOS",
      location: "Nairobi, Kenya",
      last: "Active now",
      current: true,
      icon: Monitor,
    },
    {
      id: "s2",
      device: "MotiZ App on Android",
      location: "Mombasa, Kenya",
      last: "2 hours ago",
      current: false,
      icon: Smartphone,
    },
    {
      id: "s3",
      device: "Safari on iPhone",
      location: "Kampala, Uganda",
      last: "Yesterday, 21:04",
      current: false,
      icon: Smartphone,
    },
  ];

  const history = [
    { when: "Today, 08:12", what: "Successful sign-in", where: "Nairobi, Kenya" },
    { when: "Yesterday, 21:04", what: "Successful sign-in", where: "Kampala, Uganda" },
    { when: "Mon, 14:33", what: "Password changed", where: "Nairobi, Kenya" },
  ];

  return (
    <>
      <Panel
        title="Active sessions"
        description="Devices currently signed in to your account."
        footer={
          <Button variant="outline" onClick={() => toast.success("Signed out of other devices")}>
            <LogOut className="h-4 w-4" /> Log out of other devices
          </Button>
        }
      >
        {sessions.map((s) => (
          <div
            key={s.id}
            className="flex items-center justify-between gap-4 rounded-lg border border-border/60 px-4 py-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-secondary text-muted-foreground">
                <s.icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <span className="truncate">{s.device}</span>
                  {s.current && (
                    <Badge className="bg-primary/15 text-primary hover:bg-primary/15">
                      This device
                    </Badge>
                  )}
                </div>
                <div className="truncate text-xs text-muted-foreground">
                  {s.location} · {s.last}
                </div>
              </div>
            </div>
            {!s.current && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toast.success(`Session revoked: ${s.device}`)}
              >
                Revoke
              </Button>
            )}
          </div>
        ))}
      </Panel>

      <Panel title="Recent login history">
        <ul className="space-y-3">
          {history.map((h, i) => (
            <li key={i} className="flex items-start justify-between gap-4 text-sm">
              <div>
                <div className="font-medium">{h.what}</div>
                <div className="text-xs text-muted-foreground">{h.where}</div>
              </div>
              <span className="whitespace-nowrap text-xs text-muted-foreground">{h.when}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}

function VehiclesSection() {
  const vehicles = [
    { id: "v1", name: "Toyota Land Cruiser Prado", year: "2016", plate: "KDA 214X", primary: true },
    { id: "v2", name: "Nissan Note", year: "2013", plate: "KCX 889P", primary: false },
  ];
  return (
    <Panel
      title="My vehicles"
      description="Save your vehicles for faster, more accurate help. Full management is coming soon."
      footer={
        <Button variant="outline" onClick={() => toast("Add vehicle coming soon")}>
          <Plus className="h-4 w-4" /> Add vehicle
        </Button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {vehicles.map((v) => (
          <div key={v.id} className="rounded-lg border border-border/60 p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{v.name}</div>
                <div className="text-xs text-muted-foreground">
                  {v.year} · {v.plate}
                </div>
              </div>
              {v.primary && (
                <Badge className="bg-primary/15 text-primary hover:bg-primary/15">Primary</Badge>
              )}
            </div>
            <div className="mt-3 space-y-1 text-xs text-muted-foreground">
              <div>VIN — not saved yet</div>
              <div>Service history — coming soon</div>
            </div>
            <div className="mt-3 flex gap-2">
              <Button variant="outline" size="sm" disabled>
                Set primary
              </Button>
              <Button variant="ghost" size="sm" disabled>
                Remove
              </Button>
            </div>
          </div>
        ))}
        <button
          onClick={() => toast("Add vehicle coming soon")}
          className="flex min-h-[140px] items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
        >
          <Plus className="mr-2 h-4 w-4" /> Add a vehicle
        </button>
      </div>
    </Panel>
  );
}

function PurchasesSection() {
  return (
    <>
      <Panel title="Subscription" description="Your current MotiZ plan.">
        <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-border/60 p-4 sm:flex-row sm:items-center">
          <div>
            <div className="font-display text-2xl tracking-wide">Driver</div>
            <div className="text-xs text-muted-foreground">Renews on 12 Sep 2026</div>
          </div>
          <Button variant="outline" size="sm" onClick={() => toast("Billing portal coming soon")}>
            Manage plan
          </Button>
        </div>
      </Panel>

      <Panel title="Purchased manuals">
        <div className="space-y-3">
          {[
            { title: "Toyota Hilux 2015–2020 Service Manual", date: "18 Jul 2026", amount: "KSh 1,200" },
            { title: "Nissan Note E12 Wiring Diagrams", date: "02 Jun 2026", amount: "KSh 850" },
          ].map((p) => (
            <div
              key={p.title}
              className="flex items-center justify-between gap-4 rounded-lg border border-border/60 px-4 py-3"
            >
              <div className="min-w-0">
                <div className="truncate text-sm font-medium">{p.title}</div>
                <div className="text-xs text-muted-foreground">{p.date}</div>
              </div>
              <div className="flex flex-shrink-0 items-center gap-3">
                <span className="text-sm font-semibold">{p.amount}</span>
                <Button variant="ghost" size="sm" onClick={() => toast("Receipt coming soon")}>
                  <Receipt className="h-4 w-4" /> Receipt
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}

function MechanicSection() {
  return (
    <Panel title="Mechanic tools" description="Shortcuts to manage your content and customers.">
      <div className="grid gap-4 sm:grid-cols-2">
        <ShortcutCard icon={UploadIcon} title="Upload tutorial" description="Publish a new video repair guide." />
        <ShortcutCard icon={BookOpen} title="Upload service manual" description="Sell a PDF manual on MotiZ." />
        <ShortcutCard icon={BarChart3} title="Tutorial analytics" description="Views, watch time and revenue." />
        <ShortcutCard icon={UsersIcon} title="Manage customers" description="Bookings, messages and follow-ups." />
        <ShortcutCard icon={Star} title="Respond to reviews" description="Reply to customer feedback." />
      </div>
    </Panel>
  );
}

function BusinessSection() {
  return (
    <Panel title="Sponsor & business" description="Manage your presence across MotiZ.">
      <div className="grid gap-4 sm:grid-cols-2">
        <ShortcutCard icon={Megaphone} title="Manage advertisements" description="Create and edit sponsored posts." />
        <ShortcutCard icon={BarChart3} title="Ad analytics" description="Impressions, clicks and spend." />
        <ShortcutCard icon={UserIcon} title="Business profile" description="Update your public business page." />
        <ShortcutCard icon={Receipt} title="Products" description="Coming soon — list parts and services." />
      </div>
    </Panel>
  );
}

function DangerSection() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const confirmAction = async (kind: "deactivate" | "delete") => {
    if (kind === "deactivate") {
      toast.success("Account deactivated", { description: "You can reactivate by signing in again." });
    } else {
      toast.success("Account deletion requested", {
        description: "You have 30 days to cancel this request.",
      });
    }
    await signOut();
    navigate({ to: "/auth", search: { mode: "signin" } });
  };

  return (
    <Panel
      title="Danger zone"
      tone="danger"
      description="These actions affect your entire MotiZ account."
    >
      <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-border/60 p-4 sm:flex-row sm:items-center">
        <div>
          <div className="text-sm font-medium">Download my data</div>
          <div className="text-xs text-muted-foreground">
            Get a copy of your posts, purchases and profile.
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => toast.success("Export started", { description: "We'll email you a download link." })}
        >
          <Download className="h-4 w-4" /> Request export
        </Button>
      </div>

      <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-destructive/30 p-4 sm:flex-row sm:items-center">
        <div>
          <div className="text-sm font-medium">Deactivate account</div>
          <div className="text-xs text-muted-foreground">
            Temporarily hide your profile and content.
          </div>
        </div>
        <ConfirmButton
          label="Deactivate"
          icon={PauseCircle}
          variant="outline"
          title="Deactivate your account?"
          description="Your profile and posts will be hidden until you sign back in."
          confirmLabel="Deactivate"
          onConfirm={() => confirmAction("deactivate")}
        />
      </div>

      <div className="flex flex-col items-start justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center">
        <div>
          <div className="text-sm font-medium text-destructive">Delete account</div>
          <div className="text-xs text-muted-foreground">
            Permanently remove your account, content and purchases.
          </div>
        </div>
        <ConfirmButton
          label="Delete account"
          icon={Trash2}
          variant="destructive"
          title="Delete your account permanently?"
          description="This cannot be undone after 30 days. All tutorials, manuals, posts and purchases will be removed."
          confirmLabel="Yes, delete my account"
          onConfirm={() => confirmAction("delete")}
        />
      </div>
    </Panel>
  );
}

function ConfirmButton({
  label,
  icon: Icon,
  variant,
  title,
  description,
  confirmLabel,
  onConfirm,
}: {
  label: string;
  icon: typeof Trash2;
  variant: "outline" | "destructive";
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant={variant} size="sm">
          <Icon className="h-4 w-4" /> {label}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
