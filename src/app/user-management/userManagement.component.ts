import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-userManagement',
  templateUrl: './userManagement.component.html',
  imports: [RouterOutlet, MatCardModule],
})
export class userManagementComponent {}
