import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, RouterOutlet } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
@Component({
    selector: 'app-patientcheckupdescriptin',
    templateUrl: './patientcheckupdescriptin.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RouterOutlet, MatCardModule]
})
export class PatientcheckupdescriptinComponent {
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
