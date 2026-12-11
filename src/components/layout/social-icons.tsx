import { SiBehance, SiFacebook, SiGithub, SiInstagram } from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa6";
import type { SiteSettings } from "@/lib/validation/settings";
import { safeExternalUrl } from "@/lib/utils";

const ICONS = {
  instagram: { icon: SiInstagram, label: "Instagram" },
  facebook: { icon: SiFacebook, label: "Facebook" },
  linkedin: { icon: FaLinkedinIn, label: "LinkedIn" },
  github: { icon: SiGithub, label: "GitHub" },
  behance: { icon: SiBehance, label: "Behance" },
} as const;

export function socialLinks(settings: SiteSettings) {
  return (Object.keys(ICONS) as (keyof typeof ICONS)[]).flatMap((key) => {
    const href = safeExternalUrl(settings.social[key]);
    return href ? [{ key, href, ...ICONS[key] }] : [];
  });
}

export function SocialIcons({ settings, className }: { settings: SiteSettings; className?: string }) {
  const links = socialLinks(settings);
  if (!links.length) return null;
  return (
    <ul className={className ?? "flex flex-wrap gap-2"}>
      {links.map(({ key, href, icon: Icon, label }) => (
        <li key={key}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="inline-flex size-11 items-center justify-center border border-paper/20 text-paper/80 transition-colors hover:border-red hover:bg-red hover:text-paper"
          >
            <Icon className="size-4" aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}
