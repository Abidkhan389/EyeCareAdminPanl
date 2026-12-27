import { Component, DestroyRef, OnInit, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { TranslateDirective, TranslatePipe } from '@ngx-translate/core';

import { AddressServiceService as AddressService, Country, State } from '../../services/address-service.service';

@Component({
  selector: 'app-address',
  templateUrl: './address.component.html',
  styleUrl: './address.component.scss',
  imports: [ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule, TranslatePipe, TranslateDirective],
})
export class AddressComponent implements OnInit {
  private readonly addressService = inject(AddressService);
  private readonly destroyRef = inject(DestroyRef);

  /** The parent's form; this component adds the address controls to it. */
  readonly form = input.required<FormGroup>();

  protected readonly countries = signal<Country[]>([]);
  protected readonly states = signal<State[]>([]);
  protected readonly selectedCountry = signal<string | null>(null);
  protected readonly useStateDropdown = signal(false);
  /** Bumped on every status change of the form, so the OnPush template re-checks the error messages. */
  private readonly formStatus = signal<string | null>(null);

  /** True when the named control has a validation error (re-evaluated when the form changes). */
  protected isInvalid(name: string): boolean {
    this.formStatus();
    return this.form().get(name)?.invalid ?? false;
  }

  ngOnInit(): void {
    const form = this.form();
    form.addControl('address', new FormControl('', Validators.required));
    form.addControl('city', new FormControl('', Validators.required));
    form.addControl('state', new FormControl('', Validators.required));
    form.addControl('postalCode', new FormControl('', [Validators.pattern('[A-Za-z0-9]{3,10}')]));
    form.addControl('country', new FormControl('', Validators.required));
    form.addControl('geoLocation', new FormControl(''));
    form.addControl('notes', new FormControl(''));

    this.countries.set(this.addressService.getCountries());

    this.formStatus.set(form.status);
    form.statusChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((status) => this.formStatus.set(status));

    form
      .get('country')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((selectedCountry: string | null) => {
        this.selectedCountry.set(selectedCountry);

        // USA and Canada have a state/province list; every other country gets a free-text field.
        if (selectedCountry === 'USA' || selectedCountry === 'CAN') {
          this.useStateDropdown.set(true);
          this.states.set(this.addressService.getStates(selectedCountry));
        } else {
          this.useStateDropdown.set(false);
          form.get('state')?.setValue('');
        }
      });
  }
}
