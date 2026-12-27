import { DatePipe } from '@angular/common';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';

type Row = Record<string, unknown>;

/** Passwords are sent exactly as typed: leading/trailing spaces are part of a password. */
const PASSWORD_KEYS = ['currentPassword', 'newPassword', 'password', 'confirmPassword'];

export class Helpers {
  /**
   * Trims every string field of `item` in place (except the password fields), and the string fields
   * of the objects inside its array fields. Returns the same object.
   */
  public static trimObject<T>(item: T): T {
    if (item) {
      const record = item as Row;
      for (const key in record) {
        const value = record[key];
        if (typeof value === 'string' && value && !PASSWORD_KEYS.includes(key)) {
          record[key] = value.trim();
        } else if (value instanceof Array) {
          for (const element of value) {
            if (element instanceof Object) {
              const nested = element as Row;
              for (const nestedKey in nested) {
                const nestedValue = nested[nestedKey];
                if (typeof nestedValue === 'string' && nestedValue && !PASSWORD_KEYS.includes(key)) {
                  nested[nestedKey] = nestedValue.trim();
                }
              }
            }
          }
        }
      }
    }
    return item;
  }

  /** `dd/MM/yyyy` of `date` as a date-picker struct, or null when it cannot be formatted. */
  public static dateToNgbDateStruct(date: string | number | Date): NgbDateStruct | null {
    const parsed = new Date(date);
    const value = isNaN(parsed.getTime()) ? null : new DatePipe('en-US').transform(parsed, 'dd/MM/yyyy');
    if (!value) {
      return null;
    }
    const [dd, mm, yyyy] = value.split('/').map((part) => parseInt(part, 10));
    return { year: yyyy, month: mm, day: dd };
  }

  /** A nine-digit mobile number with the "03" prefix, or null for any other length. */
  public static appendPhoneNumber(val: string): string | null {
    return val.length === 9 ? '03' + val : null;
  }

  /** The numeric members of an enum as `{ id, name }` pairs (underscores in names become spaces). */
  public static enumToArray(e: Record<string, string | number>): { id: number; name: string }[] {
    return Object.keys(e)
      .filter((key) => typeof e[key] === 'number')
      .map((key) => ({ id: e[key] as number, name: key.replace(/_/g, ' ') }));
  }

  /** The string members of an enum as `{ id: key, name: value }` pairs. */
  public static enumStringToArray<T extends Record<string, string>>(e: T): { id: string; name: string }[] {
    return Object.keys(e)
      .filter((key) => typeof e[key] === 'string')
      .map((key) => ({ id: key, name: e[key] }));
  }

  /** `yyyy-MM-dd` of a local date, or null. */
  public static formatDate(date: Date | null): string | null {
    if (!date) return null;

    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const day = ('0' + date.getDate()).slice(-2);

    return `${year}-${month}-${day}`;
  }
}
