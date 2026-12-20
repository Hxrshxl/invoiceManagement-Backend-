import { useRef, useState } from "react";
import { apiPoints } from "../data";
import { Container, Eyebrow, Terminal } from "./ui";

const K = ({ children }) => <span className="text-[#ffb4a8]">{children}</span>; // command
const S = ({ children }) => <span className="text-[#b6e3a1]">{children}</span>; // string
const N = ({ children }) => <span className="text-[#f6cf7a]">{children}</span>; // number / bool
const C = ({ children }) => <span className="text-[#6f7d9c]">{children}</span>; // comment

const panels = {
  request: (
    <>
      <K>curl</K> -X POST $API/api/invoices/generateInvoicesForToday \{"\n"}
      {"  "}-H <S>"x-api-key: $API_KEY"</S> \{"\n"}
      {"  "}-H <S>"content-type: application/json"</S> \{"\n"}
      {"  "}-d <S>'{'{"date": "2026-06-01"}'}'</S>
    </>
  ),
  response: (
    <>
      {"{\n  "}
      <S>"success"</S>: <N>true</N>,{"\n  "}
      <S>"message"</S>: <S>"1 invoice(s) generated, 1 not invoiced because line items don't add up to the plan amount"</S>,{"\n  "}
      <S>"data"</S>: [{"{\n    "}
      <S>"invoiceUId"</S>: <S>"51360468-2f4b-…"</S>,{"\n    "}
      <S>"status"</S>: <S>"Drafted"</S>,{"\n    "}
      <S>"invoiceAmount"</S>: <N>600.1</N>
      {"\n  }],\n  "}
      <S>"mismatched"</S>: [{"{\n    "}
      <S>"sowPaymentPlanUId"</S>: <S>"07939e32-…"</S>,{"\n    "}
      <S>"planAmount"</S>: <N>400.2</N>,{"\n    "}
      <S>"lineItemsTotal"</S>: <N>200</N>
      {"\n  }]\n}"}
    </>
  ),
  pdf: (
    <>
      <C># Download any invoice as a PDF</C>
      {"\n"}
      <K>curl</K> -X POST $API/api/invoices/getInvoiceById \{"\n"}
      {"  "}-H <S>"x-api-key: $API_KEY"</S> \{"\n"}
      {"  "}-H <S>"content-type: application/json"</S> \{"\n"}
      {"  "}-d <S>'{'{"invoiceUId": "51360468-…", "export": true}'}'</S> \{"\n"}
      {"  "}-o INV-51360468.pdf
    </>
  ),
};

export default function ApiDemo() {
  const [tab, setTab] = useState("request");
  const [copied, setCopied] = useState(false);
  const pre = useRef(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(pre.current.innerText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };

  return (
    <section id="api" className="py-[84px]">
      <Container className="grid items-start gap-10 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="reveal">
          <Eyebrow>The API</Eyebrow>
          <h2 className="text-[clamp(30px,4vw,46px)] leading-[1.08]">One call drafts the day's invoices</h2>
          <p className="mt-3.5 max-w-[640px] text-lg text-ink-2">
            Run it from a daily scheduler. It tells you what it created, what it skipped and what needs fixing.
          </p>
          <ul className="mt-[26px] grid gap-3.5">
            {apiPoints.map((point) => (
              <li key={point} className="flex gap-3 text-ink-2">
                <span className="font-bold text-ok">✓</span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <Terminal className="reveal">
          <div className="flex items-center justify-between bg-night px-3.5 py-2.5">
            <div role="tablist" className="flex gap-1">
              {Object.keys(panels).map((name) => (
                <button
                  key={name}
                  role="tab"
                  aria-selected={tab === name}
                  onClick={() => setTab(name)}
                  className={`cursor-pointer rounded-md px-2.5 py-1.5 font-mono text-xs ${
                    tab === name ? "bg-night-2 text-white" : "text-[#9aa6c0] hover:text-white"
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
            <button
              onClick={copy}
              className="cursor-pointer rounded-md border border-[#2b3b5e] px-2.5 py-1 font-mono text-xs text-[#9aa6c0] hover:text-white"
            >
              {copied ? "copied" : "copy"}
            </button>
          </div>
          <pre ref={pre} className="overflow-x-auto px-[22px] py-5 font-mono text-[13px] leading-[1.65] whitespace-pre-wrap">
            {panels[tab]}
          </pre>
        </Terminal>
      </Container>
    </section>
  );
}
