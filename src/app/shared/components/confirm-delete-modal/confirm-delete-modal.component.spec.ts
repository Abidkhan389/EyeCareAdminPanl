import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { provideAppTesting } from '../../../../testing/app-testing';
import { ConfirmDeleteResponseType } from '../../models/confirmDeleteResponseType';
import { ConfirmDeleteData, ConfirmDeleteModalComponent } from './confirm-delete-modal.component';

describe('ConfirmDeleteModalComponent', () => {
  let close: jasmine.Spy;

  function create(data: ConfirmDeleteData): ComponentFixture<ConfirmDeleteModalComponent> {
    close = jasmine.createSpy('close');
    TestBed.configureTestingModule({
      imports: [ConfirmDeleteModalComponent],
      providers: [...provideAppTesting(), { provide: MAT_DIALOG_DATA, useValue: data }, { provide: MatDialogRef, useValue: { close } }],
    });
    const fixture = TestBed.createComponent(ConfirmDeleteModalComponent);
    fixture.detectChanges();
    return fixture;
  }

  const buttons = (fixture: ComponentFixture<ConfirmDeleteModalComponent>) =>
    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button'));

  it('shows the default texts when the caller gave none', () => {
    const fixture = create({ message: null, confirmLabel: null, cancelLabel: null });
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('You are about to delete this item. Are you sure?');
    expect(buttons(fixture).map((b) => b.textContent?.trim())).toEqual(['Cancel', 'Yes Delete Item']);
  });

  it('shows the caller\'s message and button labels', () => {
    const fixture = create({ message: 'Remove Dr Ali?', confirmLabel: 'Remove', cancelLabel: 'Keep' });
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Remove Dr Ali?');
    expect(buttons(fixture).map((b) => b.textContent?.trim())).toEqual(['Keep', 'Remove']);
  });

  it('closes with CONFIRMED when the confirm button is pressed', () => {
    const fixture = create({ message: null, confirmLabel: null, cancelLabel: null });
    buttons(fixture)[1].click();
    expect(close).toHaveBeenCalledWith(ConfirmDeleteResponseType.CONFIRMED);
  });

  it('closes with CANCELED when the cancel button is pressed', () => {
    const fixture = create({ message: null, confirmLabel: null, cancelLabel: null });
    buttons(fixture)[0].click();
    expect(close).toHaveBeenCalledWith(ConfirmDeleteResponseType.CANCELED);
  });
});
