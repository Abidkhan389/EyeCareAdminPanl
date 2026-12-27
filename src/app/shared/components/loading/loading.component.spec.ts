import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoadingService } from '../../services/loading.service';
import { LoadingComponent } from './loading.component';

describe('LoadingComponent', () => {
  let fixture: ComponentFixture<LoadingComponent>;
  let loading: LoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [LoadingComponent] });
    loading = TestBed.inject(LoadingService);
    fixture = TestBed.createComponent(LoadingComponent);
    fixture.detectChanges();
  });

  const overlay = () => (fixture.nativeElement as HTMLElement).querySelector('.spinner-overlay');

  it('shows no spinner while nothing is loading', () => {
    expect(overlay()).toBeNull();
  });

  it('shows the spinner when the service says loading and removes it again', () => {
    loading.show();
    fixture.detectChanges();
    expect(overlay()).not.toBeNull();
    expect((fixture.nativeElement as HTMLElement).querySelector('.spinner')).not.toBeNull();

    loading.hide();
    fixture.detectChanges();
    expect(overlay()).toBeNull();
  });
});
