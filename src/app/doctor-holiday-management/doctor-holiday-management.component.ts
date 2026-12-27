import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatCardModule } from '@angular/material/card';

/** Wraps the holiday screens in a card and hosts them in the router outlet. */
@Component({
  selector: 'app-doctor-holiday-management',
  templateUrl: './doctor-holiday-management.component.html',
  imports: [RouterOutlet, MatCardModule],
})
export class DoctorHolidayManagementComponent {}
