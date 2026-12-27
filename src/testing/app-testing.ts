import { EnvironmentProviders, Provider } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { provideOAuthClient } from 'angular-oauth2-oidc';
import { provideTablerIcons } from 'angular-tabler-icons';
import * as TablerIcons from 'angular-tabler-icons/icons';
import { EMPTY, of } from 'rxjs';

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
 * The app's runtime providers (see app.config.ts) with the network and routing replaced by
 * test doubles: HttpClient never leaves the process (HttpTestingController catches requests),
 * the router has no routes, and dialog data/ref are empty stand-ins. Components are standalone,
 * so each one brings its own template imports; only these app-wide providers are needed.
 *
 * Pass `dialogData` for components that read MAT_DIALOG_DATA in ngOnInit.
 */
export function provideAppTesting(dialogData: unknown = {}): (Provider | EnvironmentProviders)[] {
  return [
    provideHttpClient(),
    provideHttpClientTesting(),
    provideRouter([]),
    provideOAuthClient(),
    provideNativeDateAdapter(),
    { provide: MAT_DATE_LOCALE, useValue: 'en-GB' },
    provideTablerIcons(TablerIcons),
    provideTranslateService({ fallbackLang: 'en', lang: 'en' }),
    { provide: MAT_DIALOG_DATA, useValue: dialogData },
    { provide: MatDialogRef, useValue: matDialogRefStub },
  ];
}
