import { sampleInvoice as inv, stampStates } from "../data";
import { useCycle } from "../hooks/useCycle";

const tones = {
  stamp: "text-stamp border-stamp",
  ok: "text-ok border-ok",
};

function Stamp() {
  const state = stampStates[useCycle(stampStates.length, 2600)];
  return (
    <div
      // A new key restarts the stamp animation each time the state changes.
      key={state.label}
      aria-live="polite"
      className={`animate-stamp absolute bottom-[22px] left-[34px] rounded-md border-[3px] px-3.5 py-1 font-mono text-[22px] font-semibold tracking-[0.18em] opacity-90 mix-blend-multiply ${tones[state.tone]}`}
      style={{ transform: "rotate(-14deg)" }}
    >
      {state.label}
    </div>
  );
}

export default function InvoiceCard() {
  return (
    <div className="relative">
      {/* second sheet peeking out behind */}
      <div className="absolute inset-[14px_-6px_-12px_14px] -rotate-[2.2deg] rounded-md border border-rule bg-paper-2" />
      <div
        aria-label="Example invoice"
        className="relative rotate-[0.6deg] rounded-md border border-rule bg-card p-6 pb-20 text-[13px] shadow-[0_1px_0_var(--color-rule),0_24px_60px_-24px_rgba(19,32,59,0.35)] sm:p-[30px] lg:rotate-[1.2deg]"
      >
        <div className="mb-5 flex items-start justify-between">
          <h3 className="text-[28px] tracking-wide">INVOICE</h3>
          <div className="text-right font-mono text-xs text-ink-2">
            {inv.number}
            <br />
            {inv.date}
          </div>
        </div>

        <div className="mb-[18px] grid grid-cols-2 gap-4 text-ink-2">
          <div>
            <b className="mb-0.5 block text-xs uppercase tracking-[0.08em] text-ink">From</b>
            {inv.seller.name}
            <br />
            <span className="font-mono text-[11px]">GSTIN {inv.seller.gstin}</span>
          </div>
          <div>
            <b className="mb-0.5 block text-xs uppercase tracking-[0.08em] text-ink">Bill to</b>
            {inv.buyer.name}
            <br />
            SOW: {inv.buyer.sow} · {inv.buyer.po}
          </div>
        </div>

        <table className="w-full border-collapse font-mono text-xs">
          <thead>
            <tr className="border-b border-rule text-mute">
              <th className="py-1.5 text-left font-semibold">#</th>
              <th className="py-1.5 text-left font-semibold">Item</th>
              <th className="py-1.5 text-right font-semibold">Qty</th>
              <th className="py-1.5 text-right font-semibold">Amount</th>
            </tr>
          </thead>
          <tbody>
            {inv.lines.map((line) => (
              <tr key={line.no} className="border-b border-dashed border-rule">
                <td className="py-[7px]">{line.no}</td>
                <td className="py-[7px]">{line.item}</td>
                <td className="py-[7px] text-right">{line.qty}</td>
                <td className="py-[7px] text-right">{line.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 flex min-h-10 items-baseline justify-end gap-6 font-mono">
          <span>Total</span>
          <b className="text-[15px]">{inv.total}</b>
        </div>

        <Stamp />
      </div>
    </div>
  );
}
