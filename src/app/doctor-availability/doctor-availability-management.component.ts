import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

/** Hosts the availability screens (list and view) in the router outlet. */
@Component({
  selector: 'app-doctor-availability-management',
  templateUrl: './doctor-availability-management.component.html',
  imports: [RouterOutlet],
})
export class DoctorAvailabilityManagementComponent {}
