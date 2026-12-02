import { Badge } from "@/components/ui/badge";

const SKILLS = ["TypeScript", "React", "Next.js", "Go"] as const;

export function AboutSection() {
  return (
    <section className="mb-16">
      <h2 className="mb-4 font-medium text-muted-foreground text-sm uppercase tracking-wider">
        About
      </h2>
      <p className="text-foreground leading-relaxed">
        29卒の学生です。元々フロントエンドをメインにしていましたが、最近はバックエンドやインフラにも興味を持ち、幅広く学んでおり、個人開発やチーム開発に取り組んでいます。
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {SKILLS.map((skill) => (
          <Badge key={skill} variant="secondary">
            {skill}
          </Badge>
        ))}
      </div>
    </section>
  );
}
