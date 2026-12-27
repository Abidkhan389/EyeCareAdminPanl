import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { medicineManagementComponent } from './medicineManagement.component';

describe('medicineManagementComponent', () => {
  it('wraps the routed page in a card', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(medicineManagementComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('mat-card.cardWithShadow')).not.toBeNull();
    expect(element.querySelector('router-outlet')).not.toBeNull();
  });
});
