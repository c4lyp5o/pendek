import { expect, test } from "bun:test";
import { randomCode } from "../codes.js";
import { hashPassword, verifyPassword } from "../password.js";

// Made by bcryptjs, like every account up to 2.2.0.
const OLD = [
	["kata-laluan-é", "$2b$04$XKxQRSTwZtUJerTPRKVhXeifw5Iu5AP9cZZJnebJA6T2a3r5a0BvC"],
	["p".repeat(80), "$2b$04$g.EvjqkifIotTyap5yUe4u6dlO5.ZNe3mmnSGeZjCFhcfJZA8pzaq"],
];

test("accounts made with bcryptjs can still sign in", async () => {
	for (const [password, hash] of OLD) {
		expect(await verifyPassword(password, hash)).toBe(true);
		expect(await verifyPassword(`x${password}`, hash)).toBe(false);
	}
});

test("a new hash verifies, and a broken one is a wrong password", async () => {
	expect(await verifyPassword("hunter2hunter2", await hashPassword("hunter2hunter2"))).toBe(true);
	expect(await verifyPassword("hunter2hunter2", "not-a-hash")).toBe(false);
});

test("codes use the whole alphabet and nothing else", () => {
	const alphabet = "23456789abcdefghijkmnpqrstuvwxyz";
	const seen = new Set();
	for (let i = 0; i < 500; i++) {
		const code = randomCode(alphabet, 6);
		expect(code).toHaveLength(6);
		for (const c of code) seen.add(c);
	}
	expect([...seen].sort().join("")).toBe([...alphabet].sort().join(""));
});
