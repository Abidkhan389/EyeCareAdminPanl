import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';

import { ConfirmDeleteModalComponent } from '../components/confirm-delete-modal/confirm-delete-modal.component';
import { ConfirmDeleteResponseType } from '../models/confirmDeleteResponseType';
import { ModalService } from './modal.service';

@Component({ selector: 'app-dummy', template: '' })
class DummyComponent {}

describe('ModalService', () => {
  let service: ModalService;
  let dialog: jasmine.SpyObj<MatDialog>;

  beforeEach(() => {
    dialog = jasmine.createSpyObj<MatDialog>('MatDialog', ['open', 'closeAll']);
    TestBed.configureTestingModule({ providers: [{ provide: MatDialog, useValue: dialog }] });
    service = TestBed.inject(ModalService);
  });

  it('open() defaults to a 90% x 95% dialog and passes the data on', () => {
    service.open(DummyComponent, { id: 3 });
    expect(dialog.open).toHaveBeenCalledWith(DummyComponent, {
      width: '90%',
      height: '95%',
      data: { id: 3 },
      disableClose: undefined,
      closeOnNavigation: undefined,
    });
  });

  it('open() honours size and backdrop arguments', () => {
    service.open(DummyComponent, undefined, '400px', '300px', true);
    expect(dialog.open).toHaveBeenCalledWith(DummyComponent, {
      width: '400px',
      height: '300px',
      data: undefined,
      disableClose: true,
      closeOnNavigation: true,
    });
  });

  it('close() closes every dialog', () => {
    service.close();
    expect(dialog.closeAll).toHaveBeenCalled();
  });

  it('confirmDelete() opens the confirmation dialog with the texts and answers what it closes with', () => {
    const ref = { afterClosed: () => of(ConfirmDeleteResponseType.CONFIRMED) } as unknown as MatDialogRef<ConfirmDeleteModalComponent>;
    dialog.open.and.returnValue(ref);

    let answer: ConfirmDeleteResponseType | undefined;
    service.confirmDelete('Delete it?', 'Yes', 'No').subscribe((value) => (answer = value));

    expect(dialog.open).toHaveBeenCalledWith(ConfirmDeleteModalComponent, {
      width: '400px',
      data: { message: 'Delete it?', confirmLabel: 'Yes', cancelLabel: 'No' },
    });
    expect(answer).toBe(ConfirmDeleteResponseType.CONFIRMED);
  });

  it('confirmAction() fills in default texts', () => {
    dialog.open.and.returnValue({ afterClosed: () => of(ConfirmDeleteResponseType.CANCELED) } as unknown as MatDialogRef<ConfirmDeleteModalComponent>);
    service.confirmAction().subscribe();
    expect(dialog.open.calls.mostRecent().args[1]).toEqual({
      width: '400px',
      data: { message: 'Are you sure?', confirmLabel: 'Ok', cancelLabel: 'Cancel' },
    });
  });
});
