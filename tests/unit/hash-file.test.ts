import { describe, expect, it } from 'vitest';
import { hashFile } from '../../src/domain/hash-file';

describe('hashFile', () => {
  it('returns the lowercase SHA-256 hex digest of the given bytes', () => {
    expect(hashFile(Buffer.from('root'))).toBe('4813494d137e1631bba301d5acab6e7bb7aa74ce1185d456565ef51d737677b2');
  });
});
