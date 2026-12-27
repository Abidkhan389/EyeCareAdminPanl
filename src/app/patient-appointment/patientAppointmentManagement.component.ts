import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ActivatedRoute, RouterOutlet } from '@angular/router';

import { MatCardModule } from '@angular/material/card';
@Component({
    selector: 'app-patientAppointmentManagement',
    templateUrl: './patientAppointmentManagement.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterOutlet, MatCardModule]
})
export class patientAppointmentManagementComponent {
  title = new BehaviorSubject<string>('PatientAppointment');

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      // if (data['title']) {
      //   this.title.next(data['title']); // Dynamically update title from route data
      // }
    });
  }
}
