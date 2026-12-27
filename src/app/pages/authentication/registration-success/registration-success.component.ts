import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
@Component({
    selector: 'app-registration-success',
    imports: [MatButtonModule, RouterLink],
    templateUrl: './registration-success.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './registration-success.component.scss'
})
export class RegistrationSuccessComponent {}
