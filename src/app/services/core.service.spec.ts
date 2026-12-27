import { TestBed } from '@angular/core/testing';

import { defaults } from '../config';
import { CoreService } from './core.service';

describe('CoreService', () => {
  let service: CoreService;
  const html = () => document.documentElement.classList;

  beforeEach(() => {
    html().remove('dark-theme', 'light-theme');
    TestBed.configureTestingModule({});
    service = TestBed.inject(CoreService);
  });
  afterEach(() => html().remove('dark-theme', 'light-theme'));

  it('starts with the default settings and the light theme class on <html>', () => {
    expect(service.options()).toEqual(defaults);
    expect(html().contains('light-theme')).toBeTrue();
    expect(html().contains('dark-theme')).toBeFalse();
  });

  it('update() changes only the given settings', () => {
    service.update({ horizontal: true, activeTheme: 'green_theme' });
    expect(service.options().horizontal).toBeTrue();
    expect(service.options().activeTheme).toBe('green_theme');
    expect(service.options().boxed).toBe(defaults.boxed);
  });

  it('does not change the shared defaults object', () => {
    service.update({ horizontal: true });
    expect(defaults.horizontal).toBeFalse();
  });

  it('switching the theme moves the class on <html>', () => {
    service.update({ theme: 'dark' });
    expect(html().contains('dark-theme')).toBeTrue();
    expect(html().contains('light-theme')).toBeFalse();

    service.update({ theme: 'light' });
    expect(html().contains('light-theme')).toBeTrue();
  });

  it('toggleTheme() flips between light and dark', () => {
    service.toggleTheme();
    expect(service.options().theme).toBe('dark');
    expect(html().contains('dark-theme')).toBeTrue();
    service.toggleTheme();
    expect(service.options().theme).toBe('light');
  });

  it('keeps the language', () => {
    service.setLanguage('ar');
    expect(service.getLanguage()).toBe('ar');
  });
});
