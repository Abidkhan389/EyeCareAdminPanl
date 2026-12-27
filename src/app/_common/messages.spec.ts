import Swal from 'sweetalert2/dist/sweetalert2.js';

import {
  showConfirmationMessage,
  showDeletedSuccessfully,
  showErrorMessage,
  showInfoMessage,
  showInfoMessageWithConfirmation,
  showMessage,
  showQustionMessage,
  showSuccessMessage,
  showWarningMessage,
} from './messages';

describe('popup helpers', () => {
  let fire: jasmine.Spy;
  const lastCall = () => fire.calls.mostRecent().args[0];

  beforeEach(() => {
    fire = spyOn(Swal, 'fire').and.resolveTo({ isConfirmed: true, isDenied: false, isDismissed: false });
  });

  it('showErrorMessage shows an error popup titled "Error"', () => {
    showErrorMessage('Bad');
    expect(lastCall()).toEqual({ title: 'Error', text: 'Bad', icon: 'error' });
  });

  it('showSuccessMessage shows a success popup titled "Success"', () => {
    showSuccessMessage('Saved');
    expect(lastCall()).toEqual({ title: 'Success', text: 'Saved', icon: 'success' });
  });

  it('a custom title replaces the default one', () => {
    showErrorMessage('Bad', 'Oops');
    expect(lastCall().title).toBe('Oops');
    showInfoMessage('FYI', 'Note');
    expect(lastCall()).toEqual({ title: 'Note', text: 'FYI', icon: 'info' });
  });

  it('showMessage shows a plain popup with an empty title', () => {
    showMessage('Hello');
    expect(lastCall()).toEqual({ title: '', text: 'Hello' });
  });

  it('a missing message shows an empty popup text', () => {
    showErrorMessage(undefined);
    expect(lastCall().text).toBeUndefined();
  });

  it('showWarningMessage and showQustionMessage pass the buttons through', () => {
    showWarningMessage('Sure?', true, 'Yes', 'No');
    expect(lastCall()).toEqual({
      title: 'Warning',
      text: 'Sure?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No',
    });
    showQustionMessage('Sure?', false, 'Yes', 'No', 'Q');
    expect(lastCall()).toEqual({
      title: 'Q',
      text: 'Sure?',
      icon: 'question',
      showCancelButton: false,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No',
    });
  });

  it('showConfirmationMessage asks to delete by default', () => {
    showConfirmationMessage();
    expect(lastCall()).toEqual(
      jasmine.objectContaining({
        title: 'Are you sure you want to delete the record?',
        text: 'You will not be able to recover this file!',
        confirmButtonText: 'Delete',
        showCancelButton: true,
      }),
    );
  });

  it('showInfoMessageWithConfirmation defaults the confirm button to OK', () => {
    showInfoMessageWithConfirmation('T', '<b>x</b>', true);
    expect(lastCall()).toEqual(
      jasmine.objectContaining({ title: 'T', html: '<b>x</b>', showCancelButton: true, confirmButtonText: 'OK' }),
    );
  });

  it('showDeletedSuccessfully has a default message', () => {
    showDeletedSuccessfully();
    expect(lastCall()).toEqual({ title: 'Deleted!', text: 'Your record has been deleted.', icon: 'success' });
  });
});
