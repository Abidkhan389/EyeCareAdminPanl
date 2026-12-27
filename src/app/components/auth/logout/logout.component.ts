import { Component, ChangeDetectionStrategy } from '@angular/core';
import { AuthService } from 'src/app/auth/services/auth.service';

@Component({
    selector: 'app-llogout',
    templateUrl: './logout.component.html',
    styleUrl: './logout.component.css',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class LogoutComponent {
  constructor(private readonly authService: AuthService) {
    this.authService.logout();
  }
}
