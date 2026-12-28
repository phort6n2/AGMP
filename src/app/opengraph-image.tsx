import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { brandImage } from "@/lib/brand";

export const alt = brandImage.alt;
export const size = { width: brandImage.width, height: brandImage.height };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const file = await readFile(join(process.cwd(), "public", "agmp-share.png"));
  return new Response(new Uint8Array(file), { headers: { "Content-Type": contentType } });
}
