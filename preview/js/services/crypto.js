/**
 * CryptoService - Pure W3C Web Crypto API
 * Securely hashes PIN codes with SHA-256 for historical entry locking.
 */

export class CryptoService {
  static async hashPin(pin, salt = 'FamCareSalt2026') {
    const enc = new TextEncoder();
    const data = enc.encode(pin + salt);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  static async verifyPin(inputPin, storedHash) {
    const hash = await this.hashPin(inputPin);
    return hash === storedHash;
  }
}
