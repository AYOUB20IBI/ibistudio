import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Category pills. Plain links, so filters work without JavaScript and can be shared. */
export function ProjectFilters({ filters, active, label, all }: { filters: { key: string; name: string }[]; active?: string; label: string; all: string }) {
  if (filters.length < 2) return null;
  const chip = "inline-flex min-h-10 items-center rounded-full px-4 text-[0.95rem] transition-colors";
  const state = (on: boolean) => (on ? "bg-red-fill font-semibold text-paper" : "text-graphite hover:bg-mist");
  return (
    <nav aria-label={label}>
      <ul className="flex w-fit flex-wrap gap-1 rounded-[1.6rem] border border-line p-1">
        <li>
          <Link href="/projets" scroll={false} aria-current={!active ? "true" : undefined} className={cn(chip, state(!active))}>{all}</Link>
        </li>
        {filters.map((f) => (
          <li key={f.key}>
            <Link href={{ pathname: "/projets", query: { categorie: f.key } }} scroll={false} aria-current={active === f.key ? "true" : undefined} className={cn(chip, state(active === f.key))}>
              {f.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
