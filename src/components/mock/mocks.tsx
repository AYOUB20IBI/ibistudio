import type { CSSProperties, ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import {
  Bell, Box, CalendarDays, Check, CircleUserRound, CreditCard, FileText, Gauge, Home, LayoutDashboard, Mail, MapPin, MousePointer2,
  Package, Plus, RefreshCw, Search, Settings, ShieldCheck, ShoppingBag, ShoppingCart, TrendingUp, TriangleAlert, Truck, Users, Webhook, type LucideIcon,
} from "lucide-react";
import type { Locale } from "@/i18n/routing";
import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

/**
 * Demonstration interfaces, drawn in HTML so they stay sharp and light. They
 * show no client name and only sample figures, and are hidden from assistive
 * technology: the surrounding text carries the meaning. `mw` is the design
 * width in em (see .mock in globals.css).
 */
type MockProps = { locale: Locale; className?: string };
type T = Awaited<ReturnType<typeof getTranslations<"mock">>>;
const strings = (locale: Locale) => getTranslations({ locale, namespace: "mock" });

function Frame({ mw, className, children, style }: { mw: number; className?: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <div aria-hidden className={cn("mock w-full select-none font-sans text-ink", className)} style={{ ["--mw" as string]: mw, ...style }}>
      <div>{children}</div>
    </div>
  );
}

const windowCls = "overflow-hidden rounded-[0.9em] border shadow-[0_2.2em_4em_-1.8em_rgb(8_8_8/0.4),0_0.6em_1.4em_-0.6em_rgb(8_8_8/0.16)]";

function Dots() {
  return (
    <span className="flex gap-[0.45em]">
      <i className="size-[0.75em] rounded-full bg-[#ff5f57]" />
      <i className="size-[0.75em] rounded-full bg-[#febc2e]" />
      <i className="size-[0.75em] rounded-full bg-[#28c840]" />
    </span>
  );
}

function Chart({ className, area = true }: { className?: string; area?: boolean }) {
  const line = "M0 74 L20 62 L40 66 L60 44 L80 52 L100 34 L120 40 L140 24 L160 30 L180 12 L200 18";
  return (
    <svg viewBox="0 0 200 90" preserveAspectRatio="none" className={cn("block w-full", className)}>
      {[18, 42, 66].map((y) => <path key={y} d={`M0 ${y}H200`} stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
      {area && <path d={`${line} L200 90 L0 90Z`} fill="#F50008" fillOpacity="0.1" />}
      <path d="M0 80 L20 76 L40 70 L60 72 L80 60 L100 62 L120 52 L140 54 L160 44 L180 46 L200 36" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
      <path d={line} fill="none" stroke="#F50008" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const Row = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cn("flex items-center justify-between gap-[0.8em]", className)}>{children}</div>;

function StatusPill({ tone, children }: { tone: "ok" | "wait" | "bad"; children: ReactNode }) {
  const c = { ok: "bg-[#e3f5e9] text-[#14622f]", wait: "bg-[#fdf0d5] text-[#7a4b00]", bad: "bg-[#fde4e4] text-[#a80005]" }[tone];
  return <span className={cn("rounded-full px-[0.7em] py-[0.15em] text-[0.85em] font-medium", c)}>{children}</span>;
}

/* ───────────── Dashboard (ERP / CRM) ───────────── */

export async function DashboardMock({ locale, className }: MockProps) {
  const t = await strings(locale);
  const nav: [LucideIcon, string][] = [[LayoutDashboard, t("dashboard")], [Users, t("clients")], [ShoppingCart, t("sales")], [Package, t("stock")], [FileText, t("reports")], [Settings, t("settings")]];
  const kpi: [string, string, string][] = [[t("revenue"), "48 200", "+8 %"], [t("orders"), "126", "+12"], [t("alerts"), "4", "−2"]];
  const rows: [string, string, string, "ok" | "wait"][] = [["#1042", t("clientA"), t("paid"), "ok"], ["#1041", t("clientB"), t("pending"), "wait"], ["#1040", t("clientC"), t("shipped"), "ok"]];
  return (
    <Frame mw={64} className={className}>
      <div className={cn(windowCls, "border-line bg-paper")}>
        <Row className="border-b border-line bg-[#fafafa] px-[1.2em] py-[0.8em]">
          <Dots />
          <span className="flex w-[40%] items-center gap-[0.6em] rounded-[0.5em] border border-line bg-paper px-[0.8em] py-[0.3em] text-[0.95em] text-muted"><Search className="size-[1em]" />{t("search")}</span>
          <span className="flex items-center gap-[0.8em] text-muted"><Bell className="size-[1.2em]" /><CircleUserRound className="size-[1.4em]" /></span>
        </Row>
        <div className="grid grid-cols-[13em_1fr]">
          <div className="border-r border-line p-[1em]">
            <div className="mb-[1.2em] flex items-center gap-[0.6em] font-display font-bold"><LogoMark className="size-[1.7em] rounded-[0.25em]" /><span className="text-[1.05em]">Gestion</span></div>
            {nav.map(([Icon, label], i) => (
              <div key={label} className={cn("flex items-center gap-[0.7em] rounded-[0.5em] px-[0.7em] py-[0.6em]", i === 0 ? "bg-mist font-semibold" : "text-muted")}><Icon className={cn("size-[1.15em]", i === 0 && "text-red")} />{label}</div>
            ))}
          </div>
          <div className="p-[1.3em]">
            <Row className="mb-[1.1em]">
              <span className="font-display text-[1.5em] font-bold tracking-tight">{t("dashboard")}</span>
              <span className="flex items-center gap-[0.4em] rounded-[0.5em] bg-red-fill px-[0.9em] py-[0.45em] font-semibold text-paper"><Plus className="size-[1em]" />{t("create")}</span>
            </Row>
            <div className="grid grid-cols-3 gap-[0.9em]">
              {kpi.map(([label, value, delta]) => (
                <div key={label} className="rounded-[0.7em] border border-line p-[0.9em]">
                  <div className="text-muted">{label}</div>
                  <div className="mt-[0.15em] flex items-baseline gap-[0.4em]"><b className="font-display text-[1.7em] leading-none">{value}</b><span className="text-[0.95em] font-medium text-[#14622f]">{delta}</span></div>
                </div>
              ))}
            </div>
            <div className="mt-[0.9em] rounded-[0.7em] border border-line p-[1em]">
              <Row className="mb-[0.6em]"><b>{t("activity")}</b><TrendingUp className="size-[1.2em] text-red" /></Row>
              <Chart className="h-[9.5em]" />
            </div>
            <div className="mt-[0.9em] rounded-[0.7em] border border-line px-[1em] py-[0.8em]">
              <b>{t("recent")}</b>
              {rows.map(([id, client, status, tone]) => (
                <div key={id} className="mt-[0.55em] grid grid-cols-[5em_1fr_auto] items-center border-t border-line pt-[0.55em]"><span className="font-mono text-muted">{id}</span><span>{client}</span><StatusPill tone={tone}>{status}</StatusPill></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── Phones ───────────── */

function PhoneShell({ dark, children }: { dark?: boolean; children: ReactNode }) {
  return (
    <div className="rounded-[3.4em] border border-[#3a3a3a] bg-[#0b0b0b] p-[0.75em] shadow-[0_2.4em_4em_-1.6em_rgb(8_8_8/0.55)]">
      <div className={cn("relative overflow-hidden rounded-[2.75em]", dark ? "bg-[#111] text-paper" : "bg-paper text-ink")}>
        <Row className="px-[1.9em] pt-[1em] text-[0.95em] font-semibold"><span>9:41</span><i className="h-[1.5em] w-[6em] rounded-full bg-black" /><span>5G</span></Row>
        {children}
      </div>
    </div>
  );
}

function TabBar({ t, dark }: { t: T; dark?: boolean }) {
  const items: [LucideIcon, string][] = [[Home, t("home")], [Box, t("orders")], [CircleUserRound, t("profile")]];
  return (
    <div className={cn("mt-[1.4em] grid grid-cols-3 border-t pb-[1.6em] pt-[0.9em] text-center text-[0.9em]", dark ? "border-paper/15" : "border-line")}>
      {items.map(([Icon, label], i) => <span key={label} className={cn("flex flex-col items-center gap-[0.2em]", i === 0 ? (dark ? "text-[#ff7075]" : "text-red-text") : dark ? "text-paper/70" : "text-muted")}><Icon className="size-[1.6em]" />{label}</span>)}
    </div>
  );
}

/** Delivery tracking app, dark theme. */
export async function DeliveryPhoneMock({ locale, className }: MockProps) {
  const t = await strings(locale);
  const steps: [LucideIcon, string, boolean][] = [[Package, t("prepared"), true], [Truck, t("onway"), true], [Check, t("delivered"), false]];
  return (
    <Frame mw={24} className={className}>
      <PhoneShell dark>
        <div className="px-[1.4em] pt-[1.5em]">
          <Row><span><span className="block text-paper/65">{t("hello")}</span><b className="font-display text-[1.5em] leading-tight tracking-tight">{t("delivery")}</b></span><Bell className="size-[1.6em] text-paper/70" /></Row>
          <div className="relative mt-[1.2em] h-[12em] overflow-hidden rounded-[1.3em] bg-[#1c1c1c]">
            <svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full">
              <g stroke="#fff" strokeOpacity="0.1" strokeWidth="5" fill="none"><path d="M-10 30H210M-10 78H210M40 -10V130M104 -10V130M160 -10V130" /></g>
              <path d="M30 98 L40 78 L104 78 L104 30 L166 30" fill="none" stroke="#F50008" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
              <circle cx="30" cy="98" r="5" fill="#fff" /><circle cx="166" cy="30" r="7" fill="#F50008" stroke="#fff" strokeWidth="2.5" />
            </svg>
          </div>
          <div className="mt-[1em] rounded-[1.3em] bg-[#1c1c1c] p-[1.1em]">
            <Row><b>#1042</b><span className="rounded-full bg-red/20 px-[0.7em] py-[0.15em] text-[0.9em] font-medium text-[#ff7075]">{t("onway")}</span></Row>
            {steps.map(([Icon, label, on]) => (
              <div key={label} className={cn("mt-[0.8em] flex items-center gap-[0.8em]", !on && "text-paper/60")}><span className={cn("grid size-[2.1em] place-items-center rounded-full", on ? "bg-red-fill" : "border border-paper/30")}><Icon className="size-[1.1em]" /></span>{label}</div>
            ))}
          </div>
          <div className="mt-[1em] flex items-center justify-center gap-[0.5em] rounded-[0.9em] bg-red-fill py-[0.8em] font-semibold"><MapPin className="size-[1.1em]" />{t("track")}</div>
        </div>
        <TabBar t={t} dark />
      </PhoneShell>
    </Frame>
  );
}

/** Appointment app, light theme. */
export async function BookingPhoneMock({ locale, className }: MockProps) {
  const t = await strings(locale);
  return (
    <Frame mw={24} className={className}>
      <PhoneShell>
        <div className="px-[1.4em] pt-[1.5em]">
          <Row><span><span className="block text-muted">{t("appointment")}</span><b className="font-display text-[1.7em] leading-tight tracking-tight">{t("booking")}</b></span><CalendarDays className="size-[1.6em] text-red" /></Row>
          <div className="mt-[1.2em] grid grid-cols-5 gap-[0.5em] text-center">
            {[12, 13, 14, 15, 16].map((d, i) => <span key={d} className={cn("rounded-[0.9em] border py-[0.8em] font-display text-[1.2em] font-semibold", i === 2 ? "border-red-fill bg-red-fill text-paper" : "border-line")}>{d}</span>)}
          </div>
          <b className="mt-[1.4em] block">{t("slots")}</b>
          <div className="mt-[0.8em] grid grid-cols-3 gap-[0.6em] text-center font-mono">
            {["09:00", "10:30", "11:00", "14:00", "15:30", "17:00"].map((h, i) => <span key={h} className={cn("rounded-[0.7em] border py-[0.65em]", i === 3 ? "border-ink bg-ink text-paper" : "border-line text-muted")}>{h}</span>)}
          </div>
          <div className="mt-[1.3em] flex items-center gap-[0.9em] rounded-[1.1em] bg-mist p-[1em]"><span className="grid size-[2.6em] place-items-center rounded-full bg-paper"><CircleUserRound className="size-[1.5em] text-red" /></span><span><b className="block">{t("clientA")}</b><span className="text-muted">14:00</span></span></div>
          <div className="mt-[1.2em] rounded-[0.9em] bg-red-fill py-[0.8em] text-center font-semibold text-paper">{t("confirm")}</div>
        </div>
        <TabBar t={t} />
      </PhoneShell>
    </Frame>
  );
}

/* ───────────── Code window ───────────── */

const CODE: [string, string][][] = [
  [["k", "export async function "], ["f", "POST"], ["p", "(request: Request) {"]],
  [["k", "  const "], ["p", "order = "], ["f", "orderSchema"], ["p", ".parse("]],
  [["k", "    await "], ["p", "request."], ["f", "json"], ["p", "(),"]],
  [["p", "  );"]],
  [["p", ""]],
  [["k", "  const "], ["p", "saved = "], ["k", "await "], ["f", "createOrder"], ["p", "(order);"]],
  [["k", "  await "], ["p", "stock."], ["f", "reserve"], ["p", "(saved.items);"]],
  [["k", "  await "], ["p", "crm."], ["f", "notify"], ["p", "(saved.client);"]],
  [["p", ""]],
  [["k", "  return "], ["p", "Response."], ["f", "json"], ["p", "(saved, {"]],
  [["p", "    status: "], ["s", "201"], ["p", ","]],
  [["p", "  });"]],
  [["p", "}"]],
];
const TOKEN: Record<string, string> = { k: "text-[#ff7b80]", f: "text-[#f5d08a]", s: "text-[#8fd6a5]", p: "text-paper/85" };

export function CodeMock({ className }: { className?: string }) {
  return (
    <Frame mw={40} className={className}>
      <div className={cn(windowCls, "border-paper/15 bg-[#121212] font-mono")}>
        <div className="flex items-center gap-[1.2em] border-b border-paper/10 px-[1.2em] py-[0.8em] text-paper/70"><Dots /><span>api/orders/route.ts</span></div>
        <div className="py-[1em] pr-[1em] text-[1.05em] leading-[1.75]">
          {CODE.map((l, i) => (
            <div key={i} className="grid grid-cols-[3em_1fr] whitespace-pre"><span className="pr-[1em] text-right text-paper/65">{i + 1}</span><span>{l.map(([c, v], j) => <span key={j} className={TOKEN[c]}>{v}</span>)}</span></div>
          ))}
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── API / automation flow ───────────── */

export async function FlowMock({ locale, className, dark = false }: MockProps & { dark?: boolean }) {
  const t = await strings(locale);
  const card = cn("absolute flex w-[13.5em] items-center gap-[0.8em] rounded-[0.8em] border p-[0.9em] shadow-[0_1em_2em_-1em_rgb(8_8_8/0.35)]", dark ? "border-paper/15 bg-[#191919] text-paper" : "border-line bg-paper");
  const nodes: [LucideIcon, string, string][] = [[ShoppingBag, t("shop"), "left-0 top-[1em]"], [CreditCard, t("payment"), "left-0 top-[14em]"], [Users, "CRM", "right-0 top-0"], [Package, t("stock"), "right-0 top-[7.7em]"], [Mail, t("email"), "right-0 top-[15.4em]"]];
  return (
    <Frame mw={50} className={className}>
      <div className="relative h-[20.5em]">
        <svg viewBox="0 0 500 205" className={cn("absolute inset-0 size-full", dark ? "text-paper/35" : "text-ink/30")} fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M135 32H180V102H215M135 162H180V102" /><path d="M285 102H325V22H365M325 102H365M325 102V176H365" /><path d="M285 102H325" stroke="#F50008" strokeWidth="2.5" /><path d="M180 102H215" stroke="#F50008" strokeWidth="2.5" />
        </svg>
        {nodes.map(([Icon, label, pos]) => <div key={label} className={cn(card, pos)}><span className={cn("grid size-[2.3em] shrink-0 place-items-center rounded-[0.6em]", dark ? "bg-paper/10" : "bg-mist")}><Icon className="size-[1.25em]" /></span><span><b className="block leading-tight">{label}</b><span className={cn("flex items-center gap-[0.3em] text-[0.88em]", dark ? "text-paper/65" : "text-muted")}><RefreshCw className="size-[0.9em]" />{t("synced")}</span></span></div>)}
        <div className="absolute left-[21.2em] top-[6.4em] grid size-[7.6em] place-items-center rounded-[1.4em] bg-red-fill text-center text-paper shadow-[0_1.4em_2.4em_-1em_rgb(245_0_8/0.6)]"><span><Webhook className="mx-auto size-[2.3em]" /><b className="mt-[0.2em] block font-mono">API</b></span></div>
      </div>
    </Frame>
  );
}

/* ───────────── UI/UX board ───────────── */

export async function DesignMock({ locale, className }: MockProps) {
  const t = await strings(locale);
  return (
    <Frame mw={52} className={className}>
      <div className={cn(windowCls, "border-line bg-paper")}>
        <Row className="border-b border-line bg-[#1b1b1b] px-[1.2em] py-[0.8em] text-paper"><Dots /><span>{t("prototype")}</span><span className="rounded-[0.4em] bg-red-fill px-[0.8em] py-[0.2em] font-semibold">100 %</span></Row>
        <div className="grid grid-cols-[10em_1fr_11em]">
          <div className="border-r border-line p-[1em]"><b>{t("pages")}</b>{[t("home"), t("shop"), t("booking"), t("profile")].map((p, i) => <div key={p} className={cn("mt-[0.5em] rounded-[0.4em] px-[0.6em] py-[0.4em]", i === 0 ? "bg-mist font-semibold" : "text-muted")}>{p}</div>)}</div>
          <div className="dot-grid relative bg-[#f7f7f7] p-[1.5em]">
            <div className="border border-ink/35 bg-paper p-[1em]">
              <Row><i className="h-[1.2em] w-[4em] bg-ink" /><span className="flex gap-[0.5em]"><i className="h-[0.5em] w-[2.4em] bg-ink/25" /><i className="h-[0.5em] w-[2.4em] bg-ink/25" /><i className="h-[0.5em] w-[2.4em] bg-ink/25" /></span></Row>
              <div className="mt-[1.4em] grid grid-cols-2 gap-[1em]"><div><i className="block h-[1.1em] w-full bg-ink/80" /><i className="mt-[0.4em] block h-[1.1em] w-[70%] bg-ink/80" /><i className="mt-[0.9em] block h-[0.45em] w-full bg-ink/20" /><i className="mt-[0.4em] block h-[0.45em] w-[80%] bg-ink/20" /><i className="mt-[1em] block h-[1.8em] w-[6em] rounded-[0.3em] bg-red" /></div>
                <svg viewBox="0 0 100 74" className="w-full border border-ink/30 text-ink/30" stroke="currentColor"><path d="M0 0L100 74M100 0L0 74" vectorEffect="non-scaling-stroke" /></svg></div>
              <div className="mt-[1.2em] grid grid-cols-3 gap-[0.7em]">{[0, 1, 2].map((i) => <i key={i} className="block h-[4em] border border-ink/25 bg-mist" />)}</div>
            </div>
            <span className="absolute bottom-[1.6em] right-[2.6em] flex items-start"><MousePointer2 className="size-[1.6em] fill-red text-red" /><span className="mt-[1em] rounded-[0.4em] bg-red-fill px-[0.7em] py-[0.25em] font-medium text-paper">UX</span></span>
          </div>
          <div className="border-l border-line p-[1em]"><b>{t("components")}</b><div className="mt-[0.9em] rounded-[0.6em] bg-red-fill py-[0.6em] text-center font-semibold text-paper">{t("button")}</div><div className="mt-[0.6em] rounded-[0.6em] border border-ink py-[0.6em] text-center font-semibold">{t("button")}</div><div className="mt-[1em] flex gap-[0.4em]">{["bg-red", "bg-ink", "bg-muted", "bg-line"].map((c) => <i key={c} className={cn("size-[1.8em] rounded-full", c)} />)}</div><div className="mt-[1em] font-display text-[2.6em] font-bold leading-none">Aa</div></div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── SEO & performance audit ───────────── */

export async function AuditMock({ locale, className }: MockProps) {
  const t = await strings(locale);
  const checks: [string, boolean][] = [[t("titles"), true], [t("sitemap"), true], [t("structured"), true], [t("mobile"), true], [t("images"), false]];
  const vitals: [string, string, number][] = [["LCP", t("loading"), 0.72], ["INP", t("response"), 0.82], ["CLS", t("stability"), 0.9]];
  return (
    <Frame mw={48} className={className}>
      <div className={cn(windowCls, "border-line bg-paper")}>
        <Row className="border-b border-line bg-[#fafafa] px-[1.2em] py-[0.8em]"><Dots /><b>{t("audit")}</b><Gauge className="size-[1.3em] text-red" /></Row>
        <div className="grid grid-cols-3 gap-[0.9em] p-[1.2em] pb-0">
          {vitals.map(([k, label, v]) => (
            <div key={k} className="rounded-[0.7em] border border-line p-[0.9em]"><b className="font-mono text-[1.1em]">{k}</b><span className="mt-[0.1em] block text-muted">{label}</span><span className="mt-[0.7em] block h-[0.45em] overflow-hidden rounded-full bg-line"><i className="block h-full rounded-full bg-[#1f8a45]" style={{ width: `${v * 100}%` }} /></span></div>
          ))}
        </div>
        <div className="p-[1.2em]">
          <div className="rounded-[0.7em] border border-line px-[1em]">
            {checks.map(([label, ok], i) => <Row key={label} className={cn("py-[0.65em]", i > 0 && "border-t border-line")}><span className="flex items-center gap-[0.6em]">{ok ? <Check className="size-[1.1em] text-[#1f8a45]" /> : <TriangleAlert className="size-[1.1em] text-[#a86500]" />}{label}</span><StatusPill tone={ok ? "ok" : "wait"}>{ok ? t("ok") : t("todo")}</StatusPill></Row>)}
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── Maintenance & security ───────────── */

export async function CareMock({ locale, className }: MockProps) {
  const t = await strings(locale);
  const rows: [LucideIcon, string, string, "ok" | "wait"][] = [[RefreshCw, t("updates"), t("done"), "ok"], [Box, t("backup"), t("scheduled"), "wait"], [ShieldCheck, t("certificate"), t("active"), "ok"], [Users, t("access"), t("done"), "ok"]];
  const bars = [6, 7, 6, 8, 7, 7, 9, 7, 6, 7, 8, 7, 6, 7, 7, 8, 7, 9, 7, 7];
  return (
    <Frame mw={44} className={className}>
      <div className={cn(windowCls, "border-line bg-paper")}>
        <Row className="border-b border-line bg-[#fafafa] px-[1.2em] py-[0.8em]"><Dots /><b>{t("maintenance")}</b><ShieldCheck className="size-[1.3em] text-red" /></Row>
        <div className="p-[1.2em]">
          <div className="rounded-[0.7em] border border-line p-[1em]"><Row><b>{t("monitoring")}</b><StatusPill tone="ok">{t("active")}</StatusPill></Row><div className="mt-[0.9em] flex h-[4.5em] items-end gap-[0.4em]">{bars.map((b, i) => <i key={i} className={cn("flex-1 rounded-[0.15em]", i === 9 ? "bg-red" : "bg-ink/80")} style={{ height: `${b * 10}%` }} />)}</div></div>
          <div className="mt-[0.9em] rounded-[0.7em] border border-line px-[1em]">
            {rows.map(([Icon, label, status, tone], i) => <Row key={label} className={cn("py-[0.75em]", i > 0 && "border-t border-line")}><span className="flex items-center gap-[0.7em]"><Icon className="size-[1.2em] text-muted" />{label}</span><StatusPill tone={tone}>{status}</StatusPill></Row>)}
          </div>
        </div>
      </div>
    </Frame>
  );
}

/* ───────────── Project scoping (process step 1) ───────────── */

export async function BriefMock({ locale, className }: MockProps) {
  const t = await strings(locale);
  const cols: [string, number[]][] = [[t("needs"), [90, 70, 80]], [t("goals"), [80, 60]], [t("scope"), [85, 75, 55]]];
  return (
    <Frame mw={40} className={className}>
      <div className={cn(windowCls, "border-line bg-paper p-[1.2em]")}>
        <Row><b className="text-[1.15em]">{t("needs")}</b><span className="flex items-center gap-[0.4em] text-muted"><Users className="size-[1.1em]" />{t("users")}</span></Row>
        <svg viewBox="0 0 360 60" className="mt-[0.9em] w-full" fill="none"><path d="M20 40H95L130 18H205L240 40H340" stroke="#F50008" strokeWidth="2" />{[[20, 40], [95, 40], [130, 18], [205, 18], [240, 40], [340, 40]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" fill="#fff" stroke="#080808" strokeWidth="2" />)}</svg>
        <div className="mt-[0.9em] grid grid-cols-3 gap-[0.8em]">{cols.map(([label, bars]) => <div key={label} className="rounded-[0.6em] bg-mist p-[0.8em]"><b>{label}</b>{bars.map((b, i) => <i key={i} className="mt-[0.6em] block h-[0.5em] rounded-full bg-ink/25" style={{ width: `${b}%` }} />)}</div>)}</div>
      </div>
    </Frame>
  );
}

export async function DeployMock({ locale, className }: MockProps) {
  const t = await strings(locale);
  return (
    <Frame mw={40} className={className}>
      <div className={cn(windowCls, "border-line bg-paper p-[1.2em]")}>
        <Row><b className="text-[1.15em]">{t("deploy")}</b><span className="flex items-center gap-[0.5em] font-semibold text-red-text"><i className="size-[0.6em] rounded-full bg-red" />{t("live")}</span></Row>
        <div className="mt-[0.9em] rounded-[0.6em] border border-line px-[0.9em]">{[t("tests"), t("certificate"), t("deploy")].map((s, i) => <Row key={s} className={cn("py-[0.6em]", i > 0 && "border-t border-line")}><span>{s}</span><Check className="size-[1.2em] text-[#1f8a45]" /></Row>)}</div>
        <Chart className="mt-[1em] h-[5.4em]" />
      </div>
    </Frame>
  );
}
