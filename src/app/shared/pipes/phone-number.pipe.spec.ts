import { PhoneNumberPipe } from './phone-number.pipe';

describe('PhoneNumberPipe', () => {
  const pipe = new PhoneNumberPipe();

  it('formats ten digits as (123) 456-7890', () => {
    expect(pipe.transform('1234567890')).toBe('(123) 456-7890');
  });

  it('ignores punctuation in the input', () => {
    expect(pipe.transform('123-456-7890')).toBe('(123) 456-7890');
  });

  it('returns other lengths unchanged', () => {
    expect(pipe.transform('03001234567')).toBe('03001234567');
  });

  it('returns an empty string for empty input', () => {
    expect(pipe.transform('')).toBe('');
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });
});
