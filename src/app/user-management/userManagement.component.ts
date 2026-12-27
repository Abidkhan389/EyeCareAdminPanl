import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-userManagement',
    templateUrl: './userManagement.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class userManagementComponent {
  title = new BehaviorSubject<string>('UserManagement');

  constructor(private route: ActivatedRoute) {}

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      if (data['title']) {
        this.title.next(data['title']); // Dynamically update title from route data
      }
    });
  }
}
