import { getBoolean, getNumber, getString, required } from '$envs/utils';

describe('envs/utils', () => {
  describe('getBoolean', () => {
    it('should return true when value is "true"', () => {
      expect(getBoolean('true', false)).toBe(true);
    });

    it('should return true when value is "1"', () => {
      expect(getBoolean('1', false)).toBe(true);
    });

    it('should return false when value is "false"', () => {
      expect(getBoolean('false', true)).toBe(false);
    });

    it('should return defaultValue when value is undefined', () => {
      expect(getBoolean(undefined, true)).toBe(true);
      expect(getBoolean(undefined, false)).toBe(false);
    });
  });

  describe('getNumber', () => {
    it('should parse and return a valid number', () => {
      expect(getNumber('42', 0)).toBe(42);
    });

    it('should return defaultValue when value is undefined', () => {
      expect(getNumber(undefined, 99)).toBe(99);
    });

    it('should return defaultValue when value is not a valid number', () => {
      expect(getNumber('abc', 10)).toBe(10);
    });
  });

  describe('getString', () => {
    it('should return the value when provided', () => {
      expect(getString('hello', 'default')).toBe('hello');
    });

    it('should return defaultValue when value is undefined', () => {
      expect(getString(undefined, 'fallback')).toBe('fallback');
    });

    it('should return defaultValue when value is empty string', () => {
      expect(getString('', 'fallback')).toBe('fallback');
    });
  });

  describe('required', () => {
    it('should return the value when provided', () => {
      expect(required('some-value', 'MY_VAR')).toBe('some-value');
    });

    it('should throw an error when value is undefined', () => {
      expect(() => required(undefined, 'MY_VAR')).toThrow();
    });

    it('should throw an error with the variable name in the message', () => {
      expect(() => required(undefined, 'DATABASE_URL')).toThrow(
        'Environment variable DATABASE_URL is required',
      );
    });
  });
});
