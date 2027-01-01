import { statSync } from "node:fs";
import path from "node:path";

/**
 * The file under `root` for a request path, or null. The path is decoded before
 * it is resolved, so `..%2f` climbs exactly like `../`: anything that ends up
 * outside `root` is refused.
 */
export function resolveStatic(root, pathname) {
	let decoded;
	try {
		decoded = decodeURIComponent(pathname);
	} catch {
		return null;
	}
	if (decoded.includes("\0")) return null;
	const base = path.resolve(root);
	const file = path.resolve(base, `.${path.posix.normalize(`/${decoded}`)}`);
	if (!file.startsWith(base + path.sep)) return null;
	return statSync(file, { throwIfNoEntry: false })?.isFile() ? file : null;
}
