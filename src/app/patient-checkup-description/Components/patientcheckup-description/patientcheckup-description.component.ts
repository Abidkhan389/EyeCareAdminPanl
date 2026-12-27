import { SelectionModel } from '@angular/cdk/collections';
import { NgClass, DatePipe } from '@angular/common';
import { Component, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatPaginator, PageEvent, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, Sort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { NgbModal, NgbModalOptions, NgbCollapse } from '@ng-bootstrap/ng-bootstrap';
import { Table } from 'src/app/interfaces/ITable';
import { Messages } from 'src/app/shared/Validators/validation-messages';
import { PatientCheckUpDescriptionService } from '../../Services/patient-check-up-description.service';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router, ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';
import { ResultMessages } from 'src/app/_common/constant';
import { showSuccessMessage, showErrorMessage } from 'src/app/_common/messages';
import { AddEditPatientAppointmentComponent } from 'src/app/patient-appointment/Components/patient-appointment-list/add-edit-patient-appointment/add-edit-patient-appointment.component';
import { PatientAppointmentService } from 'src/app/patient-appointment/Services/patient-appointment.service';
import { ConfirmationService } from 'src/app/shared/services/confirmation.service';
import { Patterns } from 'src/app/shared/Validators/patterns';
import { NoWhitespaceValidator } from 'src/app/shared/Validators/validators';
import { AddEditPatientCheckupDescriptionComponent } from './add-edit-patient-checkup-description/add-edit-patient-checkup-description.component';
import jsPDF from 'jspdf';

import html2canvas from 'html2canvas';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatProgressBarModule } from '@angular/material/progress-bar';
@Component({
    selector: 'app-patientcheckup-description',
    imports: [
        MatFormFieldModule,
        MatInputModule,
        MatIconModule,
        MatButtonModule,
        MatTableModule,
        MatSortModule,
        MatPaginatorModule,
        MatTooltipModule,
        MatSlideToggleModule,
        MatDatepickerModule,
        MatProgressBarModule,
        ReactiveFormsModule,
        NgbCollapse,
        NgClass,
        DatePipe,
    ],
    templateUrl: './patientcheckup-description.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './patientcheckup-description.component.scss'
})
export class PatientcheckupDescriptionComponent {
 form: FormGroup;
  loading:boolean= true;
  patientcheckupHistoryList:any;
  patientcheckupHistory: any[] = [];
  modalOptions: NgbModalOptions = {};
  selectedRows = new SelectionModel<any>(true, []);
  dataSource !: MatTableDataSource<any>;
  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  displayedColumns: string[] = ['sn.', 'status','doctorName','firstName','lastName','cnic','city','phoneNumber','appointmentDate','actions'];

  pageSize = 5;
  currentPage = 1;
  noData: boolean = false;
  CurrentMedicineTypeId: any;
  pageSizeOptions: number[] = [5, 10, 25, 100];
  tableParams: Table;
  @ViewChild('myTable') table: any;
  isCollapsed: boolean = true;
  count: number = 0;
  validationMessages = Messages.validation_messages;
  maxDate: any;
  patientAppointmentCheckUpDescription:any;
  selectedSearchFilterDate:any;
  constructor(private patientCheckUpDescriptionService: PatientCheckUpDescriptionService,private patientAppointmentService:PatientAppointmentService, private dilog: MatDialog, private fb: FormBuilder,private modalService: NgbModal,
        protected router: Router,private route: ActivatedRoute,private message: MatSnackBar,private confirmationService: ConfirmationService){
      this.tableParams = { start: 0, limit: 5, sort: '', order: 'ASC', search: null };
    }
    ngOnInit(): void {
      this.maxDate = new Date(new Date().setMonth(new Date().getMonth() + 1)); // one month ahead

      this.validateForm();
      this.fetchAllPatientAppointmentCheckUpHistory();
    }
    validateForm(){
      this.form = this.fb.group({
        firstName: ['', [NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(50)]],
        lastName: ['', [NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(50)]],
        city: ['', [NoWhitespaceValidator, Validators.pattern(Patterns.titleRegex), Validators.maxLength(50)]],
        cnic: ['', [NoWhitespaceValidator,  Validators.maxLength(50)]],
        phoneNumber: ['', [NoWhitespaceValidator, Validators.pattern(Patterns.Num), Validators.maxLength(50)]],
        appoitmentDate: ['', [NoWhitespaceValidator]]
      });
    }
    updateStatus(event: any, patientAppointment: any) {
      this.loading = true;
      
      let model = {
        id: patientAppointment.prescriptionId,
        status: event ? 1 : 0
      };
    
      this.patientCheckUpDescriptionService.activeInActive(model)
        .pipe(
          finalize(() => {
            this.loading = false;  // Ensure loading false after API completes
          })
        )
        .subscribe(
          data => {
            if (data.success) {
              showSuccessMessage(data.message);
              patientAppointment.status = event;
            } else {
              showErrorMessage(data.message);
              patientAppointment.status = !event;
            }
          },
          error => {
            patientAppointment.status = event ? 0 : 1;
            showErrorMessage(ResultMessages.serverError);
          }
        );
    }
    
    // On Advance Search Submit
    onSubmit() {
      this.tableParams.start = 0;
      this.fetchAllPatientAppointmentCheckUpHistory();
    }
     //Sorting on Coloum With MatSort
     onSort(sort: Sort) {
      this.tableParams.sort = sort.active;
      this.tableParams.order = sort.direction;
      this.tableParams.start = 0;
      this.fetchAllPatientAppointmentCheckUpHistory();
    }
     //Reset Form Values on Advance Search
     resetTable() {
      this.form.reset(); // Reset the entire form
      this.fetchAllPatientAppointmentCheckUpHistory();
    }
    
    onPaginate(pageEvent: PageEvent) {
      this.tableParams.limit = pageEvent.pageSize
      this.tableParams.start = pageEvent.pageIndex * pageEvent.pageSize
      this.fetchAllPatientAppointmentCheckUpHistory()
    }
    fetchAllPatientAppointmentCheckUpHistory(){
      this.handleDateTimeSelection();
      this.loading = true;
      Object.assign(this.tableParams, this.form.value);
      this.patientCheckUpDescriptionService.getAllByProc(this.tableParams).subscribe({
        next: (response) => {
          this.count = response.data.totalCount;
          this.dataSource = response.data.dataList;
          if (this.count == 0) {
            this.noData = true;
          }
          else{
            this.noData = false;

          }
          this.dataSource.sort = this.sort;
          this.loading = false;
        },
        error: (err) => {
          this.loading = false;
          this.showErrorMessage('Failed to load patient Appointment data.');
        },
      });
    }
    showErrorMessage(failMessage:string) {
      this.message.open(failMessage, 'Retry', {
        duration: 5000, // Duration in milliseconds
        horizontalPosition: 'center',
        verticalPosition: 'bottom', // or 'top'
        panelClass: ['error-snackbar'] // Optional: for custom styling
      });
    }
  
    AddEdit(patient?: any)
     {
      const dialogref = this.dilog.open(AddEditPatientCheckupDescriptionComponent, {
        disableClose: true,
        autoFocus: false,
        width: '60%',
        data: {
          prescriptionObj: patient,
        },
      })
      dialogref.afterClosed().subscribe({
        next: (value) => {
          if (value) {
            this.fetchAllPatientAppointmentCheckUpHistory();
          }
        },
      });
     }
  
    viewPatientAppointment(id: any): void {
      this.router.navigate(['view', id], { relativeTo: this.route });
    }
    handleDateTimeSelection() {
      const control = this.form.get("appoitmentDate");
      if (!control) return;
    
      const value = control.value;
    
      if (!value) {
        // Patch null if no date selected
        this.form.patchValue({ appoitmentDate: null });
        return;
      }
    
      const selectedDate = new Date(value);
    
      if (isNaN(selectedDate.getTime())) {
        this.form.patchValue({ appoitmentDate: null });
        return;
      }
    
      // Adjust for time zone by getting UTC equivalent
      selectedDate.setMinutes(selectedDate.getMinutes() - selectedDate.getTimezoneOffset());
    
      // Format the date to ISO without the time (just date)
      const isoDate = selectedDate.toISOString().split('T')[0]; // Get only the date portion (YYYY-MM-DD)
    
      // Patch the formatted date into the form
      this.form.patchValue({ appoitmentDate: isoDate });
    }
    

    printPatientCheckUpDescription(content:any,id:any){
        this.loading = true;
        let model = Object.assign({});
        model.id = id
        this.patientCheckUpDescriptionService.GetPatientDescriptionByIdForShowHistroy(model).pipe(
          finalize(() => {
            this.loading = false;
          }))
          .subscribe(result => {
            if (result) {
              this.patientAppointmentCheckUpDescription = result.data;
              this.openDetailModal(content);
            }
          },
            error => {
              showErrorMessage(ResultMessages.serverError);
            });
      }

        openDetailModal(content:any) {
          this.modalOptions.backdrop = 'static';
          this.modalOptions.keyboard = false;
          this.modalOptions.size = 'lg';
          this.modalOptions.centered = true;
          this.modalService.open(content, this.modalOptions);
        }
     
        trackByIndex(index: number, item: any): number {
          return index;
        }

        onPrint() {
          const printContents = document.getElementById('print');
          if (!printContents) {
            console.error('Print element not found!');
            return;
          }
        
          const originalContents = document.body.innerHTML;
        
          document.body.innerHTML = `
            <div id="print">
              ${printContents.innerHTML}
            </div>
          `;
        
          window.print();
        
          document.body.innerHTML = originalContents;
          window.location.reload(); // Restore Angular app
        }
}
