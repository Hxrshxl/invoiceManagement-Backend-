import { endpoints } from "../data";
import { Container, SectionHead } from "./ui";

export default function Endpoints() {
  return (
    <section id="endpoints" className="pt-5 pb-[84px]">
      <Container>
        <SectionHead eyebrow="Endpoints" title="Every route, at a glance">
          All are <span className="font-mono">POST</span> with a JSON body, under <span className="font-mono">/api</span>.
        </SectionHead>
        <div className="reveal overflow-x-auto rounded-[14px] border border-rule bg-card">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-paper-2 font-mono text-xs uppercase tracking-[0.08em] text-mute">
                <th className="px-[18px] py-[13px] text-left font-normal">Resource</th>
                <th className="px-[18px] py-[13px] text-left font-normal">Routes</th>
              </tr>
            </thead>
            <tbody>
              {endpoints.map(([resource, routes]) => (
                <tr key={resource} className="border-t border-rule align-top">
                  <td className="px-[18px] py-[13px] font-bold sm:whitespace-nowrap">{resource}</td>
                  <td className="px-[18px] py-[13px] font-mono text-[12.5px] text-ink-2">{routes.join(" · ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Container>
    </section>
  );
}
