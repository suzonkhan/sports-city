import Image from "next/image";
import Link from "next/link";

import type { BlogPost } from "@/data/blog";
import { formatDate } from "@/lib/format";

/** A post as a card; the whole card is one link to the article. */
export function PostCard({
  post,
  as: Heading = "h3",
}: {
  post: BlogPost;
  as?: "h2" | "h3";
}) {
  return (
    <article className="group relative h-full overflow-hidden rounded-lg border bg-card text-card-foreground">
      <div className="relative aspect-video overflow-hidden">
        <Image
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="(min-width: 768px) 33vw, 100vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </div>
      <div className="p-5">
        <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
          {post.category} ·{" "}
          <time dateTime={post.date}>
            {formatDate(post.date, {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </time>
        </p>
        <Heading className="mt-2 font-heading text-lg font-bold">
          <Link
            href={`/blog/${post.slug}`}
            className="rounded-sm after:absolute after:inset-0 focus-visible:outline-2"
          >
            {post.title}
          </Link>
        </Heading>
        <p className="mt-2 text-muted-foreground">{post.summary}</p>
      </div>
    </article>
  );
}
