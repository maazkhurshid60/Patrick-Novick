import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { INSIGHTS_PATH, SITE_URL, listArticles, readingMinutes } from "@/lib/insights";

/* Insights — first-person career advice published by the Metro PC Poster Tool
 * through /api/insights/webhook. The webhook calls revalidatePath on every
 * publish, so this page refreshes on demand; the long revalidate is only a
 * fallback. */
export const revalidate = 86400;

const TITLE = "Insights: Career Advice — Patrick Novick";
const DESCRIPTION =
  "First-person career advice from Patrick Novick: 35+ years of recruiting engineers and technical professionals, on resumes, interviews, offers and making your next move.";

export async function generateMetadata(): Promise<Metadata> {
  const articles = await listArticles();
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: `${SITE_URL}${INSIGHTS_PATH}` },
    openGraph: { title: TITLE, description: DESCRIPTION, url: `${SITE_URL}${INSIGHTS_PATH}`, type: "website" },
    // An empty listing is a thin page; keep it out of the index until the
    // first article is published.
    ...(articles.length === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

const dateFmt = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export default async function InsightsPage() {
  const articles = await listArticles();

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Blog",
      name: "Career Advice from Patrick Novick",
      description: DESCRIPTION,
      url: `${SITE_URL}${INSIGHTS_PATH}`,
      author: { "@type": "Person", name: "Patrick Novick", url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Insights", item: `${SITE_URL}${INSIGHTS_PATH}` },
      ],
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
      />
      <Navbar />
      <main className="pt-20" style={{ background: "var(--color-bg)" }}>
        {/* Intro */}
        <section className="py-20 lg:py-28">
          <div className="max-w-6xl mx-auto px-6">
            <p
              className="text-sm font-semibold uppercase tracking-widest mb-3 flex items-center gap-2"
              style={{ color: "var(--color-red)" }}
            >
              <span className="inline-block w-6 h-0.5" style={{ background: "var(--color-red)" }} />
              Insights
            </p>
            <h1
              className="text-4xl md:text-5xl font-black leading-tight mb-6 max-w-3xl"
              style={{ fontFamily: "var(--font-heading)", color: "var(--color-dark)" }}
            >
              Straight Talk From <span style={{ color: "var(--color-red)" }}>35 Years</span> of Recruiting
            </h1>
            <p className="text-base leading-relaxed max-w-2xl" style={{ color: "var(--color-gray)" }}>
              I&apos;ve spent more than three decades on both sides of the hiring
              table. Here I share what I&apos;ve learned about resumes, interviews,
              offers and making your next career move, so you can go in prepared.
            </p>
          </div>
        </section>

        {/* Articles */}
        <section className="py-20" style={{ background: "var(--color-light)" }}>
          <div className="max-w-6xl mx-auto px-6">
            {articles.length > 0 ? (
              <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {articles.map((a) => (
                  <li key={a.slug}>
                    <Link
                      href={`${INSIGHTS_PATH}/${a.slug}`}
                      className="group flex h-full flex-col rounded-3xl border bg-white p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl"
                      style={{ borderColor: "var(--color-border)" }}
                    >
                      <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--color-red)" }}>
                        {a.category}
                      </p>
                      <h2
                        className="mt-4 text-xl font-bold leading-snug transition-colors duration-200 group-hover:text-red-500"
                        style={{ fontFamily: "var(--font-heading)", color: "var(--color-dark)" }}
                      >
                        {a.title}
                      </h2>
                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed" style={{ color: "var(--color-gray)" }}>
                        {a.excerpt}
                      </p>
                      <div
                        className="mt-auto flex items-center justify-between pt-6 text-xs"
                        style={{ color: "var(--color-gray)" }}
                      >
                        <time dateTime={a.publishedAt}>{dateFmt.format(new Date(a.publishedAt))}</time>
                        <span>{readingMinutes(a.content)} min read</span>
                      </div>
                      <span
                        className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold"
                        style={{ color: "var(--color-red)", fontFamily: "var(--font-heading)" }}
                      >
                        Read article
                        <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-1" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="max-w-2xl rounded-3xl border bg-white p-8 sm:p-10" style={{ borderColor: "var(--color-border)" }}>
                <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: "var(--color-red)" }}>
                  Coming soon
                </p>
                <p className="mt-4 text-base leading-relaxed" style={{ color: "var(--color-gray)" }}>
                  My first articles are on the way. In the meantime, if you&apos;re
                  thinking about your next role, I&apos;d be glad to talk it through.
                </p>
                <Link
                  href="/contact"
                  className="mt-7 inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-semibold text-sm text-white transition-all duration-200 hover:scale-105"
                  style={{ background: "var(--color-red)", fontFamily: "var(--font-heading)", boxShadow: "0 4px 20px rgba(230,57,70,0.3)" }}
                >
                  Get In Touch
                  <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
