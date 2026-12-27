import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';

/** Placeholder: there is no reset-password endpoint, so submitting just returns to the home page. */
@Component({
  selector: 'app-side-forgot-password',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatButtonModule, RouterLink],
  templateUrl: './side-forgot-password.component.html',
})
export class AppSideForgotPasswordComponent {
  private readonly router = inject(Router);

  protected readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  get f() {
    return this.form.controls;
  }

  submit(): void {
    this.router.navigate(['/']);
  }
}
