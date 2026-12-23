import { Container, Eyebrow } from "./ui";
import type { ReactNode } from "react";

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  children,
  editorial = false,
}: {
  editorial?: boolean;
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className={`relative overflow-hidden pt-28 pb-12 sm:pt-32 sm:pb-14 ${editorial ? "shop-intro" : ""}`}>
      <Container className="relative">
        <div className="mx-auto max-w-3xl text-center">
          {eyebrow && (
            <Eyebrow>{eyebrow}</Eyebrow>
          )}
          <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-shop sm:text-6xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-copy">
              {subtitle}
            </p>
          )}
          {children && <div className="mt-8">{children}</div>}
        </div>
      </Container>
    </section>
  );
}
