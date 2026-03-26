import { opendir } from "fs/promises";
import { join, relative, dirname } from "path";
import { writeFile } from "fs/promises";

async function walk(dir, base = dir, out = Object.create(null)) {
  const dh = await opendir(dir);

  for await (const dirent of dh) {
    const full = join(dir, dirent.name);

    if (dirent.isDirectory()) {
      await walk(full, base, out);
    } else {
      const rel = relative(base, full).replaceAll("\\", "/");

      const d = dirname(rel);
      const name = rel.slice(d.length + (d ? 1 : 0));

      (out[d] ??= []).push(name);
    }
  }

  return out;
}

const files = await walk("json");

// optional: sort for better gzip + caching
for (const k in files) files[k].sort();

await writeFile("json/index.json", JSON.stringify(files));