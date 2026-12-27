import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatCardModule } from '@angular/material/card';

/** Frame around the medicine pages: a card holding the routed child. */
@Component({
  selector: 'app-medicineManagement',
  templateUrl: './medicineManagement.component.html',
  imports: [RouterOutlet, MatCardModule],
})
export class medicineManagementComponent {}
