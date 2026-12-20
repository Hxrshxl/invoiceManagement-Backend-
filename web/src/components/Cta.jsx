import { REPO } from "../data";
import { Button, Container } from "./ui";

export default function Cta() {
  return (
    <section className="pt-5 pb-[84px]">
      <Container>
        <div className="reveal flex flex-wrap items-center justify-between gap-7 rounded-[22px] bg-ink px-[26px] py-9 text-paper sm:p-14">
          <h2 className="max-w-[560px] text-[clamp(30px,4vw,46px)] leading-[1.08] text-paper">
            Stop chasing totals across spreadsheets.
          </h2>
          <div className="flex flex-wrap gap-3">
            <Button href={REPO} variant="light">
              Star on GitHub
            </Button>
            <Button href={`${REPO}#readme`} variant="outline">
              Read the docs
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
