import {
  Component,
  OnInit,
  Input,
  ChangeDetectionStrategy
} from '@angular/core';
import { Router } from '@angular/router';
import { NavService } from '../../../../../services/nav.service';
import { NgClass } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

import { MatListModule } from '@angular/material/list';
@Component({
    selector: 'app-horizontal-nav-item',
    imports: [
        MatIconModule,
        MatListModule,
        NgClass
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    templateUrl: './nav-item.component.html'
})
export class AppHorizontalNavItemComponent implements OnInit {
  @Input() depth: any;
  @Input() item: any;

  constructor(public navService: NavService, public router: Router) {
    if (this.depth === undefined) {
      this.depth = 0;
    }
  }

  ngOnInit() { }
  onItemSelected(item: any) {
    if (!item.children || !item.children.length) {
      this.router.navigate([item.route]);
    }
  }
}
