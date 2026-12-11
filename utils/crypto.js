/*Notice:It may be modified when released*/
const KEY = 'defaultkey';
const ENCRYPTED_PREFIX = 'ENC:';
const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

function base64Encode(str) {
	let out = '';
	let i = 0;
	while (i < str.length) {
		const c1 = str.charCodeAt(i++) & 0xff;
		if (i === str.length) {
			out += B64_CHARS.charAt(c1 >> 2);
			out += B64_CHARS.charAt((c1 & 0x3) << 4) + '==';
			break;
		}
		const c2 = str.charCodeAt(i++) & 0xff;
		if (i === str.length) {
			out += B64_CHARS.charAt(c1 >> 2);
			out += B64_CHARS.charAt(((c1 & 0x3) << 4) | ((c2 & 0xf0) >> 4));
			out += B64_CHARS.charAt((c2 & 0xf) << 2) + '=';
			break;
		}
		const c3 = str.charCodeAt(i++) & 0xff;
		out += B64_CHARS.charAt(c1 >> 2);
		out += B64_CHARS.charAt(((c1 & 0x3) << 4) | ((c2 & 0xf0) >> 4));
		out += B64_CHARS.charAt(((c2 & 0xf) << 2) | ((c3 & 0xc0) >> 6));
		out += B64_CHARS.charAt(c3 & 0x3f);
	}
	return out;
}

function base64Decode(input) {
	const str = String(input).replace(/=+$/, '');
	let out = '';
	let i = 0;
	while (i < str.length) {
		const ch1 = str.charAt(i++);
		const ch2 = str.charAt(i++);
		const ch3 = str.charAt(i++);
		const ch4 = str.charAt(i++);
		const e1 = ch1 ? B64_CHARS.indexOf(ch1) : -1;
		const e2 = ch2 ? B64_CHARS.indexOf(ch2) : -1;
		const e3 = ch3 ? B64_CHARS.indexOf(ch3) : -1;
		const e4 = ch4 ? B64_CHARS.indexOf(ch4) : -1;
		if (e1 === -1 || e2 === -1) break;
		out += String.fromCharCode((e1 << 2) | (e2 >> 4));
		if (e3 !== -1) {
			out += String.fromCharCode(((e2 & 15) << 4) | (e3 >> 2));
		}
		if (e4 !== -1) {
			out += String.fromCharCode(((e3 & 3) << 6) | e4);
		}
	}
	return out;
}

class Crypto {
	static encrypt(text) {
		if (!text) return '';
		let encrypted = '';
		for (let i = 0; i < text.length; i++) {
			encrypted += String.fromCharCode(text.charCodeAt(i) ^ KEY.charCodeAt(i % KEY.length));
		}
		const encoded = base64Encode(encrypted);
		return ENCRYPTED_PREFIX + encoded;
	}

	static decrypt(cipher) {
		if (!cipher || !cipher.startsWith(ENCRYPTED_PREFIX)) {
			return cipher;
		}
		try {
			const encoded = cipher.substring(ENCRYPTED_PREFIX.length);
			const encrypted = base64Decode(encoded);
			let decrypted = '';
			for (let i = 0; i < encrypted.length; i++) {
				decrypted += String.fromCharCode(encrypted.charCodeAt(i) ^ KEY.charCodeAt(i % KEY.length));
			}
			return decrypted;
		} catch (e) {
			return cipher;
		}
	}

	static isEncrypted(text) {
		return Boolean(text && text.startsWith(ENCRYPTED_PREFIX));
	}
}

export default Crypto;
