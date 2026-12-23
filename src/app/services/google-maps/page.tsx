import { VisibilityGuide, visibilityMetadata } from "@/components/VisibilityGuide";

export const metadata = visibilityMetadata("google-maps");

export default function Page() {
  return <VisibilityGuide slug="google-maps" />;
}
