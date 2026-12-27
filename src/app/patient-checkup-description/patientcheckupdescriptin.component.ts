import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { RouterOutlet } from '@angular/router';

/** Card that hosts the prescription list and the view page. */
@Component({
  selector: 'app-patientcheckupdescriptin',
  templateUrl: './patientcheckupdescriptin.component.html',
  imports: [RouterOutlet, MatCardModule],
})
export class PatientcheckupdescriptinComponent {}
