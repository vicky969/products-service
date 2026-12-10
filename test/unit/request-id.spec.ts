import { describe, expect, it } from '@jest/globals';
import { resolveRequestId } from '../../src/request-id';

describe('request ID resolution', () => {
  it('preserves valid IDs including the length boundary', () => {
    expect(resolveRequestId('a_Z-9')).toBe('a_Z-9');
    expect(resolveRequestId('a'.repeat(128))).toBe('a'.repeat(128));
  });

  it.each([undefined, '', 'bad value', 'a'.repeat(129)])(
    'generates a UUID for invalid or missing value %s',
    (value) => {
      expect(resolveRequestId(value)).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
      );
    },
  );
});
