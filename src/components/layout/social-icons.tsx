import { SiBehance, SiFacebook, SiGithub, SiInstagram, SiTiktok } from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa6";
import type { SiteSettings } from "@/lib/validation/settings";
import { safeExternalUrl } from "@/lib/utils";

const ICONS = {
  instagram: { icon: SiInstagram, label: "Instagram" },
  facebook: { icon: SiFacebook, label: "Facebook" },
  tiktok: { icon: SiTiktok, label: "TikTok" },
  linkedin: { icon: FaLinkedinIn, label: "LinkedIn" },
  github: { icon: SiGithub, label: "GitHub" },
  behance: { icon: SiBehance, label: "Behance" },
} as const;

type Network = keyof typeof ICONS;
const NETWORKS = Object.keys(ICONS) as Network[];

/** Shown even before their address is filled in the back office: plain icons, never dead links. */
const ALWAYS_SHOWN: readonly Network[] = ["instagram", "facebook", "tiktok"];

export function socialLinks(settings: SiteSettings) {
  return NETWORKS.flatMap((key) => {
    const href = safeExternalUrl(settings.social[key]);
    return href ? [{ key, href, ...ICONS[key] }] : [];
  });
}

const box = "inline-flex size-11 items-center justify-center border border-paper/20 text-paper/80";

export function SocialIcons({ settings, className }: { settings: SiteSettings; className?: string }) {
  return (
    <ul className={className ?? "flex flex-wrap gap-2"}>
      {NETWORKS.map((key) => {
        const { icon: Icon, label } = ICONS[key];
        const href = safeExternalUrl(settings.social[key]);
        if (!href && !ALWAYS_SHOWN.includes(key)) return null;
        return (
          <li key={key}>
            {href ? (
              <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={`${box} transition-colors hover:border-red hover:bg-red hover:text-paper`}>
                <Icon className="size-4" aria-hidden />
              </a>
            ) : (
              <span role="img" aria-label={label} className={box}>
                <Icon className="size-4" aria-hidden />
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
