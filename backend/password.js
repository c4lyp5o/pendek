// bcrypt reads only the first 72 bytes of a password. Bun hashes a longer one
// before bcrypt sees it, so cut it here: accounts made with bcryptjs (up to
// 2.2.0) keep working.
const bytes = (password) => Buffer.from(String(password)).subarray(0, 72);

export const hashPassword = (password) =>
	Bun.password.hash(bytes(password), { algorithm: "bcrypt", cost: 12 });

/** False for a wrong password and for a stored value that is not a hash. */
export const verifyPassword = (password, hash) =>
	Bun.password.verify(bytes(password), hash).catch(() => false);
