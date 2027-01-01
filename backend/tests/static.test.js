// Up to 2.1.0 `/assets/..%2f..%2f..%2fetc%2fpasswd` returned the file: only
// the encoded form climbs, because the URL parser already folds a plain `../`.
import { afterAll, beforeAll, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { resolveStatic } from "../static.js";

let dir;
let root;
beforeAll(() => {
	dir = mkdtempSync(join(tmpdir(), "pendek-static-"));
	root = join(dir, "dist");
	mkdirSync(join(root, "assets"), { recursive: true });
	mkdirSync(join(dir, "dist-other"));
	writeFileSync(join(root, "assets/app.js"), "x");
	writeFileSync(join(dir, "secret"), "x");
	writeFileSync(join(dir, "dist-other/secret"), "x");
});
afterAll(() => rmSync(dir, { recursive: true, force: true }));

test("serves a file inside the folder", () => {
	expect(resolveStatic(root, "/assets/app.js")).toBe(join(root, "assets/app.js"));
});

test.each([
	"/assets/..%2f..%2fsecret",
	"/..%2fsecret",
	"/assets/..%2F..%2Fdist-other%2Fsecret",
	"/assets/../../secret",
	"/%2e%2e%2fsecret",
	"/%00",
	"/%",
	"/assets",
	"/missing.js",
])("refuses %s", (p) => {
	expect(resolveStatic(root, p)).toBeNull();
});
