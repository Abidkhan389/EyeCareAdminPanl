import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
@Component({
    selector: 'app-maintenance',
    imports: [MatButtonModule, RouterLink],
    changeDetection: ChangeDetectionStrategy.Eager,
    templateUrl: './maintenance.component.html'
})
export class AppMaintenanceComponent {}
