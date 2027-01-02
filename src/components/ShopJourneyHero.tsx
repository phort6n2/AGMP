import Link from "next/link";
import { IconCheck } from "./Icons";
import { ServiceScene } from "./ServiceScene";
import "./shop-guide.css";

export function ShopJourneyHero({
  kind, label, headline, accent, intro, href, action, example, outcomes, jumps,
}: {
  kind: "engine" | "portal";
  label: string;
  headline: string;
  accent: string;
  intro: string;
  href: string;
  action: string;
  example: string;
  outcomes: string[];
  jumps: [string, string][];
}) {
  return (
    <section className="shop-guide sg-hero sg-service-hero">
      <div className="service-cover">
        <div className="cover-copy">
          <div className="sg-label">{label}</div>
          <h1>{headline} <span>{accent}</span></h1>
          <p>{intro}</p>
          <div className="sg-actions">
            <Link className="sg-button" href={href}>{action} →</Link>
            <a href="#example">{example} ↓</a>
          </div>
        </div>
        <ServiceScene kind={kind} />
      </div>
      <div className="sg-wrap cover-index">
        <ul className="sg-outcomes" aria-label="Highlights">
          {outcomes.map((outcome) => (
            <li key={outcome}><IconCheck className="h-4 w-4 shrink-0" />{outcome}</li>
          ))}
        </ul>
        <nav aria-label="On this page">
          {jumps.map(([target, text]) => <a key={target} href={target}>{text}</a>)}
        </nav>
      </div>
    </section>
  );
}
