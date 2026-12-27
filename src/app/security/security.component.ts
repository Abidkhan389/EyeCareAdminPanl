import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Component({
    selector: 'app-security',
    templateUrl: './security.component.html',
    styleUrl: './security.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class SecurityComponent {
  @Input() title = new BehaviorSubject<string>('Settings');
}
