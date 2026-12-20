import { Button, Container, Eyebrow } from "./ui";
import InvoiceCard from "./InvoiceCard";

export default function Hero() {
  return (
    <Container className="grid items-center gap-14 pt-14 pb-[72px] lg:grid-cols-[1.05fr_0.95fr] lg:pt-[84px]">
      <div>
        <Eyebrow>Open-source billing backend</Eyebrow>
        <h1 className="text-[clamp(42px,6vw,72px)] leading-[1.05]">
          Bill your clients straight from <em className="text-stamp">the contract.</em>
        </h1>
        <p className="mt-[22px] mb-[30px] max-w-[640px] text-lg text-ink-2">
          Record a signed SOW once, split it into dated payment plans, and the API drafts each invoice on its day.
          Approve it, send the PDF, mark it paid. The totals always add up.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button href="#quickstart">Run it locally</Button>
          <Button href="#api" variant="ghost">
            See the API
          </Button>
        </div>
        <div className="mt-[30px] flex flex-wrap gap-x-[22px] gap-y-2 text-sm text-mute">
          <span>
            <b className="text-ink">22</b> tests, CI on every push
          </span>
          <span>
            <b className="text-ink">Express</b> · TypeScript · PostgreSQL
          </span>
          <span>
            <b className="text-ink">Docker</b> ready
          </span>
        </div>
      </div>
      <InvoiceCard />
    </Container>
  );
}
