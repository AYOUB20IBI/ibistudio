import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import type { ProjectCard } from "@/server/data/public/projects";
import { BrowserFrame } from "@/components/ui/showcase";
import { cn } from "@/lib/utils";
import SIZES from "./sizes.json";
import { AuditMock, BookingPhoneMock, CareMock, CodeMock, DashboardMock, DeliveryPhoneMock, DesignMock, FlowMock } from "./mocks";

/** Real screenshots used by the services that have delivered projects. */
export type ServiceShots = { web: ProjectCard | null; shop: ProjectCard | null };

export function pickShots(projects: ProjectCard[]): ServiceShots {
  const withCover = projects.filter((p) => p.cover);
  return {
    web: withCover.find((p) => p.category?.key === "site-web") ?? null,
    shop: withCover.find((p) => p.category?.key === "e-commerce") ?? null,
  };
}

const usesShot = (key: string, shots: ServiceShots) => (key === "sites-web" ? shots.web : key === "e-commerce" ? shots.shop : null);

/** Illustration of a service: a delivered project when there is one, otherwise a demonstration interface. */
export async function ServiceVisual({ serviceKey, locale, shots, sizes, large = false, priority = false, still = false }: { serviceKey: string; locale: Locale; shots: ServiceShots; sizes: string; large?: boolean; priority?: boolean; /** Use the pre-rendered image instead of live HTML: for small or repeated uses. */ still?: boolean }) {
  const shot = usesShot(serviceKey, shots);
  if (shot?.cover) {
    return <BrowserFrame src={shot.cover} alt={shot.coverAlt} url={shot.websiteUrl} sizes={sizes} priority={priority} />;
  }
  if (still) {
    const t = await getTranslations({ locale, namespace: "mock" });
    const image = serviceKey === "maintenance-seo" ? "maintenance-securite" : serviceKey in SIZES ? (serviceKey as keyof typeof SIZES) : "logiciels-de-gestion";
    const [width, height] = SIZES[image];
    const phones = image === "applications-mobiles";
    return (
      <Image
        src={`/mockups/${image}-${locale}.webp`}
        alt={t(`alt.${image}`)}
        width={width}
        height={height}
        sizes={sizes}
        className={cn("h-auto drop-shadow-[0_18px_22px_rgb(8_8_8/0.22)]", phones && large ? "mx-auto w-[62%]" : "w-full")}
      />
    );
  }
  switch (serviceKey) {
    case "applications-mobiles":
      return (
        <div className={cn("mx-auto grid grid-cols-2 gap-[6%]", large ? "w-[78%]" : "w-full")}>
          <DeliveryPhoneMock locale={locale} />
          <BookingPhoneMock locale={locale} className="translate-y-[7%]" />
        </div>
      );
    case "api-automatisation":
      return <FlowMock locale={locale} />;
    case "ui-ux-design":
      return <DesignMock locale={locale} />;
    case "seo-performance":
      return <AuditMock locale={locale} />;
    case "maintenance-securite":
    case "maintenance-seo":
      return <CareMock locale={locale} />;
    case "developpement-sur-mesure":
      return (
        <div className="relative pb-[14%] pr-[8%]">
          <CodeMock />
          <DashboardMock locale={locale} className="!absolute bottom-0 right-0 !w-[62%]" />
        </div>
      );
    default:
      return <DashboardMock locale={locale} />;
  }
}

/** Says what the visual is: a delivered client project, or a sample interface. */
export async function VisualTag({ serviceKey, locale, shots, className }: { serviceKey: string; locale: Locale; shots: ServiceShots; className?: string }) {
  const t = await getTranslations({ locale, namespace: "common" });
  const shot = usesShot(serviceKey, shots);
  return (
    <span className={cn("rounded-md border border-line bg-paper/95 px-2 py-1 font-mono text-[0.6875rem] uppercase leading-tight tracking-[0.04em] text-ink", className)}>
      {shot ? shot.title : t("demo")}
    </span>
  );
}
