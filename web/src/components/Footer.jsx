import { PORTFOLIO, REPO } from "../data";
import { Container } from "./ui";

export default function Footer() {
  return (
    <footer className="pt-10 pb-14 text-sm text-mute">
      <Container className="flex flex-wrap justify-between gap-5">
        <span>
          Invoice API · built by <a href={PORTFOLIO}>Harshal Bhagat</a>
        </span>
        <a href={REPO} className="font-mono">
          Source on GitHub
        </a>
      </Container>
    </footer>
  );
}
