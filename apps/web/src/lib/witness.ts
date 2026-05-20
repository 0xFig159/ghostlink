function randomHex(bytes = 32) {
  const buffer = new Uint8Array(bytes);
  crypto.getRandomValues(buffer);
  return `0x${Array.from(buffer, (value) => value.toString(16).padStart(2, "0")).join("")}`;
}

function witnessKey(groupId: string, address: string) {
  return `ghostlink:witness:${groupId}:${address.toLowerCase()}`;
}

export function getOrCreateWitnessSecret(groupId: string, address: string) {
  const key = witnessKey(groupId, address);
  const existing = localStorage.getItem(key);
  if (existing) return existing;
  const secret = randomHex();
  localStorage.setItem(key, secret);
  return secret;
}
