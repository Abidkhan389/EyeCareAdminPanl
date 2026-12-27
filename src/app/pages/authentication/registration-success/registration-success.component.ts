import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MaterialModule } from 'src/app/material.module';

@Component({
    selector: 'app-registration-success',
    imports: [RouterModule, MaterialModule],
    templateUrl: './registration-success.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './registration-success.component.scss'
})
export class RegistrationSuccessComponent {}
