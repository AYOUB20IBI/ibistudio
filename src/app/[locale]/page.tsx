import type { Metadata } from "next";
import { resolveLocale } from "@/i18n/server";
import { Intro } from "@/components/intro/intro";
import { Hero } from "@/components/sections/hero";
import { TechSection } from "@/components/sections/tech";
import { InteractiveServices, ServicesSection } from "@/components/sections/services";
import { SelectedProjects } from "@/components/sections/projects";
import { AboutSection, SeoSection, SoftwareSection } from "@/components/sections/solutions";
import { ProjectWall } from "@/components/sections/project-wall";
import { ProcessSection } from "@/components/sections/process";
import { BlogSection, TestimonialsSection } from "@/components/sections/editorial";
import { FaqSection } from "@/components/sections/faq";
import { ContactSection } from "@/components/sections/contact";
import { pickShots } from "@/components/mock/service-visual";
import { JsonLd } from "@/components/ui/json-ld";
import { getSiteSettings } from "@/server/data/public/settings";
import { getProjectFilters, listPublishedProjects } from "@/server/data/public/projects";
import { listServices } from "@/server/data/public/services";
import { listFaqs, listPosts, listTestimonials } from "@/server/data/public/content";
import { absoluteUrl, buildMetadata, localizedUrl } from "@/lib/seo";
import { socialLinks } from "@/components/layout/social-icons";
import { PAGE_SIZE } from "@/config/site";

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

  const [settings, { items: projects }, filters, services, faqs, testimonials, posts] = await Promise.all([
    getSiteSettings(),
    listPublishedProjects(locale, { page: 1, pageSize: PAGE_SIZE.projects }),
    getProjectFilters(locale),
    listServices(locale),
    listFaqs(locale),
    listTestimonials(locale),
    listPosts(locale, { page: 1, pageSize: 3 }),
  ]);
  const show = settings.homeSections;
  const shots = pickShots(projects);
  const featured = [...projects].sort((a, b) => Number(b.featured) - Number(a.featured));

  return (
    <>
      <Intro locale={locale} />
      <Hero
        locale={locale}
        project={shots.shop ?? featured[0] ?? null}
        availability={settings.availability.enabled ? settings.availability.label[locale] : null}
      />
      {show.technologies && <TechSection locale={locale} />}
      {show.services && services.length > 0 && (
        <>
          <ServicesSection locale={locale} services={services} shots={shots} />
          <InteractiveServices locale={locale} services={services} shots={shots} />
        </>
      )}
      {show.projects && <SelectedProjects locale={locale} projects={featured} filters={filters} />}
      {show.services && (
        <>
          <SoftwareSection locale={locale} services={services} />
          <SeoSection locale={locale} services={services} />
        </>
      )}
      {show.why && <AboutSection locale={locale} visual={<ProjectWall locale={locale} projects={[...projects.slice(3), ...projects.slice(0, 3)]} />} />}
      {show.process && <ProcessSection locale={locale} />}
      {show.testimonials && <TestimonialsSection locale={locale} items={testimonials} />}
      <BlogSection locale={locale} posts={posts.items} />
      {show.faq && <FaqSection locale={locale} items={faqs} />}
      {show.contact && <ContactSection locale={locale} settings={settings} services={services} />}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "ProfessionalService",
              "@id": `${absoluteUrl("/")}#organization`,
              name: settings.studioName,
              description: settings.description[locale],
              slogan: settings.slogan[locale],
              url: absoluteUrl("/"),
              logo: absoluteUrl("/brand/ib-mark.svg"),
              ...(settings.email ? { email: settings.email } : {}),
              ...(settings.phone ? { telephone: settings.phone } : {}),
              address: { "@type": "PostalAddress", addressLocality: "Casablanca", addressCountry: "MA" },
              areaServed: [{ "@type": "City", name: "Casablanca" }, { "@type": "Country", name: locale === "fr" ? "Maroc" : "Morocco" }],
              knowsLanguage: ["fr", "en"],
              ...(socialLinks(settings).length ? { sameAs: socialLinks(settings).map((s) => s.href) } : {}),
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Services",
                itemListElement: services.map((s) => ({
                  "@type": "Offer",
                  itemOffered: {
                    "@type": "Service",
                    name: s.title,
                    description: s.shortDescription,
                    url: localizedUrl(locale, { pathname: "/services/[slug]", params: { slug: s.slug } }),
                  },
                })),
              },
            },
            {
              "@type": "WebSite",
              "@id": `${absoluteUrl("/")}#website`,
              url: absoluteUrl("/"),
              name: settings.studioName,
              inLanguage: ["fr", "en"],
              publisher: { "@id": `${absoluteUrl("/")}#organization` },
            },
          ],
        }}
      />
    </>
  );
}
