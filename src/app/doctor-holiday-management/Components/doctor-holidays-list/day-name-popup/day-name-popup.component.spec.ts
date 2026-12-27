import { TestBed } from '@angular/core/testing';
import { MatDialogRef } from '@angular/material/dialog';

import { provideAppTesting } from 'src/testing/app-testing';
import { DayNamePopupComponent } from './day-name-popup.component';

describe('DayNamePopupComponent', () => {
  const close = jasmine.createSpy('close');

  // The dialog is opened with `{ days: string[] }`, so the data has to be supplied.
  const create = async (days: string[]) => {
    await TestBed.configureTestingModule({
      imports: [DayNamePopupComponent],
      providers: [...provideAppTesting({ days }), { provide: MatDialogRef, useValue: { close } }],
    }).compileComponents();
    const fixture = TestBed.createComponent(DayNamePopupComponent);
    fixture.detectChanges();
    return fixture;
  };
  const text = (f: { nativeElement: HTMLElement }) => f.nativeElement.textContent?.replace(/\s+/g, ' ') ?? '';

  beforeEach(() => close.calls.reset());

  it('should create', async () => {
    expect((await create(['Mon', 'Tue'])).componentInstance).toBeTruthy();
  });

  it('lists every day when fewer than a full week is given', async () => {
    const fixture = await create(['Mon', 'Tue', 'Wed']);
    expect(fixture.componentInstance.fullWeeks).toBe(0);
    expect(fixture.componentInstance.remainingDays).toEqual(['Mon', 'Tue', 'Wed']);
    expect(text(fixture)).toContain('All Holidays');
    expect(text(fixture)).toContain('Remaining Days: Mon, Tue, Wed');
    expect(text(fixture)).not.toContain('Week(s)');
  });

  it('splits a long selection into full weeks plus the remaining days', async () => {
    const days = Array.from({ length: 16 }, (_, i) => `Day ${i + 1}`);
    const fixture = await create(days);
    expect(fixture.componentInstance.fullWeeks).toBe(2);
    expect(fixture.componentInstance.remainingDays).toEqual(['Day 15', 'Day 16']);
    expect(text(fixture)).toContain('2 Week(s)');
    expect(text(fixture)).toContain('Remaining Days: Day 15, Day 16');
  });

  it('shows no "Remaining Days" line for exact weeks', async () => {
    const fixture = await create(Array.from({ length: 14 }, (_, i) => `D${i}`));
    expect(text(fixture)).toContain('2 Week(s)');
    expect(text(fixture)).not.toContain('Remaining Days');
  });

  it('the Close button closes the dialog', async () => {
    const fixture = await create(['Mon']);
    fixture.nativeElement.querySelector('button').click();
    expect(close).toHaveBeenCalled();
  });
});
