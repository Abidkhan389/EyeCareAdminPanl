import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppTopCardsComponentComponent } from './top-cards-component.component';

describe('AppTopCardsComponentComponent', () => {
  let component: AppTopCardsComponentComponent;
  let fixture: ComponentFixture<AppTopCardsComponentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppTopCardsComponentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppTopCardsComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
