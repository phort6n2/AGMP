// WRHQ uses both campaign tags and a separate claim-form entry source.
type DirectoryPath = "/directory" | "/directory/search" | "/directory/claim";

export function homeDirectoryLink(path: DirectoryPath, directoryUrl: string) {
  const url = new URL(path, directoryUrl);
  url.searchParams.set("utm_source", "agmp");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_campaign", "shop-home");
  if (path === "/directory/claim") {
    // ClaimPage reads source separately and ClaimForm sends it as entrySource.
    url.searchParams.set("source", "agmp-shop-home");
  }
  return url.toString();
}
