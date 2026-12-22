import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Briefcase } from "lucide-react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import {
  INSIGHTS_PATH,
  SITE_URL,
  articleUrl,
  getArticle,
  listArticles,
  readingMinutes,
} from "@/lib/insights";

/* One page per published article. The webhook revalidates this path when the
 * article is published, updated or deleted, so the timer below is only a
 * fallback. dynamicParams stays on so a new article is reachable straight
 * away without a redeploy. */
export const revalidate = 86400;
export const dynamicParams = true;

export async function generateStaticParams() {
  const articles = await listArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "Article not found — Patrick Novick" };

  return {
    title: `${article.title} — Patrick Novick`,
    description: article.excerpt,
    authors: [{ name: "Patrick Novick", url: SITE_URL }],
    alternates: { canonical: articleUrl(article.slug) },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      url: articleUrl(article.slug),
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: ["Patrick Novick"],
    },
  };
}

const dateFmt = new Intl.DateTimeFormat("en-US", {
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export default async function InsightArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const url = articleUrl(article.slug);
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: article.title,
      description: article.excerpt,
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      mainEntityOfPage: url,
      url,
      articleSection: article.category,
      author: { "@type": "Person", name: "Patrick Novick", url: SITE_URL },
      publisher: { "@type": "Person", name: "Patrick Novick", url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Insights", item: `${SITE_URL}${INSIGHTS_PATH}` },
        { "@type": "ListItem", position: 3, name: article.title, item: url },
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
        {/* Header */}
        <section className="pt-16 pb-12 lg:pt-24">
          <div className="max-w-3xl mx-auto px-6">
            <nav aria-label="Breadcrumb" className="text-xs font-semibold uppercase tracking-widest flex items-center gap-2">
              <span className="inline-block w-6 h-0.5" style={{ background: "var(--color-red)" }} />
              <Link href={INSIGHTS_PATH} className="transition-colors hover:text-red-500" style={{ color: "var(--color-red)" }}>
                Insights
              </Link>
              <span style={{ color: "var(--color-border)" }}>/</span>
              <span style={{ color: "var(--color-gray)" }}>{article.category}</span>
            </nav>

            <h1
              className="mt-5 text-4xl md:text-5xl font-black leading-tight"
              style={{ fontFamily: "var(--font-heading)", color: "var(--color-dark)" }}
            >
              {article.title}
            </h1>

            <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm" style={{ color: "var(--color-gray)" }}>
              <span className="font-semibold" style={{ color: "var(--color-dark)", fontFamily: "var(--font-heading)" }}>
                By Patrick Novick
              </span>
              <span aria-hidden>·</span>
              <time dateTime={article.publishedAt}>{dateFmt.format(new Date(article.publishedAt))}</time>
              <span aria-hidden>·</span>
              <span>{readingMinutes(article.content)} min read</span>
            </div>
          </div>
        </section>

        {/* Body */}
        <section className="pb-20">
          <div className="max-w-3xl mx-auto px-6">
            <div className="h-px w-full mb-12" style={{ background: "var(--color-border)" }} />

            {/* Sanitised on the way in by the webhook (lib/insights): <p> and <h2> only. */}
            <div className="article-copy" dangerouslySetInnerHTML={{ __html: article.content }} />
          </div>
        </section>

        {/* CTA */}
        <section className="py-20" style={{ background: "var(--color-light)" }}>
          <div className="max-w-3xl mx-auto px-6">
            <div className="rounded-3xl p-8 sm:p-10" style={{ background: "var(--color-dark)" }}>
              <p className="text-sm font-semibold uppercase tracking-widest mb-3 flex items-center gap-2" style={{ color: "var(--color-red)" }}>
                <span className="inline-block w-6 h-0.5" style={{ background: "var(--color-red)" }} />
                Let&apos;s Talk
              </p>
              <h2 className="text-2xl md:text-3xl font-black leading-tight text-white" style={{ fontFamily: "var(--font-heading)" }}>
                Thinking about your next move?
              </h2>
              <p className="mt-4 text-base leading-relaxed" style={{ color: "rgba(255,255,255,0.6)" }}>
                I work with engineers and technical professionals every day. Reach
                out and I&apos;ll give you an honest read on where you stand.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-semibold text-sm text-white transition-all duration-200 hover:scale-105"
                  style={{ background: "var(--color-red)", fontFamily: "var(--font-heading)", boxShadow: "0 4px 20px rgba(230,57,70,0.3)" }}
                >
                  Get In Touch
                  <ArrowRight size={15} />
                </Link>
                <a
                  href="https://careers.topechelon.com/portals/3a7f6fd3-7cf7-447c-a20f-2354eb2031df"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-semibold text-sm border text-white transition-all duration-200 hover:border-red-500 hover:text-red-400"
                  style={{ borderColor: "rgba(255,255,255,0.2)", fontFamily: "var(--font-heading)" }}
                >
                  <Briefcase size={14} />
                  View Open Jobs
                </a>
              </div>
            </div>

            <Link
              href={INSIGHTS_PATH}
              className="mt-10 inline-flex items-center gap-2 text-sm font-semibold transition-colors hover:text-red-500"
              style={{ color: "var(--color-dark)", fontFamily: "var(--font-heading)" }}
            >
              <ArrowLeft size={15} />
              All insights
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
