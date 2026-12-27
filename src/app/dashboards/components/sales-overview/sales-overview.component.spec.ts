import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppSalesOverviewComponent } from './sales-overview.component';

describe('AppSalesOverviewComponent', () => {
  let component: AppSalesOverviewComponent;
  let fixture: ComponentFixture<AppSalesOverviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppSalesOverviewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AppSalesOverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
