import { execFileSync } from "node:child_process";
import path from "node:path";

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const files = git("diff", "--cached", "--name-only", "--diff-filter=AM", "-z").split("\0").filter(Boolean);
const assets = files.filter((file) => /\.(pdf|png|jpe?g|webp|svg|mp[34]|woff2?)$/i.test(file));
console.log(`Staged asset review: ${assets.length} assets. Verify dynamic references manually.`);
for (const file of assets) {
  const size = Number(git("cat-file", "-s", `:${file}`).trim());
  const basename = path.basename(file);
  let referenced = false;
  try {
    referenced =
      git("grep", "--cached", "-I", "-l", "-F", "-e", file, "-e", basename, "--", ".", `:(exclude)${file}`).trim()
        .length > 0;
  } catch (error) {
    if (error.status !== 1) throw error;
  }
  if (size >= 1024 * 1024 || !referenced) {
    console.log(
      `${(size / 1024 / 1024).toFixed(2)} MiB | ${referenced ? "reference found" : "review references"} | ${file}`,
    );
  }
}
