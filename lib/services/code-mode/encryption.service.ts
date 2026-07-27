/**
 * Encryption Service for Code Mode
 * Uses the same encryption service as API keys for consistency
 */

import { encryptApiKey, decryptApiKey } from '../encryption';

class EncryptionService {
  /**
   * Encrypt sensitive data (GitHub tokens, etc.)
   */
  async encrypt(text: string): Promise<string> {
    return encryptApiKey(text);
  }

  /**
   * Decrypt sensitive data
   */
  async decrypt(encryptedText: string): Promise<string> {
    return decryptApiKey(encryptedText);
  }
}

export const encryptionService = new EncryptionService();
