import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppYourPerformanceComponent } from './your-performance.component';

describe('AppYourPerformanceComponent', () => {
  let component: AppYourPerformanceComponent;
  let fixture: ComponentFixture<AppYourPerformanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppYourPerformanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppYourPerformanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
