import { TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../../testing/app-testing';
import { patientAppointmentManagementComponent } from './patientAppointmentManagement.component';

describe('patientAppointmentManagementComponent', () => {
  it('hosts the child route inside a card', async () => {
    await TestBed.configureTestingModule({
      imports: [patientAppointmentManagementComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(patientAppointmentManagementComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('mat-card.cardWithShadow')).not.toBeNull();
    expect(host.querySelector('router-outlet')).not.toBeNull();
  });
});
