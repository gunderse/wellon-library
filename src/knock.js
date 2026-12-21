// Checks a knock against the lock without ever storing the knock itself.
// PBKDF2-SHA256 with a random salt and many rounds, so each guess costs real time.
const enc = new TextEncoder();
const b64 = (u8) => btoa(String.fromCharCode(...u8));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function derive(seq, salt, iter) {
  const key = await crypto.subtle.importKey('raw', enc.encode(`wellon-oak|${seq.join('.')}`), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, key, 256);
  return new Uint8Array(bits);
}
export async function check(seq, lock) {
  const got = await derive(seq, unb64(lock.salt), lock.iter);
  const want = unb64(lock.hash);
  let d = got.length ^ want.length; for (let i = 0; i < got.length; i++) d |= got[i] ^ want[i];
  return d === 0;
}
export async function make(seq, iter = 300000) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(seq, salt, iter);
  return { v: 1, salt: b64(salt), iter, hash: b64(hash) };
}
