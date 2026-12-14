import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { BookButton } from "@/components/shared/actions";
import { PageHero } from "@/components/shared/page-hero";
import { blogPosts, findPost } from "@/data/blog";
import { PostCard } from "@/features/blog/post-card";
import { formatDate } from "@/lib/format";

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = findPost(slug);
  return post ? { title: post.title, description: post.summary } : {};
}

export default async function Page({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const post = findPost(slug);
  if (!post) notFound();
  const more = blogPosts
    .filter((other) => other.slug !== post.slug)
    .slice(0, 2);

  return (
    <>
      <PageHero
        eyebrow={`${post.category} · ${formatDate(post.date, { day: "numeric", month: "long", year: "numeric" })}`}
        title={post.title}
        summary={post.summary}
        image={post.image}
        imageAlt={post.imageAlt}
      />
      <article className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-8">
        <div className="space-y-5 text-lg leading-relaxed">
          {post.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <BookButton sport={post.sport ?? "padel"} />
          <Link
            href="/blog"
            className="rounded-sm font-semibold underline underline-offset-4"
          >
            All posts
          </Link>
        </div>
        <p className="mt-8 text-xs text-muted-foreground">
          Sample article for the prototype.
        </p>
      </article>
      {more.length > 0 && (
        <section
          aria-labelledby="more-posts"
          className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-8"
        >
          <h2
            id="more-posts"
            className="mb-6 text-2xl font-extrabold uppercase"
          >
            More to read
          </h2>
          <ul className="grid gap-6 md:grid-cols-2">
            {more.map((other) => (
              <li key={other.slug}>
                <PostCard post={other} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
