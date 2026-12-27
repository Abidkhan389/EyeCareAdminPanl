import { TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2';

import { ConfirmationService } from './confirmation.service';

describe('ConfirmationService', () => {
  let service: ConfirmationService;
  let fire: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ConfirmationService);
    fire = spyOn(Swal, 'fire').and.resolveTo({ isConfirmed: true, isDenied: false, isDismissed: false });
  });

  it('confirmDelete() asks with the revert warning and the default texts', async () => {
    const result = await service.confirmDelete();
    expect(fire).toHaveBeenCalledWith({
      title: 'Are you sure want to Delete?',
      text: 'You will not be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Delete!',
      cancelButtonText: "No, Don't Delete",
    });
    expect(result.isConfirmed).toBeTrue();
  });

  it('confirmDelete() takes custom texts', async () => {
    await service.confirmDelete('Remove?', 'Remove', 'Keep');
    expect(fire.calls.mostRecent().args[0]).toEqual(
      jasmine.objectContaining({ title: 'Remove?', confirmButtonText: 'Remove', cancelButtonText: 'Keep' }),
    );
  });

  it('confirm() is a neutral question without the revert warning', async () => {
    await service.confirm('Switch?', 'It can be switched back');
    expect(fire).toHaveBeenCalledWith({
      title: 'Switch?',
      text: 'It can be switched back',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'Cancel',
    });
  });
});
