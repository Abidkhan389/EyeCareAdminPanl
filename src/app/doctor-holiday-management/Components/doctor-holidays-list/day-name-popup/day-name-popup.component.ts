
import { Component, Inject, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';

import { MatButtonModule } from '@angular/material/button';
@Component({
    selector: 'app-day-name-popup',
    imports: [MatButtonModule, MatDialogModule],
    templateUrl: './day-name-popup.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './day-name-popup.component.scss'
})
export class DayNamePopupComponent  implements OnInit{
  fullWeeks: number = 0;
  remainingDays: string[] = [];
  constructor(
    public dialogRef: MatDialogRef<DayNamePopupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { days: string[] }
  ) {}
  ngOnInit(): void {
    if (this.data.days.length >= 7) {
      this.fullWeeks = Math.floor(this.data.days.length / 7); // Calculate full weeks
      this.remainingDays = this.data.days.slice(this.fullWeeks * 7); // Remaining days
    } else {
      this.remainingDays = this.data.days;
    }
  }

  close(): void {
    this.dialogRef.close();
  }

}
