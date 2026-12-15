// Assembles dist/ from one codebase in one of two modes, chosen by SITE_MODE.
//
//   coming-soon  only the pages in coming-soon/ and the shared assets they use
//   full         everything in cloudnativedenver/
//
// Anything other than an exact "full" builds coming-soon, so a missing or
// mistyped value can never publish the unfinished site. No dependencies.
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FULL_SITE = join(ROOT, "cloudnativedenver");
const COMING_SOON = join(ROOT, "coming-soon");
const OUT = join(ROOT, "dist");

const MODES = ["coming-soon", "full"];
const DEFAULT_MODE = "coming-soon";

// The only full-site files the coming-soon build may copy. A file added to
// cloudnativedenver/ later stays out of coming-soon unless it is named here.
const SHARED = [
  "_headers",
  "assets",
  "favicon.svg",
  "licenses",
  "main.js",
  "og-image.png",
  "robots.txt",
  "sitemap.xml",
  "styles.css",
];

const requested = process.env.SITE_MODE;
const mode = MODES.includes(requested) ? requested : DEFAULT_MODE;

console.log(`[build] SITE_MODE=${mode}`);
if (requested === undefined || requested === "") {
  console.log(`[build] SITE_MODE was not set, so the default applies.`);
} else if (requested !== mode) {
  console.warn(
    `[build] SITE_MODE "${requested}" is not one of: ${MODES.join(", ")}. Built ${DEFAULT_MODE} instead.`,
  );
}
console.log(
  `[build] Netlify context: ${process.env.CONTEXT ?? "none (local)"}`,
);

const notHidden = (source) => !source.split("/").pop().startsWith(".");

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

if (mode === "full") {
  cpSync(FULL_SITE, OUT, { recursive: true, filter: notHidden });
} else {
  for (const name of SHARED) {
    const source = join(FULL_SITE, name);
    if (!existsSync(source)) {
      throw new Error(`Shared file is missing: ${relative(ROOT, source)}`);
    }
    cpSync(source, join(OUT, name), { recursive: true, filter: notHidden });
  }
  cpSync(COMING_SOON, OUT, { recursive: true, filter: notHidden });
}

const listFiles = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? listFiles(join(dir, entry.name))
      : [relative(OUT, join(dir, entry.name))],
  );
const files = listFiles(OUT).sort();

// Last line of defence: a coming-soon build must not carry placeholder markup.
if (mode === "coming-soon") {
  const leaked = files.filter(
    (file) =>
      file.endsWith(".html") &&
      readFileSync(join(OUT, file), "utf8").includes("data-slot"),
  );
  if (leaked.length > 0) {
    rmSync(OUT, { recursive: true, force: true });
    throw new Error(
      `Coming-soon build contains placeholder markup: ${leaked.join(", ")}`,
    );
  }
}

console.log(`[build] Wrote ${files.length} files to dist/:`);
for (const file of files) console.log(`[build]   ${file}`);
