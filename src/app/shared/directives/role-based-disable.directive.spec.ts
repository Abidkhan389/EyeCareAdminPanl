import { NgControl } from "@angular/forms";
import { RoleBasedDisableDirective } from './role-based-disable.directive';

describe('RoleBasedDisableDirective', () => {
  it('should create an instance', () => {
    const directive = new RoleBasedDisableDirective(null as unknown as NgControl);
    expect(directive).toBeTruthy();
  });
});
