"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import Link from "next/link";
import { rankAuditHref } from "@/lib/lead-attribution";
import { Button } from "./ui";

type Props = { children: ReactNode; size?: "md" | "lg"; className?: string };

function Destination({ href, size, children, className }: Props & { href: string }) {
  return size ? (
    <Button href={href} size={size} withArrow className={className}>{children}</Button>
  ) : (
    <Link href={href} className={className}>{children}</Link>
  );
}

function DirectoryLink(props: Props) {
  const query = useSearchParams();
  return <Destination {...props} href={rankAuditHref(query)} />;
}

export function AuditLink(props: Props) {
  const pathname = usePathname();
  if (pathname === "/rank" || pathname === "/rank/") {
    return <Suspense fallback={null}><DirectoryLink {...props} /></Suspense>;
  }
  if (pathname.startsWith("/services/")) {
    if (props.size && pathname.replace(/\/$/, "") === "/services/ai-search") {
      return <Destination {...props} href="#ai-audit">Free AI audit</Destination>;
    }
    return <Destination {...props} href="/audit">Free Maps audit</Destination>;
  }
  return <Destination {...props} href="/audit" />;
}
