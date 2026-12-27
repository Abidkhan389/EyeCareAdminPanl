import {
  Component,
  Output,
  EventEmitter,
  ViewEncapsulation,
  signal,
  ChangeDetectionStrategy
} from '@angular/core';
import { AppSettings } from 'src/app/config';
import { CoreService } from 'src/app/services/core.service';
import { TablerIconComponent } from 'angular-tabler-icons';
import { FormsModule } from '@angular/forms';
import { NgScrollbar } from 'ngx-scrollbar';

import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
@Component({
    selector: 'app-customizer',
    imports: [
        FormsModule,
        MatButtonModule,
        MatTooltipModule,
        MatButtonToggleModule,
        TablerIconComponent,
        NgScrollbar
    ],
    templateUrl: './customizer.component.html',
    styleUrls: ['./customizer.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    encapsulation: ViewEncapsulation.None
})
export class CustomizerComponent {
  @Output() optionsChange = new EventEmitter<AppSettings>();
  hideSingleSelectionIndicator = signal(true);
  constructor(private settings: CoreService) {}
  options = this.settings.getOptions();

  setDark() {
    this.optionsChange.emit(this.options);
  }

  setColor() {
    this.optionsChange.emit(this.options);
  }

  setDir() {
    this.optionsChange.emit(this.options);
  }

  setSidebar() {
    this.optionsChange.emit(this.options);
  }
}
