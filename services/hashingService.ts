/**
 * Calculates the SHA-256 hash of a file and returns a 0x-prefixed hex string.
 * @param file The file to hash.
 * @returns A promise that resolves with the hex string of the hash (0x-prefixed).
 */
export async function calculateFileHash(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return '0x' + hashHex; // ✅ thêm 0x để phù hợp với bytes32 của Ethereum
}
