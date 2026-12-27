import { DayOfWeek, Gendertype } from './enum';
import { Helpers } from './app_helper';

describe('Helpers', () => {
  describe('trimObject', () => {
    it('trims string fields in place and returns the same object', () => {
      const model = { name: '  Ada ', age: 3, note: '' };
      const result = Helpers.trimObject(model);
      expect(result).toBe(model);
      expect(model).toEqual({ name: 'Ada', age: 3, note: '' });
    });

    it('leaves currentPassword untouched', () => {
      expect(Helpers.trimObject({ currentPassword: ' pw ', name: ' a ' })).toEqual({ currentPassword: ' pw ', name: 'a' });
    });

    it('leaves every password field exactly as typed (spaces are part of a password)', () => {
      const body = { password: ' pw ', newPassword: ' n ', confirmPassword: ' c ', email: ' a@b.co ' };
      expect(Helpers.trimObject(body)).toEqual({ password: ' pw ', newPassword: ' n ', confirmPassword: ' c ', email: 'a@b.co' });
    });

    it('trims string fields of the objects inside arrays', () => {
      const model = { items: [{ title: ' x ', n: 1 }, 'text'] };
      expect(Helpers.trimObject(model)).toEqual({ items: [{ title: 'x', n: 1 }, 'text'] });
    });

    it('passes null and undefined through', () => {
      expect(Helpers.trimObject(null)).toBeNull();
      expect(Helpers.trimObject(undefined)).toBeUndefined();
    });
  });

  it('dateToNgbDateStruct() splits a date into year, month and day', () => {
    expect(Helpers.dateToNgbDateStruct(new Date(2026, 2, 9))).toEqual({ year: 2026, month: 3, day: 9 });
  });

  it('dateToNgbDateStruct() answers null for an invalid date', () => {
    expect(Helpers.dateToNgbDateStruct('not a date')).toBeNull();
  });

  it('appendPhoneNumber() adds 03 to nine digits and rejects other lengths', () => {
    expect(Helpers.appendPhoneNumber('123456789')).toBe('03123456789');
    expect(Helpers.appendPhoneNumber('12345')).toBeNull();
  });

  it('enumToArray() lists the members of a numeric enum', () => {
    expect(Helpers.enumToArray(DayOfWeek).slice(0, 2)).toEqual([
      { id: 0, name: 'Sunday' },
      { id: 1, name: 'Monday' },
    ]);
    expect(Helpers.enumToArray(DayOfWeek).length).toBe(7);
  });

  it('enumStringToArray() lists the members of a string enum as key and value', () => {
    expect(Helpers.enumStringToArray(Gendertype)).toEqual([
      { id: 'Male', name: 'Male' },
      { id: 'Female', name: 'Female' },
      { id: 'Other', name: 'Other' },
    ]);
  });

  it('formatDate() writes yyyy-MM-dd with zero padding, or null', () => {
    expect(Helpers.formatDate(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(Helpers.formatDate(null)).toBeNull();
  });
});
