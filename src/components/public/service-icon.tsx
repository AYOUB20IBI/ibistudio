import {
  Code2,
  Gauge,
  Globe,
  Layers,
  LayoutDashboard,
  Palette,
  PenTool,
  Printer,
  Rocket,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Workflow,
  type LucideIcon,
} from "lucide-react";

export const SERVICE_ICONS: Record<string, LucideIcon> = {
  globe: Globe,
  "shopping-bag": ShoppingBag,
  smartphone: Smartphone,
  "layout-dashboard": LayoutDashboard,
  "code-2": Code2,
  "pen-tool": PenTool,
  palette: Palette,
  printer: Printer,
  rocket: Rocket,
  sparkles: Sparkles,
  workflow: Workflow,
  layers: Layers,
  gauge: Gauge,
  "shield-check": ShieldCheck,
};

export const SERVICE_ICON_NAMES = Object.keys(SERVICE_ICONS);

export function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const Icon = SERVICE_ICONS[name] ?? Sparkles;
  return <Icon className={className} aria-hidden strokeWidth={1.5} />;
}
