import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

import { AppSettings, defaults } from '../config';

/**
 * The layout settings (theme, direction, sidebar mode ...) as one signal, so every component
 * that shows them re-renders when a setting changes. Also keeps the `dark-theme` / `light-theme`
 * class on `<html>` in step with the theme.
 */
@Injectable({
  providedIn: 'root',
})
export class CoreService {
  private readonly html = inject(DOCUMENT).documentElement;
  private readonly state = signal<AppSettings>({ ...defaults });

  readonly options = this.state.asReadonly();

  constructor() {
    this.applyTheme(this.state().theme);
  }

  /** Changes the given settings and leaves the others as they are. */
  update(changes: Partial<AppSettings>): void {
    const next = { ...this.state(), ...changes };
    this.state.set(next);
    if (changes.theme !== undefined) {
      this.applyTheme(next.theme);
    }
  }

  toggleTheme(): void {
    this.update({ theme: this.state().theme === 'dark' ? 'light' : 'dark' });
  }

  getLanguage(): string {
    return this.state().language;
  }

  setLanguage(language: string): void {
    this.update({ language });
  }

  private applyTheme(theme: string): void {
    const dark = theme === 'dark';
    this.html.classList.toggle('dark-theme', dark);
    this.html.classList.toggle('light-theme', !dark);
  }
}
