import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { provideAppTesting } from 'src/testing/app-testing';
import { DoctorAvailabilityManagementComponent } from './doctor-availability-management.component';

describe('DoctorAvailabilityManagementComponent', () => {
  it('hosts the child screens in a router outlet', async () => {
    await TestBed.configureTestingModule({
      imports: [DoctorAvailabilityManagementComponent],
      providers: [...provideAppTesting(), provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(DoctorAvailabilityManagementComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
    expect(fixture.nativeElement.querySelector('router-outlet')).not.toBeNull();
  });
});
