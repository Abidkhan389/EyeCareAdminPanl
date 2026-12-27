
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { PatientAppointmentService } from 'src/app/patient-appointment/Services/patient-appointment.service';
import { PatientCheckUpDescriptionService } from '../../Services/patient-check-up-description.service';
import { finalize } from 'rxjs';
import { ResultMessages } from 'src/app/_common/constant';
import { showErrorMessage } from 'src/app/_common/messages';

import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
@Component({
    selector: 'app-viewpatientcheckup-description',
    imports: [MatCardModule, MatProgressSpinnerModule],
    templateUrl: './viewpatientcheckup-description.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './viewpatientcheckup-description.component.scss'
})
export class ViewpatientcheckupDescriptionComponent {
loading:boolean= true;
  patientAppointmentCheckUpDescription:any
  
constructor(
    private route: ActivatedRoute,
    private patientCheckUpDescriptionService: PatientCheckUpDescriptionService,
  ) {
    
  }
  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      const id = params['id']; // Get employee ID from the route
      this.GetPatiencheckupDescription(id);
    });
  }
  GetPatiencheckupDescription(id: any) {
     this.loading = true;
     let model = Object.assign({});
     model.id = id
     this.patientCheckUpDescriptionService.GetPatientDescriptionByIdForShowHistroy(model).pipe(
       finalize(() => {
         this.loading = false;
       }))
       .subscribe(result => {
         if (result) {
          this.patientAppointmentCheckUpDescription= result.data; 
         }
       },
         error => {
           showErrorMessage(ResultMessages.serverError);
         });
 
   }

}
