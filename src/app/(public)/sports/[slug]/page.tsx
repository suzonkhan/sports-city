import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { sportPages } from "@/data/sports";
import { PadelLanding } from "@/features/sports/padel-landing";
import { SportLanding } from "@/features/sports/sport-landing";

export function generateStaticParams() {
  return sportPages.map((sport) => ({ slug: sport.slug }));
}

async function findSport(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  return sportPages.find((sport) => sport.slug === slug);
}

export async function generateMetadata({
  params,
}: PageProps<"/sports/[slug]">): Promise<Metadata> {
  const sport = await findSport(params);
  return sport ? { title: sport.name, description: sport.summary } : {};
}

export default async function Page({ params }: PageProps<"/sports/[slug]">) {
  const sport = await findSport(params);
  if (!sport) notFound();
  if (sport.slug === "padel") return <PadelLanding sport={sport} />;
  return <SportLanding sport={sport} />;
}
