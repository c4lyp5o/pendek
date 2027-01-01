// The list of destinations a link form edits. Rows carry an id, so removing one
// never moves what was typed into its neighbours.
import { useState } from "react";

let seq = 0;
const row = (url = "", tag = "") => ({ id: ++seq, url, tag });

export function useUrlRows() {
	const [rows, setRows] = useState(() => [row()]);
	return {
		rows,
		add: () => setRows((xs) => [...xs, row()]),
		remove: (id) => setRows((xs) => xs.filter((x) => x.id !== id)),
		update: (id, patch) => setRows((xs) => xs.map((x) => (x.id === id ? { ...x, ...patch } : x))),
		load: (urls) => setRows(urls.map((u) => row(u.url, u.tag || ""))),
		reset: () => setRows([row()]),
	};
}

export const toBody = (rows) => ({
	urls: rows.map((r) => r.url.trim()),
	tags: rows.map((r) => r.tag),
});

/** The first problem with the rows, or an empty string. */
export function urlProblem(rows) {
	if (rows.some((r) => !r.url.trim())) return "Every destination needs a URL";
	const bad = rows.find((r) => !/^https?:\/\//i.test(r.url.trim()));
	return bad ? `Not an http or https URL: ${bad.url}` : "";
}

/** The problem with a custom code, or an empty string. Same rules as the server. */
export function codeProblem(code) {
	if (!/^[a-zA-Z0-9]{4,25}$/.test(code)) return "A code is 4 to 25 letters and numbers";
	if (/^(dashboard|login|signup|api|error|pendingka|settings)$/i.test(code)) {
		return "That code is reserved";
	}
	return "";
}
