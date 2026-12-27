import { Component, ViewEncapsulation, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TablerIconComponent } from 'angular-tabler-icons';
import { NgScrollbar } from 'ngx-scrollbar';

import { AppSettings } from '../../../../config';
import { CoreService } from '../../../../services/core.service';

/** The settings drawer: every choice goes straight into `CoreService`, which the layout reads. */
@Component({
  selector: 'app-customizer',
  imports: [FormsModule, MatButtonModule, MatTooltipModule, MatButtonToggleModule, TablerIconComponent, NgScrollbar],
  templateUrl: './customizer.component.html',
  styleUrls: ['./customizer.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class CustomizerComponent {
  private readonly settings = inject(CoreService);

  protected readonly hideSingleSelectionIndicator = signal(true);
  protected readonly options = this.settings.options;

  protected update(changes: Partial<AppSettings>): void {
    this.settings.update(changes);
  }
}
