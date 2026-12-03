import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Badge } from "@/components/ui/badge";
import { getPostBySlug, getPostSlugs } from "@/features/blog/get-articles";
import { ArticleLayout } from "@/features/shared/article-layout";
import { formatDate } from "@/features/shared/date-utils";
import {
  createMdxComponentsWithHeadingIds,
  getTableOfContents,
} from "@/features/shared/table-of-contents";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = getPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const tableOfContents = getTableOfContents(post.content);
  const components = createMdxComponentsWithHeadingIds();

  return (
    <main className="min-h-screen bg-background">
      <ArticleLayout
        items={tableOfContents}
        header={
          <>
            <Link
              href="/"
              className="mb-8 inline-flex items-center gap-2 text-muted-foreground text-sm transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-4" />
              Back to Home
            </Link>

            <header className="mb-12">
              <h1 className="mb-4 text-balance font-medium text-4xl tracking-tight">
                {post.title}
              </h1>
              <div className="flex items-center gap-3 text-muted-foreground text-sm">
                <time>{formatDate(post.date)}</time>
                {post.tags && post.tags.length > 0 && (
                  <>
                    <span>•</span>
                    <div className="flex gap-2">
                      {post.tags.map((tag) => (
                        <Badge key={tag} variant="secondary">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </header>
          </>
        }
      >
        <MDXRemote source={post.content} components={components} />
      </ArticleLayout>
    </main>
  );
}
