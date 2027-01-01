// pendek — one fetch wrapper: JSON in and out, the server's message on errors.
export async function api(path, { method = "GET", body } = {}) {
	const res = await fetch(path, {
		method,
		headers: body === undefined ? undefined : { "Content-Type": "application/json" },
		body: body === undefined ? undefined : JSON.stringify(body),
	});
	const data = await res.json().catch(() => ({}));
	if (!res.ok) {
		throw Object.assign(new Error(data.message || "Something went wrong"), { status: res.status });
	}
	return data;
}

export const shortUrl = (code) => `${window.location.origin}/${code}`;
