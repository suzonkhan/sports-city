import type { Metadata } from "next";

import { PageHero } from "@/components/shared/page-hero";
import { blogPosts } from "@/data/blog";
import { PostCard } from "@/features/blog/post-card";

export const metadata: Metadata = {
  title: "Blog",
  description: "Tips, guides and news from ABG Sports City.",
};

export default function BlogPage() {
  const posts = [...blogPosts].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHero
        eyebrow="Blog"
        title="Tips and news"
        summary="Guides for new players and notes from the courts."
        compact
      />
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-8">
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <li key={post.slug} className="reveal-up">
              <PostCard post={post} as="h2" />
            </li>
          ))}
        </ul>
        <p className="mt-8 text-xs text-muted-foreground">
          Sample posts for the prototype.
        </p>
      </section>
    </>
  );
}
