import { Component, ViewEncapsulation, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { TablerIconComponent } from 'angular-tabler-icons';

import { PatientReportsByDoctorComponent } from '../../../../auth/patient-reports-by-doctor/patient-reports-by-doctor.component';
import { AuthService } from '../../../../auth/services/auth.service';
import { SessionService } from '../../../../core/session/session.service';
import { CoreService } from '../../../../services/core.service';
import { ROLES } from '../../../../shared/models/ROLES';
import { navItems } from '../sidebar/sidebar-data';

interface HeaderNotification {
  id: number;
  icon: string;
  color: string;
  title: string;
  time: string;
  subtitle: string;
}

interface ProfileLink {
  id: number;
  title: string;
  link: string;
  queryParams?: Record<string, string>;
  new?: boolean;
}

interface HeaderApp {
  id: number;
  icon: string;
  color: string;
  title: string;
  subtitle: string;
  link: string;
}

interface Language {
  language: string;
  code: string;
  type?: string;
  icon: string;
}

const DEFAULT_AVATAR = '/assets/images/profile/user-1.jpg';

@Component({
  selector: 'app-header',
  imports: [
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatMenuModule,
    MatToolbarModule,
    TranslatePipe,
    TablerIconComponent,
    RouterLink,
  ],
  templateUrl: './header.component.html',
  encapsulation: ViewEncapsulation.None,
})
export class HeaderComponent {
  private readonly settings = inject(CoreService);
  private readonly dialog = inject(MatDialog);
  private readonly translate = inject(TranslateService);
  private readonly authService = inject(AuthService);
  private readonly session = inject(SessionService);

  readonly showToggle = input(true);
  readonly toggleMobileNav = output<void>();
  readonly toggleMobileFilterNav = output<void>();
  readonly toggleCollapsed = output<void>();

  protected readonly options = this.settings.options;

  protected readonly isSuperAdmin = computed(() => this.session.user().roles.includes(ROLES.SuperAdmin));
  /** Admins and super admins also see the subscription and invoice links in the profile menu. */
  protected readonly isAdmin = computed(() => {
    const roles = this.session.user().roles;
    return roles.includes(ROLES.Admin) || roles.includes(ROLES.SuperAdmin);
  });

  protected readonly userDetail = computed(() => {
    const user = this.session.user();
    return {
      userFullName: `${user.firstName} ${user.lastName}`,
      userEmail: user.userName,
      userProfilePicturePath: user.profilePicture ? this.adjustProfileImgUrl(user.profilePicture) : DEFAULT_AVATAR,
    };
  });

  protected readonly selectedLanguage = signal<Language>({
    language: 'English',
    code: 'en',
    type: 'US',
    icon: '/assets/images/flag/icon-flag-en.svg',
  });

  protected readonly languages: Language[] = [
    {
      language: 'English',
      code: 'en',
      type: 'US',
      icon: '/assets/images/flag/icon-flag-en.svg',
    },
    {
      language: 'Arabic',
      code: 'ar',
      icon: '/assets/images/flag/icon-flag-es.svg',
    },
  ];

  adjustProfileImgUrl(profileImage: string): string {
    if (profileImage.includes('http') || profileImage.includes('https')) {
      return profileImage;
    }
    return `/UploadedFiles/${profileImage}`;
  }

  protected setDark(): void {
    this.settings.toggleTheme();
  }

  protected openPatientReports(): void {
    this.dialog.open(PatientReportsByDoctorComponent, {
      width: '60%',
      autoFocus: false,
      disableClose: true,
      data: {},
    });
  }

  protected openDialog(): void {
    this.dialog.open(AppSearchDialogComponent);
  }

  protected changeLanguage(lang: Language): void {
    this.translate.use(lang.code);
    this.selectedLanguage.set(lang);
  }

  protected onSignOut(profile: ProfileLink): void {
    if (profile.title === 'Sign Out') {
      this.authService.logout();
    }
  }

  protected readonly notifications: HeaderNotification[] = [
    {
      id: 1,
      icon: 'a-b-2',
      color: 'primary',
      time: '8:30 AM',
      title: 'Launch Admin',
      subtitle: 'Just see the my new admin!',
    },
    {
      id: 2,
      icon: 'calendar',
      color: 'accent',
      time: '8:21 AM',
      title: 'Event today',
      subtitle: 'Just a reminder that you have event',
    },
    {
      id: 3,
      icon: 'settings',
      color: 'warning',
      time: '8:05 AM',
      title: 'Settings',
      subtitle: 'You can customize this template',
    },
    {
      id: 4,
      icon: 'a-b-2',
      color: 'success',
      time: '7:30 AM',
      title: 'Launch Templates',
      subtitle: 'Just see the my new admin!',
    },
    {
      id: 5,
      icon: 'exclamation-circle',
      color: 'error',
      time: '7:03 AM',
      title: 'Event tomorrow',
      subtitle: 'Just a reminder that you have event',
    },
  ];

  protected readonly profiledd: ProfileLink[] = [
    {
      id: 1,
      title: 'My Profile',
      link: '/Profile',
      queryParams: { tab: 'profile' },
    },
    {
      id: 2,
      title: 'My Subscription',
      link: '/Profile',
      queryParams: { tab: 'subscription' },
    },
    {
      id: 3,
      title: 'My Invoice',
      new: true,
      link: '/Profile',
      queryParams: { tab: 'invoice' },
    },
    {
      id: 4,
      title: 'Account Settings',
      link: '/Profile',
      queryParams: { tab: 'security' },
    },
    {
      id: 5,
      title: 'Sign Out',
      link: '/authentication/logout',
    },
  ];

  protected readonly apps: HeaderApp[] = [
    {
      id: 1,
      icon: 'solar:chat-line-line-duotone',
      color: 'primary',
      title: 'Chat Application',
      subtitle: 'Messages & Emails',
      link: '/',
    },
    {
      id: 2,
      icon: 'solar:checklist-minimalistic-line-duotone',
      color: 'accent',
      title: 'Todo App',
      subtitle: 'Completed task',
      link: '/',
    },
    {
      id: 3,
      icon: 'solar:bill-list-line-duotone',
      color: 'success',
      title: 'Invoice App',
      subtitle: 'Get latest invoice',
      link: '/',
    },
    {
      id: 4,
      icon: 'solar:calendar-line-duotone',
      color: 'error',
      title: 'Calendar App',
      subtitle: 'Get Dates',
      link: '/',
    },
    {
      id: 5,
      icon: 'solar:smartphone-2-line-duotone',
      color: 'warning',
      title: 'Contact Application',
      subtitle: '2 Unsaved Contacts',
      link: '/',
    },
    {
      id: 6,
      icon: 'solar:ticket-line-duotone',
      color: 'primary',
      title: 'Tickets App',
      subtitle: 'Create new ticket',
      link: '/',
    },
    {
      id: 7,
      icon: 'solar:letter-line-duotone',
      color: 'accent',
      title: 'Email App',
      subtitle: 'Get new emails',
      link: '/',
    },
    {
      id: 8,
      icon: 'solar:book-2-line-duotone',
      color: 'warning',
      title: 'Courses',
      subtitle: 'Create new course',
      link: '/',
    },
  ];
}

@Component({
  selector: 'search-dialog',
  imports: [
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDialogModule,
    MatDividerModule,
    TablerIconComponent,
    RouterLink,
  ],
  templateUrl: 'search-dialog.component.html',
})
export class AppSearchDialogComponent {
  protected readonly searchText = signal('');
  protected readonly navItemsData = navItems.filter((navitem) => navitem.displayName);
}
