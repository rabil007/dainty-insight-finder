import { createFileRoute, Link, useRouteContext } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { OptimizedImage, catalogGridSizes } from "@/components/ui/optimized-image";
import { galleryImages } from "@/data/products";
import { resolveSiteContact, site, siteUrl } from "@/lib/site";
import {
  buildFaqStructuredData,
  buildOrganizationStructuredData,
  getHomeFaq,
} from "@/lib/business-seo";
import { serializeCatalogJsonLd } from "@/lib/catalog-seo";
import { useSiteContact } from "@/hooks/useSiteContact";
import { getRootPageData, getHomeGallery, getHomeTestimonials } from "@/lib/api/catalog";
import momentSaveTheDate from "@/assets/moment-savethedate-1024.webp";
import momentSaveTheDateSmall from "@/assets/moment-savethedate-480.webp";
import momentBirthday from "@/assets/moment-birthday-1024.webp";
import momentBirthdaySmall from "@/assets/moment-birthday-480.webp";
import momentProposal from "@/assets/moment-proposal-1024.webp";
import momentProposalSmall from "@/assets/moment-proposal-480.webp";
import momentCouple from "@/assets/moment-couple-1024.webp";
import momentCoupleSmall from "@/assets/moment-couple-480.webp";
import momentReel from "@/assets/moment-reel-1024.webp";
import momentReelSmall from "@/assets/moment-reel-480.webp";

export const Route = createFileRoute("/")({
  loader: async () => {
    const [{ siteSettings }, testimonials, featuredGallery] = await Promise.all([
      getRootPageData(),
      getHomeTestimonials(),
      getHomeGallery(),
    ]);
    return { siteSettings, testimonials, featuredGallery };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: "DaintyHand - Handcrafted Gifts & Wedding Studio in Perinthalmanna, Kerala" },
      {
        name: "description",
        content:
          "Custom hampers, nikah invitations, save-the-date shoots, proposal setups & memory reels handcrafted by Nafisa in Perinthalmanna, Kerala. We ship across India & worldwide.",
      },
      {
        property: "og:title",
        content: "DaintyHand - Handcrafted Gifts & Wedding Studio in Perinthalmanna, Kerala",
      },
      {
        property: "og:description",
        content:
          "Wedding gifts, nikah invitations, save-the-date shoots & surprise setups handcrafted in Perinthalmanna and shipped across India & worldwide.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: siteUrl("/") },
      { property: "og:image", content: siteUrl("/og-image.jpg") },
      { property: "og:locale", content: "en_IN" },
      { name: "twitter:card", content: "summary_large_image" },
      {
        name: "twitter:title",
        content: "DaintyHand - Handcrafted Gifts & Wedding Studio in Perinthalmanna, Kerala",
      },
      {
        name: "twitter:description",
        content:
          "Custom hampers, nikah invitations, save-the-date shoots & surprise setups handcrafted in Perinthalmanna, Kerala.",
      },
      { name: "twitter:image", content: siteUrl("/og-image.jpg") },
    ],
    links: [{ rel: "canonical", href: siteUrl("/") }],
    scripts: [
      {
        type: "application/ld+json",
        children: serializeCatalogJsonLd({
          "@context": "https://schema.org",
          "@graph": [
            buildOrganizationStructuredData(loaderData?.siteSettings),
            buildFaqStructuredData(resolveSiteContact(loaderData?.siteSettings).location),
          ],
        }),
      },
    ],
  }),
  component: Index,
});

const moments = [
  {
    title: "Save The Date Shoots",
    image: momentSaveTheDate,
    srcSet: `${momentSaveTheDateSmall} 480w, ${momentSaveTheDate} 1024w`,
    alt: "Save The Date couple pre-wedding shoot by DaintyHand in Kozhikode Kerala",
    blurb: "Styled couple shoots edited as your save-the-date film & cards.",
  },
  {
    title: "Birthday Surprise Setups",
    image: momentBirthday,
    srcSet: `${momentBirthdaySmall} 480w, ${momentBirthday} 1024w`,
    alt: "Birthday surprise room floral setup by DaintyHand Perinthalmanna Kerala",
    blurb: "Decor, florals and signage set up while they're away.",
  },
  {
    title: "Proposal Moments",
    image: momentProposal,
    srcSet: `${momentProposalSmall} 480w, ${momentProposal} 1024w`,
    alt: "Romantic proposal setup with flowers and candlelight in Kerala",
    blurb: "Intimate styled setups for the moment you ask.",
  },
  {
    title: "Couple Content",
    image: momentCouple,
    srcSet: `${momentCoupleSmall} 480w, ${momentCouple} 1024w`,
    alt: "Editorial couple portrait photo shoot by DaintyHand Malappuram",
    blurb: "Editorial portraits and pre-wedding content shoots.",
  },
  {
    title: "Memory Reels",
    image: momentReel,
    srcSet: `${momentReelSmall} 480w, ${momentReel} 1024w`,
    alt: "Cinematic wedding memory video reel by DaintyHand",
    blurb: "Cinematic 30–60s reels from your photos & clips.",
  },
];

const features = [
  { t: "Handcrafted with care", d: "Every ribbon, flower and detail arranged by hand." },
  { t: "Fully personalised", d: "Every creation designed around your story." },
  { t: "Wedding specialists", d: "Trusted for engagements, nikahs and celebrations." },
  { t: "Memory makers", d: "We create experiences — not just gifts." },
  { t: "Global delivery", d: "Handcrafted in Kerala, delivered anywhere in India or abroad." },
];

const galleryAspects = [
  "aspect-[4/5]",
  "aspect-[4/3]",
  "aspect-[2/3]",
  "aspect-square",
  "aspect-[4/3]",
  "aspect-[4/5]",
] as const;

type GalleryDisplayItem = {
  src: string;
  alt: string;
  slug?: string;
  w: number;
  h: number;
};

function buildGalleryItems(
  featured: Array<{ slug: string; name: string; blurb: string; image: string }>,
): GalleryDisplayItem[] {
  if (featured.length > 0) {
    return featured.map((product, index) => ({
      src: product.image,
      alt: product.name,
      slug: product.slug,
      w: 640,
      h: index % 2 === 0 ? 800 : 512,
    }));
  }

  return galleryImages.map((img) => ({
    src: img.src,
    alt: img.alt,
    w: img.w,
    h: img.h,
  }));
}

function Index() {
  const { categories } = useRouteContext({ from: "__root__" });
  const { testimonials, featuredGallery } = Route.useLoaderData();
  const galleryItems = buildGalleryItems(featuredGallery);
  const { waLink, founder, location } = useSiteContact();

  return (
    <PageShell>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <header className="relative pt-16 pb-24 md:pt-24 md:pb-40 overflow-hidden px-5 md:px-6 border-b border-border">
        <div className="max-w-5xl mx-auto text-center">
          {/* eyebrow + location */}
          <span className="font-mono text-[10px] uppercase tracking-[0.35em] text-muted animate-reveal block mb-6 md:mb-8">
            {location}
          </span>

          {/* headline */}
          <h1
            className="font-display text-[3rem] sm:text-7xl md:text-[7rem] leading-[0.88] tracking-tighter mb-8 md:mb-12 animate-reveal"
            style={{ animationDelay: "80ms" }}
          >
            Handcrafted
            <br />
            gifts &amp;
            <br />
            <span className="italic font-normal text-primary">wedding studio.</span>
          </h1>

          {/* subtext */}
          <p
            className="text-sm text-muted leading-relaxed max-w-xs mx-auto text-pretty mb-8 md:mb-12 animate-reveal"
            style={{ animationDelay: "160ms" }}
          >
            Handcrafted in Perinthalmanna.
            <br />
            Shipped across India &amp; worldwide.
          </p>

          {/* CTAs */}
          <div
            className="flex flex-col sm:flex-row gap-3 justify-center animate-reveal"
            style={{ animationDelay: "240ms" }}
          >
            <a
              href={waLink(`Hi ${founder}, I'd like to enquire about a custom order.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-4 bg-foreground text-background px-7 py-4 rounded-full text-xs font-semibold uppercase tracking-widest hover:bg-primary transition-all active:scale-95 group"
            >
              Enquire on WhatsApp
              <span className="w-5 h-px bg-background/40 group-hover:w-8 transition-all" />
            </a>
            <Link
              to="/catalog"
              className="inline-flex items-center justify-center gap-3 border border-foreground/30 px-7 py-4 rounded-full text-xs font-semibold uppercase tracking-widest hover:border-foreground hover:bg-surface transition-all"
            >
              View Creations
            </Link>
          </div>
        </div>

        {/* decorative ribbon line */}
        <div className="absolute bottom-0 left-0 w-full h-px bg-border flex items-center overflow-hidden">
          <div
            className="w-48 h-px bg-primary animate-ribbon"
            style={{ animationDelay: "800ms" }}
          />
        </div>
      </header>

      {/* ── Categories grid ──────────────────────────────────── */}
      <section className="px-5 md:px-6 py-16 md:py-24">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10 md:mb-14">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
                What We Create
              </span>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl tracking-tighter mt-3 italic text-balance">
                Custom Handcrafted Gifts for Every Occasion in Kerala
              </h2>
            </div>
            <Link
              to="/catalog"
              className="shrink-0 text-[10px] uppercase tracking-widest font-semibold border-b border-foreground pb-0.5 hover:text-primary hover:border-primary transition-colors self-start sm:self-auto"
            >
              View all creations →
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border border border-border overflow-hidden rounded-sm">
            {categories.map((cat, i) => (
              <Link
                key={cat.id}
                to="/catalog"
                search={{ category: cat.id }}
                className="bg-background p-4 md:p-7 group hover:bg-surface transition-colors flex flex-col"
              >
                <span className="font-mono text-[9px] text-muted mb-3 md:mb-5 block">
                  ({String(i + 1).padStart(2, "0")})
                </span>
                <div className="aspect-4/5 overflow-hidden rounded-sm mb-3 md:mb-4">
                  <OptimizedImage
                    src={cat.image}
                    alt={`${cat.label} handcrafted by DaintyHand, Perinthalmanna Kerala`}
                    width={512}
                    height={640}
                    sizes={catalogGridSizes}
                    priority={i === 0}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <h3 className="font-display text-base md:text-xl mb-1.5 md:mb-2 italic">
                  {cat.label}
                </h3>
                <p className="text-[11px] text-muted leading-relaxed hidden md:block">
                  {cat.blurb}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why DaintyHand (horizontal scroll on mobile) ─────── */}
      <section className="border-t border-border bg-surface/40">
        <div className="max-w-7xl mx-auto px-5 md:px-6 py-12 md:py-20">
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted block mb-8 md:mb-10">
            Why DaintyHand
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-px bg-border border border-border rounded-sm overflow-hidden">
            {features.map((f, i) => (
              <div key={f.t} className="bg-background p-6 md:p-8">
                <span className="font-mono text-[9px] text-primary block mb-4">0{i + 1}</span>
                <h3 className="font-display text-lg italic mb-2 leading-tight">{f.t}</h3>
                <p className="text-xs text-muted leading-relaxed">{f.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Moments gallery ──────────────────────────────────── */}
      <section className="py-16 md:py-24 px-5 md:px-6 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10 md:mb-14">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
                Beyond Gifting
              </span>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl tracking-tighter mt-3 italic text-balance">
                Wedding &amp; Celebration Services in Kerala
              </h2>
            </div>
            <Link
              to="/services"
              className="shrink-0 text-[10px] uppercase tracking-widest font-semibold border-b border-foreground pb-0.5 hover:text-primary hover:border-primary transition-colors self-start sm:self-auto"
            >
              Explore services →
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-4">
            {moments.map((m, i) => (
              <figure
                key={m.title}
                className={`group relative overflow-hidden rounded-sm ${
                  i === 0
                    ? "col-span-2 md:col-span-2 md:row-span-2 aspect-square md:aspect-auto"
                    : "aspect-3/4"
                }`}
              >
                <OptimizedImage
                  src={m.image}
                  srcSet={m.srcSet}
                  width={1024}
                  height={1024}
                  alt={m.alt || m.title}
                  sizes={
                    i === 0 ? "(max-width: 768px) 100vw, 40vw" : "(max-width: 768px) 50vw, 20vw"
                  }
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <figcaption className="absolute inset-0 bg-linear-to-t from-foreground/80 via-foreground/5 to-transparent flex flex-col justify-end p-3 md:p-5">
                  <h3 className="font-display italic text-background text-sm sm:text-base md:text-xl leading-tight">
                    {m.title}
                  </h3>
                  <p className="text-background/70 text-[11px] mt-1 hidden md:block">{m.blurb}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────── */}
      <section className="py-16 md:py-24 px-5 md:px-6 bg-foreground text-background">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12 md:mb-16">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-background/50 block mb-3">
                How It Works
              </span>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl italic leading-tight">
                A simple,
                <br className="hidden md:block" /> considered process.
              </h2>
            </div>
            <a
              href={waLink(`Hi ${founder}, I'd like to start a custom order.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-4 bg-primary text-background px-7 py-4 rounded-full text-xs font-semibold uppercase tracking-widest hover:bg-primary/90 transition-all active:scale-95 self-start md:self-auto"
            >
              Start now
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-px bg-background/10">
            {[
              {
                t: "Share your idea",
                d: "Message on WhatsApp with the occasion, vibe and budget.",
              },
              {
                t: "We design",
                d: "We send mood boards, materials and a custom quote within 24 hours.",
              },
              {
                t: "Approve & confirm",
                d: "Approve the design, confirm with advance, we begin handcrafting.",
              },
              {
                t: "Delivery",
                d: "Hand-delivered locally or shipped anywhere in India & worldwide.",
              },
            ].map((s, i) => (
              <div key={s.t} className="bg-foreground p-7 md:p-10 border-border">
                <span className="font-mono text-[10px] text-accent-on-dark block mb-5">
                  Step 0{i + 1}
                </span>
                <h3 className="font-display italic text-xl md:text-2xl mb-3 leading-tight">
                  {s.t}
                </h3>
                <p className="text-xs text-background/60 leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Credibility stats ────────────────────────────────── */}
      <section className="py-16 md:py-24 px-5 md:px-6 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-border border border-border rounded-sm overflow-hidden">
            {[
              { n: "500+", l: "Happy Customers" },
              { n: "4 yrs", l: "Of Handcrafting" },
              { n: "1,000+", l: "Pieces Created" },
              { n: "Worldwide", l: "Orders Delivered" },
            ].map((s) => (
              <div
                key={s.l}
                className="bg-background min-w-0 px-4 py-6 sm:px-6 sm:py-8 md:px-10 md:py-12"
              >
                <div className="font-display text-2xl sm:text-3xl md:text-5xl text-primary italic leading-none mb-2 md:mb-3 wrap-break-word">
                  {s.n}
                </div>
                <div className="font-mono text-[8px] sm:text-[9px] uppercase tracking-[0.2em] sm:tracking-[0.25em] text-muted leading-snug">
                  {s.l}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Gallery ──────────────────────────────────────────── */}
      <section className="py-16 md:py-24 bg-foreground text-background">
        <div className="max-w-7xl mx-auto px-5 md:px-6">
          <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4 mb-10 md:mb-16">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-background/50 block mb-3">
                Recent Creations
              </span>
              <h2 className="font-display text-3xl sm:text-4xl italic text-balance">
                Hampers, bouquets, shoots &amp; more.
              </h2>
            </div>
            <a
              href={site.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-block text-[10px] uppercase tracking-[0.2em] border-b border-background/30 pb-1 hover:border-background self-start md:self-auto"
            >
              View more on Instagram
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
            <div className="space-y-3 md:space-y-6">
              {galleryItems[0] ? (
                <GalleryImg img={galleryItems[0]} aspect={galleryAspects[0]} />
              ) : null}
              {galleryItems[1] ? (
                <GalleryImg img={galleryItems[1]} aspect={galleryAspects[1]} />
              ) : null}
            </div>
            <div className="space-y-3 md:space-y-6 pt-10 md:pt-20">
              {galleryItems[2] ? (
                <GalleryImg img={galleryItems[2]} aspect={galleryAspects[2]} />
              ) : null}
              {galleryItems[3] ? (
                <GalleryImg img={galleryItems[3]} aspect={galleryAspects[3]} />
              ) : null}
            </div>
            <div className="hidden md:block space-y-6">
              {galleryItems[4] ? (
                <GalleryImg img={galleryItems[4]} aspect={galleryAspects[4]} />
              ) : null}
              {galleryItems[5] ? (
                <GalleryImg img={galleryItems[5]} aspect={galleryAspects[5]} />
              ) : null}
            </div>
          </div>

          <div className="mt-8 text-center md:hidden">
            <a
              href={site.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] uppercase tracking-[0.2em] border-b border-background/30 pb-1"
            >
              View more on Instagram
            </a>
          </div>
        </div>
      </section>

      {/* ── Testimonials ─────────────────────────────────────── */}
      <section className="py-16 md:py-24 px-5 md:px-6 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10 md:mb-16">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
                Testimonials
              </span>
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl tracking-tighter mt-3 italic">
                {testimonials.heading}
              </h2>
            </div>
            <a
              href={waLink(`Hi ${founder}, I'd like to enquire about a custom order.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 text-[10px] uppercase tracking-widest font-semibold border-b border-foreground pb-0.5 hover:text-primary hover:border-primary transition-colors self-start sm:self-auto"
            >
              Become our next story →
            </a>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border border border-border rounded-sm overflow-hidden">
            {testimonials.items.map((t) => (
              <figure key={t.id} className="bg-background p-6 md:p-8 flex flex-col">
                <div
                  className="text-primary tracking-widest text-xs mb-5"
                  aria-label="5 out of 5 stars"
                >
                  ★★★★★
                </div>
                <blockquote className="font-display italic text-base leading-relaxed mb-6 flex-1">
                  "{t.quote}"
                </blockquote>
                <figcaption className="border-t border-border pt-4">
                  <div className="text-sm font-medium">{t.customerName}</div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted mt-1">
                    {t.location} · {t.context}
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ Section ───────────────────────────────────────── */}
      <section className="py-16 md:py-24 px-5 md:px-6 border-t border-border bg-surface/30">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
              Frequently Asked Questions
            </span>
            <h2 className="font-display text-3xl sm:text-4xl md:text-5xl tracking-tighter mt-3 italic">
              Everything you need to know.
            </h2>
          </div>

          <div className="space-y-4">
            {getHomeFaq(location).map((faq) => (
              <details
                key={faq.q}
                className="group bg-background border border-border rounded-sm p-6 cursor-pointer"
              >
                <summary className="font-display italic text-lg sm:text-xl flex items-center justify-between list-none select-none">
                  <span>{faq.q}</span>
                  <span className="font-mono text-xs text-muted group-open:rotate-45 transition-transform duration-200 ml-4">
                    +
                  </span>
                </summary>
                <p className="text-xs sm:text-sm text-muted leading-relaxed mt-4 pt-4 border-t border-border">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ── Closing CTA ──────────────────────────────────────── */}
      <section className="py-20 md:py-32 px-5 md:px-6 bg-foreground text-background">
        <div className="max-w-5xl mx-auto">
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-background/50 block mb-5">
            Ready to begin?
          </span>
          <h2 className="font-display text-[2.5rem] sm:text-6xl md:text-7xl italic leading-[0.9] tracking-tighter mb-10 md:mb-14 text-balance">
            Every gift starts with <span className="text-accent-on-dark">your story.</span>
          </h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={waLink(`Hi ${founder}, I'd like to start a custom order.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-4 bg-primary text-background px-8 py-4 rounded-full text-xs font-semibold uppercase tracking-widest hover:bg-primary/90 transition-all active:scale-95 group"
            >
              Start on WhatsApp
              <span className="w-5 h-px bg-background/40 group-hover:w-8 transition-all" />
            </a>
            <Link
              to="/catalog"
              className="inline-flex items-center justify-center gap-4 border border-background/30 px-8 py-4 rounded-full text-xs font-semibold uppercase tracking-widest hover:border-background transition-all"
            >
              Browse Creations
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

function GalleryImg({ img, aspect }: { img: GalleryDisplayItem; aspect: string }) {
  const image = (
    <OptimizedImage
      src={img.src}
      alt={img.alt}
      width={img.w}
      height={img.h}
      sizes="(max-width: 768px) 50vw, 25vw"
      className="w-full h-full object-cover"
    />
  );

  if (img.slug) {
    return (
      <Link
        to="/catalog/$slug"
        params={{ slug: img.slug }}
        className={`block w-full ${aspect} overflow-hidden rounded-sm`}
      >
        {image}
      </Link>
    );
  }

  return <div className={`w-full ${aspect} overflow-hidden rounded-sm`}>{image}</div>;
}
