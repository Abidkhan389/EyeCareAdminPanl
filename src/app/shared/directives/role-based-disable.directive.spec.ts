import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { RoleBasedDisableDirective } from './role-based-disable.directive';

@Component({
  imports: [ReactiveFormsModule, RoleBasedDisableDirective],
  template: `
    <form [formGroup]="form">
      <input
        formControlName="doctorId"
        [appRoleBasedDisable]="['Admin', 'SuperAdmin']"
        [currentUserRoles]="roles()"
        [loggedInDoctorId]="doctorId()"
      />
    </form>
  `,
})
class HostComponent {
  readonly form = new FormGroup({ doctorId: new FormControl<string | number | null>(null) });
  readonly roles = signal<string[]>([]);
  readonly doctorId = signal<string | number | null>(null);
}

describe('RoleBasedDisableDirective', () => {
  function create(roles: string[], doctorId: string | number | null = null): ComponentFixture<HostComponent> {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.roles.set(roles);
    fixture.componentInstance.doctorId.set(doctorId);
    fixture.detectChanges();
    return fixture;
  }

  it('leaves the control enabled for an allowed role', () => {
    const { form } = create(['Admin']).componentInstance;
    expect(form.controls.doctorId.enabled).toBeTrue();
    expect(form.controls.doctorId.value).toBeNull();
  });

  it('enables a control that was disabled when the user is allowed', () => {
    TestBed.configureTestingModule({ imports: [HostComponent] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.componentInstance.form.controls.doctorId.disable();
    fixture.componentInstance.roles.set(['SuperAdmin']);
    fixture.detectChanges();
    expect(fixture.componentInstance.form.controls.doctorId.enabled).toBeTrue();
  });

  it('disables the control and pre-selects the logged-in doctor for any other role', () => {
    const { form } = create(['Doctor'], 'doc-7').componentInstance;
    expect(form.controls.doctorId.disabled).toBeTrue();
    expect(form.controls.doctorId.value).toBe('doc-7');
  });

  it('disables the control without touching its value when there is no doctor id', () => {
    const { form } = create(['Receptionist']).componentInstance;
    expect(form.controls.doctorId.disabled).toBeTrue();
    expect(form.controls.doctorId.value).toBeNull();
  });

  it('does nothing on an element without a form control', () => {
    @Component({
      imports: [RoleBasedDisableDirective],
      template: '<input [appRoleBasedDisable]="[]" />',
    })
    class NoControlHost {}
    const fixture = TestBed.configureTestingModule({ imports: [NoControlHost] }).createComponent(NoControlHost);
    expect(() => fixture.detectChanges()).not.toThrow();
  });
});
