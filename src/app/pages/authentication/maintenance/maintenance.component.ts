import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MaterialModule } from '../../../material.module';

@Component({
    selector: 'app-maintenance',
    imports: [RouterModule, MaterialModule],
    changeDetection: ChangeDetectionStrategy.Eager,
    templateUrl: './maintenance.component.html'
})
export class AppMaintenanceComponent {}
