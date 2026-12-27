import { NgClass } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import { RouterOutlet } from '@angular/router';

import { CoreService } from '../../services/core.service';

/** Layout of the sign-in / register pages: just the router outlet inside the themed container. */
@Component({
  selector: 'app-blank',
  templateUrl: './blank.component.html',
  imports: [RouterOutlet, MatSidenavModule, NgClass],
})
export class BlankComponent {
  protected readonly options = inject(CoreService).options;
}
