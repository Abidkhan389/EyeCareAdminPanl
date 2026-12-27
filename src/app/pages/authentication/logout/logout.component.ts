import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { AuthService } from 'src/app/auth/services/auth.service';

@Component({
    selector: 'app-logout',
    imports: [],
    templateUrl: './logout.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './logout.component.scss'
})
export class LogoutComponent implements OnInit {
  constructor(private authService: AuthService) {}
  ngOnInit(): void {
    this.authService.logout();
  }
}
