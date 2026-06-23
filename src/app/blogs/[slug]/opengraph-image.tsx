import { ImageResponse } from "next/og";
import { getPostBySlug } from "@/features/blog/get-articles";
import { formatDate } from "@/features/shared/date-utils";
import { loadFontsForOG } from "@/lib/og-font";

export const runtime = "nodejs";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

interface Props {
  params: Promise<{ slug: string }>;
}

function truncate(text: string, max: number): string {
  return text.length <= max ? text : `${text.slice(0, max)}…`;
}

export default async function Image({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  const fonts = await loadFontsForOG();

  const title = post ? truncate(post.title, 60) : "Not Found";
  const excerpt = post?.excerpt ? truncate(post.excerpt, 110) : "";
  const date = post ? formatDate(post.date) : "";
  const tags = post?.tags?.slice(0, 4) ?? [];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#ffffff",
          display: "flex",
          flexDirection: "column",
          padding: "60px",
          fontFamily: '"Noto Sans JP", sans-serif',
        }}
      >
        {/* Label */}
        <div
          style={{
            fontSize: "18px",
            fontWeight: 400,
            color: "#737373",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            marginBottom: "28px",
          }}
        >
          Blog Post
        </div>

        {/* Content */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            gap: "20px",
          }}
        >
          <div
            style={{
              fontSize: "58px",
              fontWeight: 700,
              color: "#1a1a1a",
              lineHeight: 1.2,
              letterSpacing: "-0.5px",
            }}
          >
            {title}
          </div>

          {excerpt && (
            <div
              style={{
                fontSize: "22px",
                fontWeight: 400,
                color: "#737373",
                lineHeight: 1.6,
              }}
            >
              {excerpt}
            </div>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #e8e8e8",
            paddingTop: "24px",
          }}
        >
          <div
            style={{
              fontSize: "26px",
              fontWeight: 700,
              color: "#1a1a1a",
              letterSpacing: "-0.3px",
            }}
          >
            suzuki3jp
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
            }}
          >
            {tags.map((tag) => (
              <div
                key={tag}
                style={{
                  backgroundColor: "#f5f5f5",
                  color: "#525252",
                  padding: "4px 14px",
                  borderRadius: "6px",
                  fontSize: "18px",
                  fontWeight: 400,
                }}
              >
                {tag}
              </div>
            ))}
            {date && (
              <div
                style={{
                  fontSize: "20px",
                  fontWeight: 400,
                  color: "#737373",
                  marginLeft: tags.length > 0 ? "8px" : "0",
                }}
              >
                {date}
              </div>
            )}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
