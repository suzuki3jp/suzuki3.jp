import { ImageResponse } from "next/og";
import { getProjectBySlug } from "@/features/projects/get-projects";
import { formatPeriod } from "@/features/shared/date-utils";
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
  const project = getProjectBySlug(slug);
  const fonts = await loadFontsForOG();

  const title = project ? truncate(project.title, 60) : "Not Found";
  const description = project?.description
    ? truncate(project.description, 110)
    : "";
  const period = project ? formatPeriod(project.start, project.end) : "";
  const tags = project?.tags?.slice(0, 4) ?? [];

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
          Project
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

          {description && (
            <div
              style={{
                fontSize: "22px",
                fontWeight: 400,
                color: "#737373",
                lineHeight: 1.6,
              }}
            >
              {description}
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
            {period && (
              <div
                style={{
                  fontSize: "20px",
                  fontWeight: 400,
                  color: "#737373",
                  marginLeft: tags.length > 0 ? "8px" : "0",
                }}
              >
                {period}
              </div>
            )}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
