import { TestBed } from '@angular/core/testing';

import { provideAppTesting } from '../../../../../testing/app-testing';
import { SidebarComponent } from './sidebar.component';

describe('SidebarComponent', () => {
  function create(showToggle?: boolean) {
    TestBed.configureTestingModule({ imports: [SidebarComponent], providers: [...provideAppTesting()] });
    const fixture = TestBed.createComponent(SidebarComponent);
    if (showToggle !== undefined) fixture.componentRef.setInput('showToggle', showToggle);
    fixture.detectChanges();
    return fixture;
  }

  it('shows the close link by default and emits toggleMobileNav when it is clicked', () => {
    const fixture = create();
    let toggled = 0;
    fixture.componentInstance.toggleMobileNav.subscribe(() => toggled++);

    const link = (fixture.nativeElement as HTMLElement).querySelector('a.icon-40') as HTMLElement;
    link.click();

    expect(toggled).toBe(1);
  });

  it('hides the close link when showToggle is false', () => {
    const fixture = create(false);
    expect((fixture.nativeElement as HTMLElement).querySelector('a.icon-40')).toBeNull();
  });
});
