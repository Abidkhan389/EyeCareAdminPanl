import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-medicineTypeManagement',
    templateUrl: './medicineTypeManagement.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class medicineTypeManagementComponent {
  title = new BehaviorSubject<string>('MedicineType');

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    // this.route.data.subscribe((data) => {
    //   if (data['title']) {
    //     this.title.next(data['title']); // Dynamically update title from route data
    //   }
    // });
  }
}
