import bcrypt from "bcryptjs";
import { count } from "drizzle-orm";
import {
  DISCLOSURES,
  EVENTS,
  GENERAL_FAQS,
  HOME_SEO,
  IMPACT_DIMENSIONS,
  IMPACT_METRICS,
  INITIATIVES,
  INSIGHTS,
  MEDIA_ITEMS,
  SITE_CONFIG,
  STORIES,
  TRUSTEES,
} from "@/data/foundation";
import {
  FIELD_GALLERY_SLIDES,
  HERO_SLIDES,
  INITIATIVE_GALLERIES,
} from "@/data/gallery";
import { getDb, getSql, hasDatabaseConfigured, schema } from "./index";

export const DEFAULT_PILLAR_BREAKDOWN = [
  {
    id: "all",
    label: "All Programmes",
    beneficiaries: 240000,
    target: 250000,
    states: "9 States • 42 Districts",
    highlight: "62% of total direct and indirect beneficiaries are women and adolescent girls.",
  },
  {
    id: "financial-literacy",
    label: "Financial & Investor Literacy",
    beneficiaries: 117000,
    target: 125000,
    states: "8 States • 1,050+ Camps",
    highlight: "78% of participants adopted formal savings or fraud-safety practices within six months.",
  },
  {
    id: "education-health",
    label: "Education & Preventive Health",
    beneficiaries: 83000,
    target: 90000,
    states: "6 States • 185 Schools & 210 Camps",
    highlight: "71% of remedial learners achieved grade-level numeracy; 14,500+ linked to public healthcare.",
  },
  {
    id: "livelihoods-rural",
    label: "Women SHGs & Rural Resilience",
    beneficiaries: 40000,
    target: 45000,
    states: "5 States • 420 SHGs & 68 Villages",
    highlight: "11,200+ micro-enterprises supported and 180M+ litres of rainwater storage capacity restored.",
  },
];

export const DEFAULT_STATE_REACH = [
  { state: "Maharashtra", districts: 12, share: 88 },
  { state: "Rajasthan", districts: 7, share: 66 },
  { state: "Odisha", districts: 6, share: 54 },
  { state: "Madhya Pradesh", districts: 5, share: 46 },
  { state: "Uttar Pradesh & Bihar", districts: 7, share: 58 },
  { state: "Gujarat, Jharkhand & Assam", districts: 5, share: 42 },
];

export const DEFAULT_CMS_PAGES = [
  {
    slug: "about-story",
    section: "About Us",
    title: "Origins & Founding Purpose",
    eyebrow: "About Us • Our Story",
    description:
      "How Trust Group Foundation began with community financial literacy camps and grew into seven integrated development programmes across India.",
    bodyJson: {
      paragraphs: [
        "Trust Group Foundation was established with a straightforward goal: to build an accountable, non-commercial civic institution focused on lasting community resilience rather than one-off charity drives.",
        "While supported through CSR commitments, the Foundation operates independently from commercial activities under the guidance of an independent Board of Trustees.",
        "Starting with vernacular financial literacy workshops and women's self-help collectives in Maharashtra, our field partnerships now span 42 districts across nine Indian states—supporting education, preventive healthcare, rural water conservation, and cultural heritage.",
      ],
      image: "/images/about-2.jpg",
      imageAlt: "Rural community and grassroots engagement across India",
    },
    seoJson: {
      pageTitle: "Our Story",
      slug: "about-story",
      metaTitle: "Our Story — Origins & Institutional Purpose",
      metaDescription:
        "Discover the origins of Trust Group Foundation and how its grassroots financial literacy and women's livelihood efforts expanded to 42 Indian districts.",
      focusKeyword: "Trust Group Foundation story",
      imageAlt: "Rural community and grassroots engagement across India",
      schemaType: "WebPage" as const,
      authorName: "Trust Group Foundation",
      publishedDate: "2026-04-01",
      updatedDate: "2026-12-30",
      noIndex: false,
    },
  },
  {
    slug: "about-vision-mission",
    section: "About Us",
    title: "Our Vision & Mission",
    eyebrow: "About Us • Vision & Mission",
    description:
      "Guiding principles behind our work across education, women's livelihoods, financial literacy, healthcare awareness, and rural resilience.",
    bodyJson: {
      visionTitle: "Dignified, Informed & Resilient Communities",
      visionText:
        "An equitable society across India where every household—especially women, first-generation learners, and rural families—possesses the knowledge, skills, preventive health awareness, and local institutional support needed to thrive with dignity.",
      missionTitle: "Grassroots Partnerships & Measurable Outcomes",
      missionText:
        "To co-design practical, scalable social development programmes alongside grassroots NGOs, public schools, and gram panchayats while maintaining strict independence from commercial activities, transparent governance, and open impact reporting.",
    },
    seoJson: {
      pageTitle: "Vision & Mission",
      slug: "about-vision-mission",
      metaTitle: "Vision & Mission — Trust Group Foundation",
      metaDescription:
        "Read Trust Group Foundation's vision for equitable, self-reliant communities and its mission of grassroots partnerships and open accountability.",
      focusKeyword: "Trust Group Foundation vision",
      imageAlt: "Trust Group Foundation Vision and Mission",
      schemaType: "WebPage" as const,
      authorName: "Trust Group Foundation",
      publishedDate: "2026-04-01",
      updatedDate: "2026-12-30",
      noIndex: false,
    },
  },
  {
    slug: "about-approach",
    section: "About Us",
    title: "How We Work on the Ground",
    eyebrow: "About Us • Our Approach",
    description:
      "A practical, three-step execution framework built around local ownership, institutional transparency, and measurable outcomes.",
    bodyJson: {
      steps: [
        {
          title: "1. Participatory Needs Mapping",
          text: "Every initiative begins with Gram Sabha, school, or Self-Help Group consultations so local community priorities shape programme design.",
        },
        {
          title: "2. Grassroots Partner Network",
          text: "We collaborate with vetted CSR-1 compliant NGOs, district health authorities, and public school teachers rather than building parallel silos.",
        },
        {
          title: "3. Outcome Tracking & Open Reporting",
          text: "Baseline and endline cohort indicators are reviewed quarterly and published openly in our Annual Social Impact Reports.",
        },
      ],
    },
    seoJson: {
      pageTitle: "Our Approach",
      slug: "about-approach",
      metaTitle: "Our Approach — Community-Led Execution Model",
      metaDescription:
        "Learn how Trust Group Foundation conducts participatory needs mapping, partners with CSR-1 NGOs, and audits social impact across India.",
      focusKeyword: "Trust Group Foundation approach",
      imageAlt: "Trust Group Foundation Grassroots Approach",
      schemaType: "WebPage" as const,
      authorName: "Trust Group Foundation",
      publishedDate: "2026-04-01",
      updatedDate: "2026-12-30",
      noIndex: false,
    },
  },
  {
    slug: "governance-csr-policy",
    section: "Governance & Disclosures",
    title: "Corporate Social Responsibility (CSR) Policy",
    eyebrow: "Governance & Disclosures • CSR Policy",
    description:
      "Board-approved charter governing programme selection, grassroots partner due diligence, conflict-of-interest safeguards, and impact reporting.",
    bodyJson: {
      clauses: [
        "Strict alignment with Schedule VII social development categories including women empowerment, education, preventive healthcare, rural development, and cultural preservation.",
        "Complete institutional separation between Foundation grants and any commercial sales, marketing, or product promotion.",
        "Three-tier due diligence for all grassroots CSR-1 implementing partners, including registration verification and audited track-record reviews.",
        "Milestone-linked fund disbursements and quarterly community review circles overseen by the Audit and Compliance Committee.",
      ],
    },
    seoJson: {
      pageTitle: "CSR Policy",
      slug: "governance-csr-policy",
      metaTitle: "CSR Policy — Corporate Social Responsibility Framework",
      metaDescription:
        "Read Trust Group Foundation's Corporate Social Responsibility (CSR) Policy covering Schedule VII focus areas, partner due diligence, and ethical governance.",
      focusKeyword: "CSR Policy Trust Group Foundation",
      imageAlt: "Trust Group Foundation CSR Policy",
      schemaType: "WebPage" as const,
      authorName: "Trust Group Foundation Governance Committee",
      publishedDate: "2026-04-01",
      updatedDate: "2026-12-30",
      noIndex: false,
    },
  },
];

let bootstrapPromise: Promise<boolean> | null = null;

async function createTables() {
  const sql = getSql();

  await sql`
    CREATE TABLE IF NOT EXISTS admin_users (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'editor',
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      last_login_at TIMESTAMP,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS site_settings (
      id SERIAL PRIMARY KEY,
      key TEXT NOT NULL UNIQUE,
      value_json JSONB NOT NULL,
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS cms_pages (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      section TEXT NOT NULL,
      title TEXT NOT NULL,
      eyebrow TEXT NOT NULL,
      description TEXT NOT NULL,
      body_json JSONB NOT NULL,
      seo_json JSONB NOT NULL,
      is_published BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS initiatives (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      short_title TEXT NOT NULL,
      category TEXT NOT NULL,
      image TEXT NOT NULL,
      image_alt TEXT NOT NULL,
      summary TEXT NOT NULL,
      social_issue TEXT NOT NULL,
      objectives_json JSONB NOT NULL,
      programme_methodology TEXT NOT NULL,
      programme_details_json JSONB NOT NULL,
      geographical_coverage_json JSONB NOT NULL,
      beneficiaries_json JSONB NOT NULL,
      media_caption TEXT NOT NULL,
      gallery_json JSONB NOT NULL,
      related_publications_json JSONB NOT NULL,
      related_insight_slugs_json JSONB NOT NULL,
      faqs_json JSONB NOT NULL,
      seo_json JSONB NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_published BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      iso_date TEXT NOT NULL,
      location TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'upcoming',
      category TEXT NOT NULL,
      image TEXT NOT NULL,
      related_initiative_slug TEXT NOT NULL,
      summary TEXT NOT NULL,
      registration_note TEXT NOT NULL,
      details_json JSONB NOT NULL,
      highlights_json JSONB NOT NULL,
      seo_json JSONB NOT NULL,
      is_published BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS stories (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL DEFAULT 'story-of-change',
      name TEXT NOT NULL,
      location TEXT NOT NULL,
      initiative TEXT NOT NULL,
      initiative_slug TEXT NOT NULL,
      headline TEXT NOT NULL,
      quote TEXT NOT NULL,
      outcome TEXT NOT NULL,
      image TEXT NOT NULL,
      full_story_json JSONB NOT NULL,
      seo_json JSONB NOT NULL,
      is_published BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS insights (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      kind TEXT NOT NULL DEFAULT 'blog',
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      author TEXT NOT NULL,
      read_time_or_format TEXT NOT NULL,
      image TEXT NOT NULL,
      pdf_url TEXT,
      summary TEXT NOT NULL,
      key_takeaways_json JSONB NOT NULL,
      body_json JSONB NOT NULL,
      related_initiative_slugs_json JSONB NOT NULL,
      seo_json JSONB NOT NULL,
      is_published BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS media_items (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      kind TEXT NOT NULL DEFAULT 'news',
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      source_or_format TEXT NOT NULL,
      image TEXT NOT NULL,
      media_url TEXT,
      summary TEXT NOT NULL,
      body_json JSONB NOT NULL,
      related_initiative_slug TEXT NOT NULL,
      seo_json JSONB NOT NULL,
      is_published BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS gallery_photos (
      id SERIAL PRIMARY KEY,
      src TEXT NOT NULL,
      alt TEXT NOT NULL,
      caption TEXT NOT NULL,
      category TEXT NOT NULL,
      href TEXT,
      scope TEXT NOT NULL DEFAULT 'field_gallery',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS disclosures (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      period TEXT NOT NULL,
      format TEXT NOT NULL,
      pdf_url TEXT,
      summary TEXT NOT NULL,
      highlights_json JSONB NOT NULL,
      seo_json JSONB NOT NULL,
      is_published BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS enquiries (
      id SERIAL PRIMARY KEY,
      reference_id TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL DEFAULT 'enquiry',
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      organisation TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      admin_notes TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS audit_logs (
      id SERIAL PRIMARY KEY,
      user_id INTEGER,
      user_email TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      details TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `;
}

export async function seedDatabase(): Promise<void> {
  const db = getDb();

  const [{ total: userCount }] = await db.select({ total: count() }).from(schema.adminUsers);
  if (Number(userCount) === 0) {
    const defaultEmail = (process.env.ADMIN_EMAIL || "admin@trustgroupfoundation.org").toLowerCase();
    const defaultPassword = process.env.ADMIN_PASSWORD || "TrustAdmin@2026";
    const passwordHash = await bcrypt.hash(defaultPassword, 12);

    await db
      .insert(schema.adminUsers)
      .values({
        name: "Foundation Super Admin",
        email: defaultEmail,
        passwordHash,
        role: "super_admin",
        isActive: true,
      })
      .onConflictDoNothing();
  }

  const [{ total: settingsCount }] = await db.select({ total: count() }).from(schema.siteSettings);
  if (Number(settingsCount) === 0) {
    const settingsEntries: { key: string; valueJson: unknown }[] = [
      { key: "site_config", valueJson: SITE_CONFIG },
      { key: "home_seo", valueJson: HOME_SEO },
      { key: "hero_slides", valueJson: HERO_SLIDES },
      { key: "impact_metrics", valueJson: IMPACT_METRICS },
      { key: "impact_dimensions", valueJson: IMPACT_DIMENSIONS },
      { key: "pillar_breakdown", valueJson: DEFAULT_PILLAR_BREAKDOWN },
      { key: "state_reach", valueJson: DEFAULT_STATE_REACH },
      { key: "general_faqs", valueJson: GENERAL_FAQS },
      { key: "trustees", valueJson: TRUSTEES },
    ];
    for (const entry of settingsEntries) {
      await db.insert(schema.siteSettings).values(entry).onConflictDoNothing();
    }
  }

  const [{ total: pageCount }] = await db.select({ total: count() }).from(schema.cmsPages);
  if (Number(pageCount) === 0) {
    for (const page of DEFAULT_CMS_PAGES) {
      await db
        .insert(schema.cmsPages)
        .values({
          slug: page.slug,
          section: page.section,
          title: page.title,
          eyebrow: page.eyebrow,
          description: page.description,
          bodyJson: page.bodyJson,
          seoJson: page.seoJson,
          isPublished: true,
        })
        .onConflictDoNothing();
    }
  }

  const [{ total: initCount }] = await db.select({ total: count() }).from(schema.initiatives);
  if (Number(initCount) === 0) {
    for (let i = 0; i < INITIATIVES.length; i += 1) {
      const item = INITIATIVES[i];
      const gallery = INITIATIVE_GALLERIES[item.slug] ?? [
        { src: item.image, alt: item.imageAlt, caption: item.mediaCaption },
      ];
      await db
        .insert(schema.initiatives)
        .values({
          slug: item.slug,
          title: item.title,
          shortTitle: item.shortTitle,
          category: item.category,
          image: item.image,
          imageAlt: item.imageAlt,
          summary: item.summary,
          socialIssue: item.socialIssue,
          objectivesJson: item.objectives,
          programmeMethodology: item.programmeMethodology,
          programmeDetailsJson: item.programmeDetails,
          geographicalCoverageJson: item.geographicalCoverage,
          beneficiariesJson: item.beneficiariesAndOutcomes,
          mediaCaption: item.mediaCaption,
          galleryJson: gallery,
          relatedPublicationsJson: item.relatedPublications,
          relatedInsightSlugsJson: item.relatedInsightSlugs,
          faqsJson: item.faqs,
          seoJson: item.seo,
          sortOrder: i + 1,
          isPublished: true,
        })
        .onConflictDoNothing();
    }
  }

  const [{ total: eventCount }] = await db.select({ total: count() }).from(schema.events);
  if (Number(eventCount) === 0) {
    for (const evt of EVENTS) {
      await db
        .insert(schema.events)
        .values({
          slug: evt.slug,
          title: evt.title,
          date: evt.date,
          isoDate: evt.isoDate,
          location: evt.location,
          status: evt.status,
          category: evt.category,
          image: evt.image,
          relatedInitiativeSlug: evt.relatedInitiativeSlug,
          summary: evt.summary,
          registrationNote: evt.registrationNote,
          detailsJson: evt.details,
          highlightsJson: evt.highlights,
          seoJson: evt.seo,
          isPublished: true,
        })
        .onConflictDoNothing();
    }
  }

  const [{ total: storyCount }] = await db.select({ total: count() }).from(schema.stories);
  if (Number(storyCount) === 0) {
    for (const st of STORIES) {
      await db
        .insert(schema.stories)
        .values({
          slug: st.slug,
          type: st.type,
          name: st.name,
          location: st.location,
          initiative: st.initiative,
          initiativeSlug: st.initiativeSlug,
          headline: st.headline,
          quote: st.quote,
          outcome: st.outcome,
          image: st.image,
          fullStoryJson: st.fullStory,
          seoJson: st.seo,
          isPublished: true,
        })
        .onConflictDoNothing();
    }
  }

  const [{ total: insightCount }] = await db.select({ total: count() }).from(schema.insights);
  if (Number(insightCount) === 0) {
    for (const ins of INSIGHTS) {
      await db
        .insert(schema.insights)
        .values({
          slug: ins.slug,
          kind: ins.kind,
          title: ins.title,
          date: ins.date,
          author: ins.author,
          readTimeOrFormat: ins.readTimeOrFormat,
          image: ins.image,
          pdfUrl: null,
          summary: ins.summary,
          keyTakeawaysJson: ins.keyTakeaways,
          bodyJson: ins.body,
          relatedInitiativeSlugsJson: ins.relatedInitiativeSlugs,
          seoJson: ins.seo,
          isPublished: true,
        })
        .onConflictDoNothing();
    }
  }

  const [{ total: mediaCount }] = await db.select({ total: count() }).from(schema.mediaItems);
  if (Number(mediaCount) === 0) {
    for (const med of MEDIA_ITEMS) {
      await db
        .insert(schema.mediaItems)
        .values({
          slug: med.slug,
          kind: med.kind,
          title: med.title,
          date: med.date,
          sourceOrFormat: med.sourceOrFormat,
          image: med.image,
          mediaUrl: null,
          summary: med.summary,
          bodyJson: med.body,
          relatedInitiativeSlug: med.relatedInitiativeSlug,
          seoJson: med.seo,
          isPublished: true,
        })
        .onConflictDoNothing();
    }
  }

  const [{ total: galleryCount }] = await db.select({ total: count() }).from(schema.galleryPhotos);
  if (Number(galleryCount) === 0) {
    for (let i = 0; i < FIELD_GALLERY_SLIDES.length; i += 1) {
      const photo = FIELD_GALLERY_SLIDES[i];
      await db.insert(schema.galleryPhotos).values({
        src: photo.src,
        alt: photo.alt,
        caption: photo.caption,
        category: photo.category ?? "Field Gallery",
        href: photo.href ?? null,
        scope: "field_gallery",
        sortOrder: i + 1,
      });
    }
  }

  const [{ total: disclosureCount }] = await db.select({ total: count() }).from(schema.disclosures);
  if (Number(disclosureCount) === 0) {
    for (const doc of DISCLOSURES) {
      await db
        .insert(schema.disclosures)
        .values({
          slug: doc.slug,
          title: doc.title,
          category: doc.category,
          period: doc.period,
          format: doc.format,
          pdfUrl: null,
          summary: doc.summary,
          highlightsJson: doc.highlights,
          seoJson: doc.seo,
          isPublished: true,
        })
        .onConflictDoNothing();
    }
  }
}

export async function ensureDatabaseReady(): Promise<boolean> {
  if (!hasDatabaseConfigured()) {
    return false;
  }

  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
      await createTables();
      await seedDatabase();
      return true;
    })().catch((err) => {
      bootstrapPromise = null;
      throw err;
    });
  }

  return bootstrapPromise;
}
