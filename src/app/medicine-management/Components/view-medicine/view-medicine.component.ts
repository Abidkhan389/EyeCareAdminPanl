import { Component, ChangeDetectionStrategy } from '@angular/core';
import { finalize } from 'rxjs';
import { ResultMessages } from 'src/app/_common/constant';
import { showErrorMessage } from 'src/app/_common/messages';
import { MedicinesService } from '../../Services/medicines.service';
import { ActivatedRoute } from '@angular/router';
import { NgStyle, DatePipe } from '@angular/common';

import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
@Component({
    selector: 'app-view-medicine',
    imports: [
        MatCardModule,
        MatProgressSpinnerModule,
        NgStyle,
        DatePipe,
    ],
    templateUrl: './view-medicine.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './view-medicine.component.scss'
})
export class ViewMedicineComponent {
  loading:boolean= true;
  medicineDetail:any
  
constructor(
    private route: ActivatedRoute,
    private medicineService:MedicinesService,
  ) {
    
  }
  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      const id = params['id']; // Get employee ID from the route
      this.GetMedicine(id);
    });
  }

  GetMedicine(id:any) {
     this.loading = true;
     let model = Object.assign({});
     model.id = id;
   
     this.medicineService.getMedicineById(model).pipe(
       finalize(() => {
         this.loading = false; // ✅ Ensures `loading` is reset when the API call completes
       })
     )
     .subscribe(
       (result: any) => { // ✅ Explicitly define type as 'any' to avoid TS7006
         if (result) {
          this.medicineDetail=result.data;
         }
       },
       (error: any) => { // ✅ Explicitly define type as 'any' to avoid TS7006
         showErrorMessage(ResultMessages.serverError);
       }
     );
   }
   isExpiringSoon(date: string | null): boolean {
    if (!date) return false;
  
    const expiryDate = new Date(date);
    const currentDate = new Date();
  
    // Reset time to 00:00:00 for accurate day comparison
    expiryDate.setHours(0, 0, 0, 0);
    currentDate.setHours(0, 0, 0, 0);
  
    // Calculate the difference in days
    const timeDifference = expiryDate.getTime() - currentDate.getTime();
    const differenceInDays = Math.ceil(timeDifference / (1000 * 60 * 60 * 24));
  
    // Mark red if expiry is today, in the past, or within 5 days
    return differenceInDays <= 1;
  }
}
