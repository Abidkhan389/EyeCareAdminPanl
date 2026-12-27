import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { ActivatedRoute } from '@angular/router';

import { ResultMessages } from '../../../_common/constant';
import { showErrorMessage } from '../../../_common/messages';
import { ROLES } from '../../../shared/models/ROLES';
import { UserDetail } from '../../models/user.models';
import { UserManagementService } from '../../Services/user-management.service';

@Component({
  selector: 'app-view-user',
  imports: [MatCardModule, MatSlideToggleModule, MatProgressSpinnerModule],
  templateUrl: './view-user.component.html',
  styleUrl: './view-user.component.scss',
})
export class ViewUserComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly userManagementService = inject(UserManagementService);
  private readonly destroyRef = inject(DestroyRef);

  readonly isDoctor = signal(false);
  readonly loading = signal(true);
  readonly userForView = signal<UserDetail | null>(null);

  ngOnInit(): void {
    this.route.params.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.GetUserById(params['id']);
    });
  }

  GetUserById(id: string): void {
    this.loading.set(true);
    this.userManagementService.getUserById(id).subscribe({
      next: (result) => {
        if (result.success) {
          this.isDoctor.set(result.data.roleName === ROLES.Doctor);
          this.userForView.set(result.data);
        }
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        showErrorMessage(ResultMessages.serverError);
      },
    });
  }
}

