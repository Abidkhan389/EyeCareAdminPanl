import { TestBed } from '@angular/core/testing';

import { provideAppTesting } from 'src/testing/app-testing';
import { DoctorHolidayManagementComponent } from './doctor-holiday-management.component';

describe('DoctorHolidayManagementComponent', () => {
  it('wraps a router outlet in the card', async () => {
    await TestBed.configureTestingModule({
      imports: [DoctorHolidayManagementComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(DoctorHolidayManagementComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance).toBeTruthy();
    const card = fixture.nativeElement.querySelector('mat-card.cardWithShadow');
    expect(card).not.toBeNull();
    expect(card.querySelector('router-outlet')).not.toBeNull();
  });
});
