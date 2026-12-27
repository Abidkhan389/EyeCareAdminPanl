import { TestBed } from '@angular/core/testing';

import { provideAppTesting } from 'src/testing/app-testing';
import { DayNamePopupComponent } from './day-name-popup.component';

describe('DayNamePopupComponent', () => {
  // The dialog is opened with `{ days: string[] }`, so the data has to be supplied.
  const create = async (days: string[]) => {
    await TestBed.configureTestingModule({
      imports: [DayNamePopupComponent],
      providers: [...provideAppTesting({ days })],
    }).compileComponents();
    const fixture = TestBed.createComponent(DayNamePopupComponent);
    fixture.detectChanges();
    return fixture.componentInstance;
  };

  it('should create', async () => {
    expect(await create(['Mon', 'Tue'])).toBeTruthy();
  });

  it('lists every day when fewer than a full week is given', async () => {
    const component = await create(['Mon', 'Tue', 'Wed']);
    expect(component.fullWeeks).toBe(0);
    expect(component.remainingDays).toEqual(['Mon', 'Tue', 'Wed']);
  });

  it('splits a long selection into full weeks plus the remaining days', async () => {
    const days = Array.from({ length: 16 }, (_, i) => `Day ${i + 1}`);
    const component = await create(days);
    expect(component.fullWeeks).toBe(2);
    expect(component.remainingDays).toEqual(['Day 15', 'Day 16']);
  });
});
