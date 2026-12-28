// Run from the repository root. Creates one offline file for external editors.
import { readFileSync, writeFileSync } from "node:fs";
const read = p => readFileSync("docs/brand/" + p);
const html = read("studio.html").toString().replace(
  /(?:fonts\/[a-z]+\.woff2|\.\.\/\.\.\/public\/[a-z-]+\.(?:webp|png))/g,
  path => {
    const ext = path.split(".").pop();
    const mime = ext === "woff2" ? "font/woff2" : "image/" + ext;
    return "data:" + mime + ";base64," + read(path).toString("base64");
  },
);
const notices = ["Inter", "Barlow"].map(name => read("fonts/" + name + "-OFL.txt")).join("\n");
writeFileSync(process.argv[2] || "AGMP-Studio.html", html.replace("</html>", "<!--\n" + notices + "\n-->\n</html>"));
