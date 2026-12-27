import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
@Component({
    selector: 'app-maintenance',
    imports: [MatButtonModule, RouterLink],
    templateUrl: './maintenance.component.html'
})
export class AppMaintenanceComponent {}
