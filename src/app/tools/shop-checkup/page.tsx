import { ShopExample } from "@/components/ShopScenes";
import { brandImage } from "@/lib/brand";
import { GuideHero } from "@/components/ShopGuide";
import { checkup } from "@/lib/shop-paths";
import { site } from "@/lib/site";
import { breadcrumbs, jsonLdScript, orgRef } from "@/lib/schema";
import Checkup from "./Checkup";
import "./checkup.css";

const title = "Auto Glass Marketing Self-Check";
const description =
  "Check seven places a driver could drop out between searching for auto glass and booking a job. Get a practical list of fixes for your shop.";
export const metadata = {
  title,
  description,
  alternates: { canonical: checkup },
  openGraph: { images: [brandImage], title, description, url: site.url + checkup },
};

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript({
          "@context": "https://schema.org",
          "@graph": [
            breadcrumbs([
              { name: "Resources", path: "/blog" },
              { name: title, path: checkup },
            ]),
            {
              "@type": "WebPage",
              name: title,
              description,
              url: site.url + checkup,
              publisher: orgRef,
            },
          ],
        })}
      />
      <GuideHero example={<ShopExample kind="check" />}
        label="Free shop tool"
        title="Where are you losing glass jobs?"
        copy={description}
        scene="job"
        query="Can you come to my driveway?"
        primary="#questions"
        cta="Start the self-check"
        secondary="All resources"
        href="/blog"
      />
      <Checkup />
    </>
  );
}
