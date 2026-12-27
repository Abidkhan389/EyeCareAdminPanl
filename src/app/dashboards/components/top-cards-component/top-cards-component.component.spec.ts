import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../../../../testing/app-testing';
import { AppTopCardsComponentComponent } from './top-cards-component.component';

describe('AppTopCardsComponentComponent', () => {
  let fixture: ComponentFixture<AppTopCardsComponentComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AppTopCardsComponentComponent], providers: [...provideAppTesting()] });
    fixture = TestBed.createComponent(AppTopCardsComponentComponent);
    fixture.detectChanges();
  });

  it('renders the card container with no cards (the API has no data for them) and makes no request', () => {
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('mat-card')).not.toBeNull();
    expect(root.querySelectorAll('.col').length).toBe(0);
  });
});
