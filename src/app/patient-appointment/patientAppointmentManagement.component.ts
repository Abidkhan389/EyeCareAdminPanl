import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { RouterOutlet } from '@angular/router';

/** Card that hosts the appointment list and the view page. */
@Component({
  selector: 'app-patientAppointmentManagement',
  templateUrl: './patientAppointmentManagement.component.html',
  imports: [RouterOutlet, MatCardModule],
})
export class patientAppointmentManagementComponent {}
