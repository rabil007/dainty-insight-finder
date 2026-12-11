import { mkdtemp, readdir, rm, writeFile, mkdir } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { deleteUploadedImage } from "./uploads.server";

let root: string;
const previousUploadsDir = process.env.UPLOADS_DIR;

beforeEach(async () => {
  root = await mkdtemp(path.join(os.tmpdir(), "dh-uploads-"));
  process.env.UPLOADS_DIR = root;
  await mkdir(path.join(root, "products"));
  for (const name of [
    "rose-1712345678901-original.jpg",
    "rose-1712345678901-640.webp",
    "rose-1712345678901-960.webp",
    "rose-1712345678901-1440.webp",
    "lily-1712345678902-640.webp",
    "hamper-1.webp",
  ]) {
    await writeFile(path.join(root, "products", name), "x");
  }
});

afterEach(async () => {
  process.env.UPLOADS_DIR = previousUploadsDir;
  await rm(root, { recursive: true, force: true });
});

describe("deleteUploadedImage", () => {
  it("removes the stored image with its original and every resized width", async () => {
    await deleteUploadedImage("/uploads/products/rose-1712345678901-1440.webp");
    expect((await readdir(path.join(root, "products"))).sort()).toEqual([
      "hamper-1.webp",
      "lily-1712345678902-640.webp",
    ]);
  });

  it("removes only the exact file for hand-named images", async () => {
    await deleteUploadedImage("/uploads/products/hamper-1.webp");
    expect(await readdir(path.join(root, "products"))).not.toContain("hamper-1.webp");
    expect(await readdir(path.join(root, "products"))).toHaveLength(5);
  });

  it("ignores paths outside the uploads folder", async () => {
    await deleteUploadedImage("/uploads/../products/rose-1712345678901-1440.webp");
    await deleteUploadedImage("/elsewhere/rose-1712345678901-1440.webp");
    expect(await readdir(path.join(root, "products"))).toHaveLength(6);
  });
});
