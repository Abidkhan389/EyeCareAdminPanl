import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

/** Shows every day of a long holiday as whole weeks plus the days left over. */
@Component({
  selector: 'app-day-name-popup',
  imports: [MatButtonModule, MatDialogModule],
  templateUrl: './day-name-popup.component.html',
  styleUrl: './day-name-popup.component.scss',
})
export class DayNamePopupComponent {
  readonly dialogRef = inject(MatDialogRef<DayNamePopupComponent>);
  readonly data = inject<{ days: string[] }>(MAT_DIALOG_DATA);

  readonly fullWeeks = this.data.days.length >= 7 ? Math.floor(this.data.days.length / 7) : 0;
  readonly remainingDays = this.data.days.slice(this.fullWeeks * 7);

  close(): void {
    this.dialogRef.close();
  }
}

