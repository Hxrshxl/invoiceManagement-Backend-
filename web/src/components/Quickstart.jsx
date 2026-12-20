import { quickstart } from "../data";
import { Container, SectionHead, Terminal } from "./ui";

// Lines starting with # are shown as comments.
function Code({ text }) {
  return text.split("\n").map((line, i) => (
    <span key={i} className={line.startsWith("#") ? "text-[#6f7d9c]" : undefined}>
      {line}
      {"\n"}
    </span>
  ));
}

export default function Quickstart() {
  return (
    <section id="quickstart" className="py-[84px]">
      <Container>
        <SectionHead eyebrow="Quickstart" title="Running in a minute" />
        <div className="grid gap-[18px] md:grid-cols-3">
          {quickstart.map((step) => (
            <div key={step.title} className="reveal flex flex-col">
              <h3 className="mb-3 text-lg">{step.title}</h3>
              <Terminal className="flex-1">
                <pre className="p-[18px] font-mono text-[12.5px] leading-[1.65] break-all whitespace-pre-wrap">
                  <Code text={step.code} />
                </pre>
              </Terminal>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
