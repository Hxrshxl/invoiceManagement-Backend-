import { cooking, ready } from "../data";
import { Card, Container, SectionHead } from "./ui";

function Column({ dot, title, children }) {
  return (
    <Card className="reveal p-[26px]">
      <h3 className="mb-[18px] flex items-center gap-2.5 text-[21px]">
        <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
        {title}
      </h3>
      <ul className="grid gap-2.5">{children}</ul>
    </Card>
  );
}

const row = "flex justify-between gap-4 border-b border-dashed border-rule pb-2.5 text-[15px] last:border-b-0 last:pb-0";

export default function Status() {
  return (
    <section id="status" className="py-[84px]">
      <Container>
        <SectionHead eyebrow="Status" title="What's ready, and what's cooking" />
        <div className="grid gap-[18px] md:grid-cols-2">
          <Column dot="bg-ok" title="Ready">
            {ready.map(([label, note]) => (
              <li key={label} className={row}>
                {label}
                <small className="font-mono text-xs whitespace-nowrap text-mute">{note}</small>
              </li>
            ))}
          </Column>
          <Column dot="bg-amber" title="Cooking">
            {cooking.map((label) => (
              <li key={label} className={row}>
                {label}
                <span className="rounded-full bg-[#fbefd6] px-2 py-0.5 font-mono text-[11px] whitespace-nowrap text-[#8a5a00]">
                  cooking
                </span>
              </li>
            ))}
          </Column>
        </div>
      </Container>
    </section>
  );
}
