import { rules } from "../data";
import { Card, Container, SectionHead } from "./ui";

// Wraps code-like words (NUMERIC, 0.1 + 0.2 ...) in <code>.
const CODE = /(NUMERIC|0\.1 \+ 0\.2|0\.30000000000000004|0\.30)/;

function RichText({ text }) {
  return text.split(CODE).map((part, i) =>
    CODE.test(part) ? (
      <code key={i} className="rounded bg-paper-2 px-1 font-mono text-[13px]">
        {part}
      </code>
    ) : (
      part
    )
  );
}

export default function Rules() {
  return (
    <section id="rules" className="py-[84px]">
      <Container>
        <SectionHead eyebrow="Business rules" title="The checks your spreadsheet forgets">
          Each rule is enforced by the API and, where it matters, by the database itself.
        </SectionHead>
        <div className="grid gap-[18px] md:grid-cols-3">
          {rules.map((rule) => (
            <Card key={rule.tag} className="reveal p-6">
              <span className="mb-3.5 inline-block rounded bg-paper-2 px-2 py-[3px] font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2">
                {rule.tag}
              </span>
              <h3 className="mb-2 text-[21px] leading-tight">{rule.title}</h3>
              <p className="text-[15px] text-ink-2">
                <RichText text={rule.body} />
              </p>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
