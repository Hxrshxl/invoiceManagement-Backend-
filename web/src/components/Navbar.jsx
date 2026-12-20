import { nav, REPO } from "../data";
import { Button, Container } from "./ui";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-20 border-b border-rule bg-paper/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        <a href="#top" className="flex items-center gap-2.5 font-bold no-underline">
          <span className="grid h-[30px] w-[30px] place-items-center rounded-lg bg-ink font-display text-lg text-paper">₹</span>
          Invoice API
        </a>
        <ul className="hidden gap-7 text-[15px] text-ink-2 md:flex">
          {nav.map((item) => (
            <li key={item.href}>
              <a href={item.href} className="no-underline hover:text-ink">
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        <Button href={REPO}>GitHub</Button>
      </Container>
    </nav>
  );
}
