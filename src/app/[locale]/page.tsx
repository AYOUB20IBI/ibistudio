import type { Metadata } from "next";
import { resolveLocale } from "@/i18n/server";
import { Hero } from "@/components/sections/hero";
import { TechMarquee } from "@/components/sections/tech-marquee";
import {
  BrandingSection,
  ContactCta,
  SelectedProjects,
  ServicesSection,
  TestimonialsSection,
  WhySection,
} from "@/components/sections/home-sections";
import { ProcessSection } from "@/components/sections/process";
import { FaqSection } from "@/components/sections/faq";
import { JsonLd } from "@/components/ui/json-ld";
import { getSiteSettings } from "@/server/data/public/settings";
import { getBrandingProjects, getFeaturedProjects, getHeroPosts } from "@/server/data/public/projects";
import { listServices } from "@/server/data/public/services";
import { listFaqs, listTestimonials } from "@/server/data/public/content";
import { absoluteUrl, buildMetadata, localizedUrl } from "@/lib/seo";
import { socialLinks } from "@/components/layout/social-icons";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await resolveLocale(params);
  const settings = await getSiteSettings();
  return buildMetadata({
    locale,
    href: "/",
    title: settings.seo.title[locale],
    description: settings.seo.description[locale],
    settings,
    absoluteTitle: true,
  });
}

export default async function HomePage({ params }: Props) {
  const locale = await resolveLocale(params);

  const [settings, featured, services, branding, faqs, testimonials, heroPosts] = await Promise.all([
    getSiteSettings(),
    getFeaturedProjects(locale, 5),
    listServices(locale),
    getBrandingProjects(locale, 4),
    listFaqs(locale),
    listTestimonials(locale),
    getHeroPosts(locale, 4),
  ]);
  const show = settings.homeSections;

  return (
    <>
      <Hero
        previews={featured.slice(0, 2)}
        posts={heroPosts}
        availability={settings.availability.enabled ? settings.availability.label[locale] : null}
      />
      {show.technologies && <TechMarquee locale={locale} />}
      {show.projects && <SelectedProjects locale={locale} projects={featured} />}
      {show.services && services.length > 0 && <ServicesSection locale={locale} services={services} />}
      {show.branding && <BrandingSection locale={locale} projects={branding} />}
      {show.why && <WhySection locale={locale} />}
      {show.process && <ProcessSection />}
      {show.testimonials && <TestimonialsSection locale={locale} items={testimonials} />}
      {show.faq && <FaqSection locale={locale} items={faqs} />}
      {show.contact && <ContactCta locale={locale} settings={settings} />}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          name: settings.studioName,
          description: settings.description[locale],
          slogan: settings.slogan[locale],
          url: localizedUrl(locale, "/"),
          logo: absoluteUrl("/brand/ib-mark.svg"),
          ...(settings.email ? { email: settings.email } : {}),
          ...(settings.phone ? { telephone: settings.phone } : {}),
          areaServed: ["MA", "FR", "CA", "Worldwide"],
          knowsLanguage: ["fr", "en"],
          sameAs: socialLinks(settings).map((s) => s.href),
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: "Services",
            itemListElement: services.map((s) => ({
              "@type": "Offer",
              itemOffered: { "@type": "Service", name: s.title, description: s.shortDescription },
            })),
          },
        }}
      />
    </>
  );
}
