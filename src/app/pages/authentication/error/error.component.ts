import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { MatButtonModule } from '@angular/material/button';
@Component({
    selector: 'app-error',
    imports: [MatButtonModule, RouterLink],
    templateUrl: './error.component.html'
})
export class AppErrorComponent {}
