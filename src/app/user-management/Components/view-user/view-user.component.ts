
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UserManagementService } from '../../Services/user-management.service';
import { finalize } from 'rxjs';
import { ResultMessages } from 'src/app/_common/constant';
import { showErrorMessage } from 'src/app/_common/messages';
import { ROLES } from 'src/app/shared/models/ROLES';

import { MatCardModule } from '@angular/material/card';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
@Component({
    selector: 'app-view-user',
    imports: [MatCardModule, MatSlideToggleModule, MatProgressSpinnerModule],
    templateUrl: './view-user.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './view-user.component.scss'
})
export class ViewUserComponent {
  isDoctor=false;
loading:boolean= true;
  userForView:any
  
constructor(
    private route: ActivatedRoute,
    private userManagementService:UserManagementService,
  ) {
    
  }
  ngOnInit(): void {
      this.route.params.subscribe((params) => {
        const id = params['id']; // Get employee ID from the route
        this.GetUserById(id);
      });
    }
  
   GetUserById(id:any) {
       this.loading = true;
       const model = { id: id }; // ✅ Directly create object
       this.userManagementService.getUserById(model)
         .pipe(finalize(() => (this.loading = false))) // ✅ Ensure loading is reset
         .subscribe({
           next: (result: any) => { // ✅ Explicitly define type (Consider using an interface)
             if (result.success) {
              // ✅ Moved inside `if` block
               if(result.data.roleName == ROLES.Doctor)
               {
                this.isDoctor=true;
               }
               this.userForView=result.data;
     
             } else {
               showErrorMessage(result.message);
             }
           },
           error: (error: any) => { // ✅ Explicitly define type
             console.error("Error fetching user:", error);
             showErrorMessage(ResultMessages.serverError);
           }
         });
     }
     
}
