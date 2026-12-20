import { flow } from "../data";
import { Card, Container, SectionHead } from "./ui";

export default function Flow() {
  return (
    <section id="flow" className="py-[84px]">
      <Container>
        <SectionHead eyebrow="How billing flows" title="From signed SOW to paid invoice">
          Every invoice traces back to a contract and a payment plan, so nobody bills from memory.
        </SectionHead>
        <ol className="reveal grid grid-cols-2 gap-3.5 lg:grid-cols-6">
          {flow.map((step, i) => (
            <li key={step.title} className="relative">
              <Card className="h-full px-4 py-[18px]">
                <span className="mb-2 block font-mono text-xs text-stamp">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mb-1.5 text-lg">{step.title}</h3>
                <p className="text-sm text-ink-2">{step.body}</p>
              </Card>
              {i < flow.length - 1 && (
                <span aria-hidden className="absolute top-1/2 -right-[13px] z-10 hidden -translate-y-1/2 text-mute lg:block">
                  →
                </span>
              )}
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
