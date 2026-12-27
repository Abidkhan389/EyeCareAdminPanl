import { Directive, OnInit, inject, input } from '@angular/core';
import { NgControl } from '@angular/forms';

/**
 * Disables a form control unless the signed-in user has one of the allowed roles.
 * A user without them (a doctor) also gets `loggedInDoctorId` pre-selected.
 *
 * `<mat-select formControlName="doctorId" [appRoleBasedDisable]="['Admin']"
 *   [currentUserRoles]="roles" [loggedInDoctorId]="id">`
 */
@Directive({
  selector: '[appRoleBasedDisable]',
})
export class RoleBasedDisableDirective implements OnInit {
  private readonly ngControl = inject(NgControl, { optional: true, self: true });

  /** Roles that may change the control, e.g. `['Admin', 'SuperAdmin']`. */
  readonly allowedRoles = input<string[]>([], { alias: 'appRoleBasedDisable' });
  /** Roles of the signed-in user. */
  readonly currentUserRoles = input<string[]>([]);
  /** The doctor to pre-select for users who are not allowed to choose. */
  readonly loggedInDoctorId = input<string | number | null | undefined>(null);

  ngOnInit(): void {
    const control = this.ngControl?.control;
    if (!control) return;

    const currentRoles = this.currentUserRoles();
    const isAllowed = this.allowedRoles().some((role) => currentRoles.includes(role));

    if (!isAllowed) {
      const doctorId = this.loggedInDoctorId();
      if (doctorId) {
        control.setValue(doctorId);
      }
      control.disable();
    } else {
      control.enable();
    }
  }
}
