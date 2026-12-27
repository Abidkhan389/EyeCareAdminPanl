import { TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../../testing/app-testing';
import { PatientcheckupdescriptinComponent } from './patientcheckupdescriptin.component';

describe('PatientcheckupdescriptinComponent', () => {
  it('hosts the child route inside a card', async () => {
    await TestBed.configureTestingModule({
      imports: [PatientcheckupdescriptinComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(PatientcheckupdescriptinComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('mat-card.cardWithShadow')).not.toBeNull();
    expect(host.querySelector('router-outlet')).not.toBeNull();
  });
});
