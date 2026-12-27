
import { Component, ChangeDetectionStrategy, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/auth/services/auth.service';
@Component({
    selector: 'app-google-callback',
    imports: [],
    templateUrl: './google-callback.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './google-callback.component.scss'
})
export class GoogleCallbackComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  ngOnInit() {
    this.auth.processGoogleLogin().subscribe({
      next: (response) => this.auth.startSession(response.data),
      error: () => this.router.navigate(['/authentication/login']),
    });
  }
}
