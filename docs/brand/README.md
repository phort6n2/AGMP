# Auto Glass Marketing Pros
## Permanent brand guide · Edition 1 · December 2026

The audience is an independent auto glass shop owner. The central promise is **Auto glass marketing for the jobs you want.** Start with a job, a constraint the shop recognizes and one practical next step. This guide applies to AGMP websites, landing pages, organic and paid social, video, sales decks, proposals, reports, email, print and partner materials. Keep other brands distinct.

![Approved AGMP composition with an orange glove guiding a windshield into place](../../public/agmp-share.png)

### Visual identity

| Role | Value | Application |
| --- | --- | --- |
| Navy | #0B182C | Header, photo backing, end cards, text on orange |
| Shop ink | #101F36 | Main text and headings on paper |
| Safety orange | #FF783B | One primary action, angled marks, key lines |
| Orange highlight | #FF884D | One important headline phrase on navy |
| Rust | #A44012 | Links and emphasis on paper |
| Paper | #FCFAF5 | Reading surfaces and open space |
| Copy | #415065 | Supporting text on paper |
| Rule | #CFD6DE | Quiet dividers |
| White | #FFFFFF | Headlines and logo on navy |

Use navy text on orange buttons, white on navy and rust on paper. Keep bright orange off white for reading text. Give statuses both words and color. Check contrast over the actual image crop. Target at least 4.5 to 1 for normal text and 3 to 1 for large text.

- **Barlow Condensed Bold 700** in uppercase for primary headlines, short closing calls and title cards. Use tight line spacing around 1.0 and tracking around −0.02em. Aim for two to four lines with one clear point.
- **Sora Bold** for supporting headings and short section names in sentence case. **Inter** for copy, captions, labels, buttons and figures. Use 16–18 px for web body copy and 12 px bold with wide tracking for short uppercase labels.
- Use the original white logo on navy or the black logo on paper. Keep the original proportions and clear space of at least a quarter of the logo height on every side. Keep the mark alone for small avatars. Check the crop in a circle. Never add a glow, shadow, outline or new lettering.
- Use three short forward-slanted orange strokes next to a section label, or a single slash on smaller details. Keep them away from the logo. Prefer fine rules, generous margins and small corner radii. Avoid decorative dashboards, repeated floating tiles and neon effects.

### Photography and composition

Make the glass, tool or technician the subject. The orange glove and suction cup are the signature image. Keep the contact point visible. Leave a quiet side for text and use a navy fade under type. Recompose portraits with the work above and the message below. Never flip readable signage or identifying marks. Use approved photographs and get permission for identifiable people, properties and customer work. Keep plates, VINs, addresses and customer details out of the frame.

The initial photo library came from the WRHQ project. Files in public include service-replacement.webp, service-repair.webp, service-adas.webp, service-mobile.webp and wrhq-hero.webp. Verify usage rights when handing off assets or placing paid media. Use a real job or a clearly labeled demonstration. Never imply a stock subject is a client.

### Website

| Surface | Pattern |
| --- | --- |
| Home | ShopFloor, wide photo, one orange action, manual job selection |
| Services, engine, case study and resources | GuideHero or ChannelIntro, a relevant photo or an explicitly labeled interactive example |
| About, framework, reviews and legal | PageHeader with paper background, eyebrow and headline |
| Articles, audit, portal, rank and error pages | brand-title, short intro and the relevant task or evidence |
| Tools | GuideHero or the jobTool header, readable controls and labeled example values |
| Closing sections | CtaBand, dark navy, one orange action and one secondary contact link |

Keep the main content near 1100 px wide and body paragraphs around 55–70 characters. Use the design tokens in src/app/globals.css. Give each page a single h1. Keep long reading text, legal copy, form labels and product interfaces in sentence case. Maintain visible keyboard focus and reduced motion. Preserve menu descriptions and closing behavior, audit picker and fallback, privacy choices and accessible labels.

When defining page metadata, include brandImage from src/lib/brand.ts in images. Use an approved article photo when available. The shared preview is public/agmp-share.png at 1200 × 630. For a replacement, export Link preview, update alt text and check /opengraph-image. Review the organization identity and actual preview before release.

### Social and video production

Open the packaged AGMP-Studio.html locally. Pick a format, photograph and short text. Save PNG exports on your device. The offline file includes the fonts, logo and photos. To recreate it from the repo run `node scripts/package-brand.mjs`. Open the packaged file for exporting. The source template uses relative paths.

| Use | Working size | Composition |
| --- | --- | --- |
| Link preview | 1200 × 630 | Main message at left, work on right |
| Portrait feed or carousel | 1080 × 1350 | One idea per slide. Lead with a shop question and finish with a practical action |
| Square | 1080 × 1080 | Two or three short lines with one highlight |
| Reel, Story or Short | 1080 × 1920 | Keep key copy inside the middle 65% vertically and clear of right-side controls |
| Video title or end card | 1920 × 1080 | One headline, one action, clearly visible URL |
| Thumbnail | 1280 × 720 | Three to six words, test at 160 px wide |
| Speaker overlay | 1920 × 1080 transparent PNG | Use the role and name fields. Place above a clear lower edge and move captions above it |

These are working formats. Preview crops, subtitles and interface overlays in the intended destination before publishing. Add descriptive alt text and captions. Confirm the exported URL, crop, photo, name and role. The studio creates still assets for an editor. It has no posting or scheduling connection.

**Example 20-second video**

1. **0–3 seconds** Show the technician setting the glass. Ask “Do you have room for more replacements this week?”
2. **3–10 seconds** Cut to a service-area map. Show one synthetic search near the shop and one across town. Keep “Sample rankings” visible.
3. **10–16 seconds** Show the shop owner checking which calls became booked replacements. Blur all private data or use a synthetic example.
4. **16–20 seconds** Close on navy with the white logo, “Get your free audit” in orange and autoglassmarketingpros.com/audit. Hold long enough to read.

Use natural shop audio or licensed music under clear speech. Prefer straight cuts and a short reveal of the angled accent. Keep captions in Inter, high contrast and no more than two lines at once. Provide a transcript. Avoid flashing, constant zooming and animated type that competes with the demonstration.

### Voice and client materials

Write as a knowledgeable partner talking to the person scheduling a crew. Name the service, service area and next action. Explain abbreviations when the audience might be unfamiliar. Distinguish leads, calls, quotes and booked work. Give dates, sources, sample sizes and calculation methods for results. Label projections and illustrative charts. Keep claims consistent with the actual offer.

**Example post**

“Your shop shows up near the front counter. What does a driver see five miles away? Check ‘windshield replacement’ from two neighborhoods you serve. Get your free shop audit at autoglassmarketingpros.com/audit.”

Use a navy cover and a single photo for proposals and presentations. Use paper pages, dark text, simple tables, a date range and one orange takeaway for reports. Keep email text live and readable with images off. Use one clear action. Proof print colors with the printer.

### Release checklist

- Run `npm run build` and review the automatic static checks. Use `npm run check:brand` to repeat them on an existing build. Inspect dynamic or newly generated content separately.
- Inspect 320, 375, 390, 430, 768, 1024 and 1440 px. Check long headings, real image crops, footer spacing and keyboard use. Test forms with intercepted synthetic data.
- Check the preview on a phone with sound off. Verify claims, permissions, destination, captions and contact details.
- Share the guide and offline studio with each external editor or new content workflow. Record deliberate revisions here, update the studio and matching code, then export new previews.

Font notices for the packaged Barlow Condensed and Inter web fonts are included in docs/brand/fonts and the packaged studio.
