import { FormControl, FormGroup } from '@angular/forms';

import { confirmEmailOrPhoneNumber } from './confirmEmailOrPhone';
import { confirmPasswordValidator } from './confirmPasswordValidator';
import { passwordValidator } from './passwordValidator';

describe('custom validators', () => {
  describe('confirmEmailOrPhoneNumber', () => {
    const validate = (value: string) => confirmEmailOrPhoneNumber()(new FormControl(value));

    it('accepts an e-mail address', () => {
      expect(validate('ada@clinic.test')).toBeNull();
    });

    it('accepts a phone number of 10 to 15 digits', () => {
      expect(validate('03001234567')).toBeNull();
      expect(validate('0300123456')).toBeNull();
    });

    it('rejects anything else, including empty', () => {
      expect(validate('ada@clinic')).toEqual({ emailOrPhoneInvalid: true });
      expect(validate('12345')).toEqual({ emailOrPhoneInvalid: true });
      expect(validate('')).toEqual({ emailOrPhoneInvalid: true });
    });
  });

  describe('confirmPasswordValidator', () => {
    function group(password: string, confirm: string): FormGroup {
      const form = new FormGroup({
        password: new FormControl(password),
        confirm: new FormControl(confirm, confirmPasswordValidator('password')),
      });
      form.controls['confirm'].updateValueAndValidity();
      return form;
    }

    it('is valid when both fields match', () => {
      expect(group('Abc!1234', 'Abc!1234').controls['confirm'].errors).toBeNull();
    });

    it('reports a mismatch', () => {
      expect(group('Abc!1234', 'other').controls['confirm'].errors).toEqual({ confirmPasswordMismatch: true });
    });

    it('is valid while the control has no parent group yet', () => {
      expect(confirmPasswordValidator('password')(new FormControl('x'))).toBeNull();
    });
  });

  describe('passwordValidator', () => {
    const validate = (value: string) => passwordValidator()(new FormControl(value));

    it('needs a capital letter and a special character', () => {
      expect(validate('Abcdef!1')).toBeNull();
    });

    it('says which of the two is missing', () => {
      expect(validate('abcdef!1')).toEqual({ passwordStrength: { hasCapitalLetter: false, hasSpecialCharacter: true } });
      expect(validate('Abcdef12')).toEqual({ passwordStrength: { hasCapitalLetter: true, hasSpecialCharacter: false } });
    });
  });
});
