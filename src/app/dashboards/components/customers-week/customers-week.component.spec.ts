import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../../../../testing/app-testing';
import { AppCustomersWeekComponent } from './customers-week.component';

describe('AppCustomersWeekComponent', () => {
  let component: AppCustomersWeekComponent;
  let fixture: ComponentFixture<AppCustomersWeekComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppCustomersWeekComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(AppCustomersWeekComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
