import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppCustomersComponent } from './customers.component';

describe('AppCustomersComponent', () => {
  let component: AppCustomersComponent;
  let fixture: ComponentFixture<AppCustomersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppCustomersComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppCustomersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
