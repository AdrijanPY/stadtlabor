// Package the production build for offline use, including fonts and notices.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const files = readdirSync("docs/assets");
const asset = (ext) => files.find((file) => file.endsWith(ext));
const read = (file) => readFileSync("docs/" + file, "utf8");
const inline = (file, type) =>
  "data:" + type + ";base64," + readFileSync("docs/" + file).toString("base64");
const logo = inline("logo.svg", "image/svg+xml");
const css = read("assets/" + asset(".css")).replace(
  "./" + asset(".woff2"),
  inline("assets/" + asset(".woff2"), "font/woff2"),
);
const js = read("assets/" + asset(".js"))
  .replaceAll("./logo.svg", logo)
  .replaceAll("</script", "<\\/script");
const html = read("index.html")
  .replaceAll("./logo.svg", logo)
  .replace(/<script type="module"[^>]+><\/script>/, "")
  .replace(/<link rel="stylesheet"[^>]+>/, () => "<style>" + css + "</style>")
  .replace(
    "</body>",
    () =>
      '<script type="module">' +
      js +
      "</script>\n<!--\n" +
      read("NOTICE.txt").replaceAll("-->", "-- >") +
      "\n-->\n</body>",
  );
writeFileSync(process.argv[2] || "Stadtlabor.html", html);
