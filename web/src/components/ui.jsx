export function Container({ className = "", children, ...props }) {
  return (
    <div className={`relative z-10 mx-auto max-w-[1120px] px-5 sm:px-7 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function Eyebrow({ children }) {
  return <p className="mb-3.5 font-mono text-xs uppercase tracking-[0.14em] text-stamp">{children}</p>;
}

export function SectionHead({ eyebrow, title, children }) {
  return (
    <div className="reveal mb-11">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="text-[clamp(30px,4vw,46px)] leading-[1.08]">{title}</h2>
      {children && <p className="mt-3.5 max-w-[640px] text-lg text-ink-2">{children}</p>}
    </div>
  );
}

const buttonStyles = {
  ink: "bg-ink text-paper border-ink",
  ghost: "bg-transparent text-ink border-ink hover:bg-card",
  light: "bg-paper text-ink border-paper",
  outline: "bg-transparent text-paper border-[#55607a] hover:bg-[#1d2c4c]",
};

export function Button({ href, variant = "ink", children }) {
  return (
    <a
      href={href}
      className={`inline-flex items-center gap-2 rounded-full border-[1.5px] px-[18px] py-[11px] text-[15px] font-semibold no-underline transition hover:-translate-y-px ${buttonStyles[variant]}`}
    >
      {children}
    </a>
  );
}

export function Card({ className = "", children }) {
  return <div className={`rounded-[14px] border border-rule bg-card ${className}`}>{children}</div>;
}

export function Terminal({ children, className = "" }) {
  return (
    <div className={`overflow-hidden rounded-[14px] bg-ink text-[#e7ecf6] shadow-[0_24px_60px_-28px_rgba(19,32,59,0.6)] ${className}`}>
      {children}
    </div>
  );
}
