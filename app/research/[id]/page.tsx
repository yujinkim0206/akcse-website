export const dynamic = "force-dynamic";
export const runtime = "edge";

import HeaderBlock from "./ArticleBlocks/HeaderBlock";
import TextBlock from "./ArticleBlocks/TextBlock";
import TextBoldBlock from "./ArticleBlocks/TextBoldBlock";
import ImageBlock from "./ArticleBlocks/ImageBlock";
import VideoBlock from "./ArticleBlocks/VideoBlock";
import LinkBlock from "./ArticleBlocks/LinkBlock";
import config from "@/app/config";
import { createClient } from "@supabase/supabase-js";
import type { Metadata } from "next";
import { cache } from "react";
import SubHeaderBlock from "./ArticleBlocks/SubHeaderBlock";
import TableBlock from "./ArticleBlocks/TableBlock";
import OrderedListBlock from "./ArticleBlocks/OrderedListBlock";
import UnorderedListBlock from "./ArticleBlocks/UnorderedListBlock";
import ViewCounter from "./ViewCounter";

const supabaseUrl = config.supabaseUrl;
const supabaseKey = config.supabaseKey;
const options = {
  db: {
    schema: "public",
  },
};
const supabase = createClient(supabaseUrl, supabaseKey, options);

// Deduped between generateMetadata and the page within one request.
const getArticle = cache(async (id: string) =>
  supabase
    .from("research")
    .select()
    .eq("published", true)
    .eq("id", id)
    .single(),
);

const stripHtml = (html: string | null | undefined) =>
  (html ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

// Cut at a word boundary so previews don't end mid-word.
const truncate = (text: string, max: number) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const { data } = await getArticle(id);
  // Only missing/unpublished articles are kept out of search results.
  if (!data)
    return { title: "Research", robots: { index: false, follow: false } };

  // Same source as FeaturedResearch: body "text" blocks only (no headers).
  const bodyText = stripHtml(
    data.article_data
      ?.filter((block: { type: string }) => block.type === "text")
      .map((block: { text: string }) => block.text)
      .join(" "),
  );
  const description = truncate(bodyText, 160) || undefined;
  const images = data.preview_img_src
    ? [{ url: data.preview_img_src, alt: data.title }]
    : undefined;

  return {
    title: { absolute: data.title },
    description,
    alternates: { canonical: `/research/${id}` },
    openGraph: {
      type: "article",
      title: data.title,
      description,
      url: `/research/${id}`,
      siteName: "AKCSE UofT",
      publishedTime: data.published_date ?? undefined,
      images,
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title: data.title,
      description,
      images: images?.map((i) => i.url),
    },
  };
}

export default async function ProjectDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { data, error } = await getArticle(id);

  if (error || !data) {
    return (
      <main className="bg-background">
        <div className="flex min-h-screen w-full items-center justify-center">
          <p className="text-red-500">Error loading project data.</p>
        </div>
      </main>
    );
  }
  return (
    <main className="bg-background overflow-x-hidden mb-[64px] md:mb-[96px]">
      <img
        src={data.preview_img_src}
        className="mx-auto mt-[var(--header-m)] w-full max-w-4xl bg-white object-cover sm:mt-[var(--header)] lg:aspect-auto lg:h-120"
      />
      <div className="wrap mx-auto flex max-w-4xl flex-row">
        <div className="min-h-screen w-full bg-white pb-[5%]">
      
          <h1 className="mx-auto mt-8 text-center text-3xl tracking-tight sm:mt-12 sm:text-5xl md:max-w-[75%]">
            {data.title}
          </h1>
          <p className="mx-auto mt-2 text-center text-[var(--subtitle)] sm:mt-4 md:max-w-[75%]" dangerouslySetInnerHTML={{ __html: data.subtitle }} />
          <p className="mx-auto mt-1 text-center text-[var(--subtitle)] sm:mt-1 md:max-w-[75%]">
            {data.published_date.split("T")[0]}
          </p>
          <p className="mx-auto mt-1 text-center text-[var(--subtitle)] sm:mt-1 md:max-w-[75%]">
            {<ViewCounter id={data.id} initialCount={data.view_count ?? 0} />}
          </p>
          <div className="mx-auto mt-1 sm:mt-3 md:max-w-[75%]">
            {data.article_data?.map(
              (
                article: {
                  type: string;
                  content: any;
                  header: string;
                  text: string;
                  image_src: string;
                  image_description: string; 
                  video_src: string;
                  link: string;
                  link_title: string;
                  table: any;
                  table_description: string;
                  items: any;
                },
                index: number,
              ) => {
                switch (article.type) {
                  case "header":
                    return <HeaderBlock key={index} header={article.header} />;
                  case "text":
                    return <TextBlock key={index} text={article.text} />;
                  case "text-bold":
                    return <TextBoldBlock key={index} text={article.text} />;
                  case "image":
                    return (
                      <ImageBlock
                        key={index}
                        image_src={article.image_src}
                        image_description={article.image_description}
                      />
                    );
                  case "video":
                    return (
                      <VideoBlock key={index} video_src={article.video_src} />
                    );
                  case "link":
                    return (
                      <LinkBlock
                        key={index}
                        link={article.link}
                        link_title={article.link_title}
                      />
                    );
                    case "sub-header":
                      return (
                        <SubHeaderBlock
                          key={index}
                          header={article.header}
                        />
                      );
                    case "table":
                      return (
                        <TableBlock
                          key={index}
                          table={article.table}
                          table_description={article.table_description}
                        />
                      );
                    case "ordered-list":
                      return (
                        <OrderedListBlock
                        key={index}
                        items={article.items}
                        />
                      );
                    case "unordered-list":
                      return(
                        <UnorderedListBlock
                        key={index}
                        items={article.items}
                        />
                      );
                  default:
                    return null;
                }
              },
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
