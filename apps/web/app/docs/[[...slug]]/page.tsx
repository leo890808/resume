import type { PageData } from "fumadocs-core/source";
import type { TOCItemType } from "fumadocs-core/toc";
import { DocsPage, DocsBody } from "fumadocs-ui/page";
import { notFound } from "next/navigation";
import { getPage, getPages } from "../../../source";

interface DocPageData extends PageData {
  body?: React.ComponentType;
  toc?: TOCItemType[];
  full?: boolean;
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const page = getPage(slug);

  if (!page) {
    notFound();
  }

  const data = page.data as DocPageData;
  const MDX = data.body;

  return (
    <DocsPage toc={data.toc} full={data.full ?? false}>
      <DocsBody>
        <h1>{data.title}</h1>
        {MDX ? <MDX /> : null}
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return getPages().map((page) => ({
    slug: page.slugs,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const page = getPage(slug);

  if (!page) return {};

  const data = page.data as DocPageData;

  return {
    title: data.title,
    description: data.description,
  };
}
