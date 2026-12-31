import Image from "next/image";
import Link from "next/link";
import {
  getEvents,
  getGalleryPhotos,
  getGeneralFaqs,
  getHeroSlides,
  getHomeSeo,
  getImpactMetrics,
  getInitiatives,
  getInsights,
  getPillarBreakdown,
  getStateReach,
  getStories,
} from "@/lib/cms";
import { buildFaqSchema, buildPageMetadata } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { HeroSlider } from "@/components/HeroSlider";
import { ImageSlider } from "@/components/ImageSlider";
import { ImpactDashboard } from "@/components/ImpactDashboard";
import { FaqAccordion } from "@/components/FaqAccordion";
import { ArrowRightIcon, CalendarIcon, MapPinIcon } from "@/components/Icons";

export async function generateMetadata() {
  const homeSeo = await getHomeSeo();
  return buildPageMetadata({
    title: homeSeo.metaTitle,
    description: homeSeo.metaDescription,
    path: "/",
    absoluteTitle: true,
    keywords: [homeSeo.focusKeyword, "Trust Group Foundation", "NGO India", "CSR Foundation India"],
  });
}

const SKT_HIGHLIGHT_CARDS = [
  {
    slug: "women-empowerment",
    title: "Women Empowerment",
    description: "Vocational skills, SHG collectives, and market linkages across India.",
    bg: "bg-[#f66262]",
  },
  {
    slug: "financial-inclusion",
    title: "Financial Literacy",
    description: "Product-neutral household budgeting and digital safety workshops.",
    bg: "bg-[#22c397]",
  },
  {
    slug: "education-learning",
    title: "Education & STEM",
    description: "Foundational reading, solar learning corners, and girls' scholarships.",
    bg: "bg-[#43b4f0]",
  },
  {
    slug: "healthcare-awareness",
    title: "Preventive Health",
    description: "Community screening camps, maternal nutrition, and hygiene outreach.",
    bg: "bg-[#e87b38]",
  },
];

export default async function HomePage() {
  const [
    heroSlides,
    galleryPhotos,
    initiatives,
    stories,
    events,
    insights,
    faqs,
    metrics,
    pillars,
    stateReach,
  ] = await Promise.all([
    getHeroSlides(),
    getGalleryPhotos(),
    getInitiatives(),
    getStories(),
    getEvents(),
    getInsights(),
    getGeneralFaqs(),
    getImpactMetrics(),
    getPillarBreakdown(),
    getStateReach(),
  ]);

  const upcomingEvents = events.filter((e) => e.status === "upcoming").slice(0, 3);

  return (
    <>
      <JsonLd data={buildFaqSchema(faqs)} />

      {/* 5-Slide Interactive Hero Banner */}
      <HeroSlider slides={heroSlides} />

      {/* SKT 4-Colour Core Category Boxes */}
      <section className="bg-[#f8f5f0] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <h2 className="font-editorial text-3xl font-bold text-[#282828] skt-heading-line-center">
              Browse Core Initiatives
            </h2>
            <p className="mt-3 text-sm text-[#555555]">
              Select any focus area below to open its dedicated programme page.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {SKT_HIGHLIGHT_CARDS.map((card) => (
              <Link
                key={card.slug}
                href={`/initiatives/${card.slug}`}
                className={`${card.bg} rounded-[3px] p-7 text-white block hover:opacity-95 transition-opacity`}
              >
                <h3 className="font-editorial text-2xl font-semibold">{card.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-white/95">{card.description}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider">
                  <span>View Programme</span>
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Impact Dashboard Section */}
      <section aria-labelledby="impact-heading" className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                Measurable Footprint
              </p>
              <h2 id="impact-heading" className="mt-1 font-editorial text-3xl font-bold text-[#282828] skt-heading-line">
                Impact at a Glance
              </h2>
            </div>
            <Link
              href="/impact"
              className="rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
            >
              View Full Impact Reports →
            </Link>
          </div>

          <ImpactDashboard metrics={metrics} pillars={pillars} stateReach={stateReach} />
        </div>
      </section>

      {/* All Initiatives */}
      <section aria-labelledby="initiatives-heading" className="bg-[#f8f5f0] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 id="initiatives-heading" className="font-editorial text-3xl font-bold text-[#282828] skt-heading-line-center">
              Our Social Development Initiatives
            </h2>
            <p className="mt-3 text-sm text-[#555555]">
              Seven structured programmes designed for women empowerment, financial literacy, education, healthcare, rural resilience, and cultural heritage.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {initiatives.map((item) => (
              <article
                key={item.slug}
                className="flex flex-col justify-between overflow-hidden rounded border border-border-subtle bg-white"
              >
                <div>
                  <Link href={`/initiatives/${item.slug}`} className="block relative aspect-[16/10] bg-[#f2f2f2]">
                    <Image
                      src={item.image}
                      alt={item.imageAlt}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                  </Link>
                  <div className="p-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                      {item.category}
                    </p>
                    <h3 className="mt-1.5 font-editorial text-xl font-bold text-[#282828]">
                      <Link href={`/initiatives/${item.slug}`} className="hover:text-[#00b965]">
                        {item.title}
                      </Link>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#3f3f3f]">{item.summary}</p>
                    <p className="mt-3 text-xs text-[#555555]">
                      <strong className="text-[#282828]">Reach:</strong> {item.beneficiariesAndOutcomes.reach}
                    </p>
                  </div>
                </div>
                <div className="border-t border-border-subtle px-6 py-4">
                  <Link
                    href={`/initiatives/${item.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#00b965] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
                  >
                    <span>Read More</span>
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Field Photography Slider */}
      <section aria-labelledby="gallery-slider-heading" className="bg-white py-16 border-b border-border-subtle">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                Field Gallery
              </p>
              <h2 id="gallery-slider-heading" className="mt-1 font-editorial text-3xl font-bold text-[#282828] skt-heading-line">
                Across Communities in India
              </h2>
            </div>
            <Link href="/media/gallery" className="text-sm font-semibold text-[#00b965] hover:underline">
              Open Full Gallery →
            </Link>
          </div>
          <ImageSlider photos={galleryPhotos} />
        </div>
      </section>

      {/* Stories & Testimonials */}
      <section aria-labelledby="stories-heading" className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                Testimonials &amp; Field Stories
              </p>
              <h2 id="stories-heading" className="mt-1 font-editorial text-3xl font-bold text-[#282828] skt-heading-line">
                Stories of Change
              </h2>
            </div>
            <Link
              href="/impact/stories-of-change"
              className="text-sm font-semibold text-[#00b965] hover:underline"
            >
              View All Stories →
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {stories.slice(0, 2).map((story) => (
              <blockquote
                key={story.id}
                className="flex flex-col justify-between overflow-hidden rounded border border-border-subtle bg-[#f8f5f0]"
              >
                <div>
                  <Link href={`/impact/stories/${story.slug}`} className="block relative aspect-[16/9] bg-[#eae8dc]">
                    <Image
                      src={story.image}
                      alt={story.seo.imageAlt || story.headline}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </Link>
                  <div className="p-6">
                    <Link
                      href={`/initiatives/${story.initiativeSlug}`}
                      className="text-xs font-semibold uppercase tracking-wider text-[#00b965] hover:underline"
                    >
                      {story.initiative}
                    </Link>
                    <h3 className="mt-2 font-editorial text-xl font-bold text-[#282828]">
                      <Link href={`/impact/stories/${story.slug}`} className="hover:text-[#00b965]">
                        {story.headline}
                      </Link>
                    </h3>
                    <p className="mt-3 text-sm italic leading-relaxed text-[#3f3f3f]">
                      &ldquo;{story.quote}&rdquo;
                    </p>
                  </div>
                </div>
                <footer className="mx-6 mb-6 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-4 text-xs text-[#555555]">
                  <div>
                    <div className="font-semibold text-[#282828]">
                      {story.name} — {story.location}
                    </div>
                    <div className="mt-0.5">{story.outcome}</div>
                  </div>
                  <Link href={`/impact/stories/${story.slug}`} className="font-semibold text-[#00b965] hover:underline">
                    Read Story →
                  </Link>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Upcoming Events & Latest Insights */}
      <section className="bg-[#f8f5f0] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                    Events &amp; Activities
                  </p>
                  <h2 className="mt-1 font-editorial text-2xl font-bold text-[#282828] skt-heading-line">
                    Upcoming Events
                  </h2>
                </div>
                <Link
                  href="/events/upcoming"
                  className="rounded-full bg-[#00b965] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
                >
                  VIEW ALL EVENTS
                </Link>
              </div>
              <div className="space-y-4">
                {upcomingEvents.map((evt) => (
                  <article key={evt.id} className="grid sm:grid-cols-12 overflow-hidden rounded border border-border-subtle bg-white">
                    <Link href={`/events/${evt.slug}`} className="relative sm:col-span-4 aspect-[16/10] sm:aspect-auto bg-[#f2f2f2]">
                      <Image
                        src={evt.image}
                        alt={evt.seo.imageAlt || evt.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, 200px"
                      />
                    </Link>
                    <div className="sm:col-span-8 p-4">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#555555]">
                        <span className="inline-flex items-center gap-1 font-semibold text-[#00b965]">
                          <CalendarIcon className="h-3.5 w-3.5" />
                          {evt.date}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPinIcon className="h-3.5 w-3.5" />
                          {evt.location}
                        </span>
                      </div>
                      <h3 className="mt-1.5 font-editorial text-lg font-bold text-[#282828]">
                        <Link href={`/events/${evt.slug}`} className="hover:text-[#00b965]">
                          {evt.title}
                        </Link>
                      </h3>
                      <p className="mt-1 text-xs text-[#3f3f3f]">{evt.summary}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#00b965]">
                    Insights &amp; Reports
                  </p>
                  <h2 className="mt-1 font-editorial text-2xl font-bold text-[#282828] skt-heading-line">
                    Publications &amp; Blogs
                  </h2>
                </div>
                <Link
                  href="/insights"
                  className="rounded-full border border-[#282828] px-4 py-1.5 text-xs font-semibold text-[#282828] hover:bg-[#00b965] hover:border-[#00b965] hover:text-white transition-colors"
                >
                  ALL INSIGHTS
                </Link>
              </div>
              <div className="space-y-4">
                {insights.slice(0, 3).map((item) => (
                  <article key={item.id} className="grid sm:grid-cols-12 overflow-hidden rounded border border-border-subtle bg-white">
                    <Link href={`/insights/${item.slug}`} className="relative sm:col-span-4 aspect-[16/10] sm:aspect-auto bg-[#f2f2f2]">
                      <Image
                        src={item.image}
                        alt={item.seo.imageAlt || item.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, 200px"
                      />
                    </Link>
                    <div className="sm:col-span-8 p-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="uppercase tracking-wider font-semibold text-[#00b965]">
                          {item.kind}
                        </span>
                        <span className="text-[#555555]">{item.readTimeOrFormat}</span>
                      </div>
                      <h3 className="mt-1.5 font-editorial text-lg font-bold text-[#282828]">
                        <Link href={`/insights/${item.slug}`} className="hover:text-[#00b965]">
                          {item.title}
                        </Link>
                      </h3>
                      <p className="mt-1 text-xs text-[#3f3f3f]">{item.summary}</p>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs & Join / Contact Strip */}
      <section aria-labelledby="faq-heading" className="bg-white py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 id="faq-heading" className="font-editorial text-3xl font-bold text-[#282828] skt-heading-line-center">
              Frequently Asked Questions
            </h2>
          </div>

          <FaqAccordion faqs={faqs} />

          <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded bg-[#282828] p-7 text-white sm:flex-row sm:items-center">
            <div>
              <h3 className="font-editorial text-xl font-bold">
                Join Hands for Grassroots Impact
              </h3>
              <p className="mt-1 text-sm text-[#d9d9d9]">
                Explore our governance disclosures or submit a partnership, school workshop, or volunteer request.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/governance"
                className="rounded-full border border-white/50 px-5 py-2 text-xs font-semibold text-white hover:bg-white hover:text-[#282828] transition-colors"
              >
                Governance
              </Link>
              <Link
                href="/contact/enquiries"
                className="rounded-full bg-[#00b965] px-5 py-2 text-xs font-semibold text-white hover:bg-[#ffd857] hover:text-[#282828] transition-colors"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
