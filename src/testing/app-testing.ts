import { EnvironmentProviders, Provider, importProvidersFrom } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { provideOAuthClient } from 'angular-oauth2-oidc';
import { TablerIconsModule } from 'angular-tabler-icons';
import * as TablerIcons from 'angular-tabler-icons/icons';
import { EMPTY, of } from 'rxjs';

import { MaterialModule } from '../app/material.module';

/**
 * NgModules a non-standalone component's template needs (mirrors what app.config.ts
 * registers globally). Use as `imports` next to `declarations: [Component]`.
 */
export const APP_TESTING_IMPORTS = [
  FormsModule,
  ReactiveFormsModule,
  MaterialModule,
  TablerIconsModule.pick(TablerIcons),
  TranslateModule.forRoot(),
];

/** A MatDialogRef that does nothing, so dialog components can be created without a real dialog. */
export const matDialogRefStub = {
  close: () => undefined,
  afterClosed: () => of(undefined),
  afterOpened: () => of(undefined),
  beforeClosed: () => of(undefined),
  backdropClick: () => EMPTY,
  keydownEvents: () => EMPTY,
  updateSize: () => undefined,
  updatePosition: () => undefined,
  disableClose: false,
};

/**
 * The app's runtime providers with the network and routing replaced by test doubles:
 * HttpClient never leaves the process (HttpTestingController catches requests), the router
 * has no routes, and dialog data/ref are empty stand-ins.
 *
 * Pass `dialogData` for components that read MAT_DIALOG_DATA in ngOnInit.
 */
export function provideAppTesting(dialogData: unknown = {}): (Provider | EnvironmentProviders)[] {
  return [
    provideHttpClient(),
    provideHttpClientTesting(),
    provideRouter([]),
    provideNoopAnimations(),
    provideOAuthClient(),
    importProvidersFrom(...APP_TESTING_IMPORTS),
    { provide: MAT_DIALOG_DATA, useValue: dialogData },
    { provide: MatDialogRef, useValue: matDialogRefStub },
  ];
}
