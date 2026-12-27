import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, RouterOutlet } from '@angular/router';
import { MaterialModule } from 'src/app/material.module';
import { BehaviorSubject } from 'rxjs';

@Component({
    selector: 'app-doctor-availability-management',
    templateUrl: './doctor-availability-management.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MaterialModule, RouterOutlet]
})
export class DoctorAvailabilityManagementComponent {
title = new BehaviorSubject<string>('DoctorAvailability');

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      if (data['title']) {
        this.title.next(data['title']); // Dynamically update title from route data
      }
    });
  }
}
