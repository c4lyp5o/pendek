/** A random code. Bytes that would favour the start of the alphabet are skipped. */
export function randomCode(alphabet, length) {
	const limit = 256 - (256 % alphabet.length);
	let code = "";
	while (code.length < length) {
		for (const byte of crypto.getRandomValues(new Uint8Array(length * 2))) {
			if (byte < limit && code.length < length) code += alphabet[byte % alphabet.length];
		}
	}
	return code;
}
