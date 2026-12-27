import { FormArray, FormControl, FormGroup } from '@angular/forms';

import { Patterns } from './patterns';
import {
  MatchPassword,
  NoWhitespaceValidator,
  SelectRequiredValidator,
  atLeastOneItemValidator,
  checkGreaterValues,
  compareTime,
} from './validators';

describe('form validators', () => {
  describe('MatchPassword', () => {
    function build(password: string, confirm: string): FormGroup {
      const group = new FormGroup({ password: new FormControl(password), confirm: new FormControl(confirm) });
      MatchPassword('password', 'confirm')(group);
      return group;
    }

    it('flags the confirmation when it differs', () => {
      expect(build('a', 'b').controls['confirm'].errors).toEqual({ notEquivalent: true });
    });

    it('clears the error when they match', () => {
      expect(build('a', 'a').controls['confirm'].errors).toBeNull();
    });
  });

  describe('compareTime', () => {
    function build(start: string, end: string): FormGroup {
      const group = new FormGroup({ start: new FormControl(start), end: new FormControl(end) });
      compareTime('start', 'end')(group);
      return group;
    }

    it('flags a start after the end', () => {
      expect(build('10:00', '09:00').controls['start'].errors).toEqual({ timeValid: true });
    });

    it('accepts a start before the end', () => {
      expect(build('09:00', '10:00').controls['start'].errors).toBeNull();
    });
  });

  describe('checkGreaterValues', () => {
    function build(one: string, two: string): FormGroup {
      const group = new FormGroup({ one: new FormControl(one), two: new FormControl(two) });
      checkGreaterValues('one', 'two')(group);
      return group;
    }

    it('flags the second value when it is greater than the first', () => {
      expect(build('5', '6').controls['two'].errors).toEqual({ compareValue: true });
    });

    it('accepts a second value that is not greater', () => {
      expect(build('5', '5').controls['two'].errors).toBeNull();
    });
  });

  describe('NoWhitespaceValidator', () => {
    it('rejects whitespace-only text', () => {
      expect(NoWhitespaceValidator(new FormControl('   '))).toEqual({ whitespace: true });
    });

    it('accepts empty and normal text', () => {
      expect(NoWhitespaceValidator(new FormControl(''))).toBeNull();
      expect(NoWhitespaceValidator(new FormControl(' a '))).toBeNull();
    });
  });

  describe('SelectRequiredValidator', () => {
    it('requires a value that is not the string "null"', () => {
      expect(SelectRequiredValidator(new FormControl(''))).toEqual({ required: true });
      expect(SelectRequiredValidator(new FormControl('null'))).toEqual({ required: true });
      expect(SelectRequiredValidator(new FormControl('3'))).toBeNull();
    });
  });

  describe('atLeastOneItemValidator', () => {
    it('requires a non-empty array', () => {
      expect(atLeastOneItemValidator(new FormArray([]))).toEqual({ required: true });
      expect(atLeastOneItemValidator(new FormArray([new FormControl('x')]))).toBeNull();
    });
  });
});

describe('Patterns', () => {
  it('emailOrPhoneRegex accepts e-mails and 10 to 15 digit numbers only', () => {
    expect(Patterns.emailOrPhoneRegex.test('ada@clinic.test')).toBeTrue();
    expect(Patterns.emailOrPhoneRegex.test('03001234567')).toBeTrue();
    expect(Patterns.emailOrPhoneRegex.test('0300')).toBeFalse();
  });

  it('CnicPattern needs 5-7-1 digits with dashes', () => {
    expect(Patterns.CnicPattern.test('35201-1234567-1')).toBeTrue();
    expect(Patterns.CnicPattern.test('3520112345671')).toBeFalse();
  });

  it('codeRegex needs exactly six digits', () => {
    expect(Patterns.codeRegex.test('123456')).toBeTrue();
    expect(Patterns.codeRegex.test('12345')).toBeFalse();
  });

  it('nameRegex allows letters and spaces only', () => {
    expect(Patterns.nameRegex.test('Ada Khan')).toBeTrue();
    expect(Patterns.nameRegex.test('Ada3')).toBeFalse();
  });
});
