import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import Swal from 'sweetalert2/dist/sweetalert2.js';
import { SweetAlertResult } from 'sweetalert2';

import { excelGeneratorService } from 'src/app/_common/_helper/excelGeneratorService';
import { APIPaths } from 'src/app/_common/constant';
import { SessionService } from 'src/app/core/session/session.service';
import { matDialogRefStub, provideAppTesting } from '../../../testing/app-testing';
import { PatientReportsByDoctorComponent } from './patient-reports-by-doctor.component';

describe('PatientReportsByDoctorComponent', () => {
  let component: PatientReportsByDoctorComponent;
  let fixture: ComponentFixture<PatientReportsByDoctorComponent>;
  let http: HttpTestingController;
  let popup: jasmine.Spy;
  let close: jasmine.Spy;
  let exportExcel: jasmine.Spy;

  const report = [{ doctor: { doctorId: 'd1' }, totalPatients: 1, patients: [] }];
  const reportRequest = () => http.expectOne(APIPaths.GetCheckedPatientHistoryByDoctorReport);
  const askForReport = () => {
    component.reportForm.setValue({ fromDate: new Date(2030, 0, 1), toDate: new Date(2030, 0, 31) });
    component.GetCheckedPatientHistoryByDoctorReport();
  };

  beforeEach(async () => {
    localStorage.clear();
    popup = spyOn(Swal, 'fire').and.resolveTo({} as SweetAlertResult);
    close = spyOn(matDialogRefStub, 'close');
    exportExcel = spyOn(excelGeneratorService, 'exportDoctorPatientReport').and.resolveTo();
    await TestBed.configureTestingModule({
      imports: [PatientReportsByDoctorComponent],
      providers: [...provideAppTesting()],
    }).compileComponents();
    TestBed.inject(SessionService).save({ roles: ['SuperAdmin'], email: 'a@b.co', id: '1', firstName: 'Ada', lastName: 'Khan' });
    fixture = TestBed.createComponent(PatientReportsByDoctorComponent);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });
  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('only allows dates within the last three years up to today', () => {
    const now = new Date();
    expect(component.maxDate.toDateString()).toBe(now.toDateString());
    expect(component.minDate.getFullYear()).toBe(now.getFullYear() - 3);
  });

  it('asks for the report with the dates as yyyy-MM-dd', () => {
    askForReport();
    expect(component.loading()).toBeTrue();
    const req = reportRequest();
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ fromDate: '2030-01-01', toDate: '2030-01-31' });
    req.flush({ success: true, message: '', data: report });
  });

  it('sends null dates when none were picked', () => {
    component.GetCheckedPatientHistoryByDoctorReport();
    const req = reportRequest();
    expect(req.request.body).toEqual({ fromDate: null, toDate: null });
    req.flush({ success: false, message: 'From date is required.', data: null });
  });

  it('exports the report to a file named after the signed-in user, then confirms and closes with true', async () => {
    askForReport();
    reportRequest().flush({ success: true, message: '', data: report });
    await fixture.whenStable();

    const today = new Date();
    const stamp = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    expect(exportExcel).toHaveBeenCalledOnceWith(report as never, `PatientReport_Ada Khan_${stamp}`);
    expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'success', text: 'Excel downloaded successfully' }));
    expect(close).toHaveBeenCalledWith(true);
    expect(component.loading()).toBeFalse();
  });

  it('shows the server message and creates no file when the server says no', () => {
    askForReport();
    reportRequest().flush({ success: false, message: 'User is not Authorized For Reports.', data: null });
    expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'User is not Authorized For Reports.' }));
    expect(exportExcel).not.toHaveBeenCalled();
    expect(close).not.toHaveBeenCalled();
    expect(component.loading()).toBeFalse();
  });

  it('shows an error and stays open when the file cannot be created', async () => {
    exportExcel.and.rejectWith(new Error('disk'));
    askForReport();
    reportRequest().flush({ success: true, message: '', data: report });
    await fixture.whenStable();
    expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'The Excel file could not be created.' }));
    expect(close).not.toHaveBeenCalled();
  });

  it('shows "Internal Server Error" and creates no file when the request fails', () => {
    askForReport();
    reportRequest().flush('boom', { status: 500, statusText: 'Server Error' });
    expect(popup).toHaveBeenCalledWith(jasmine.objectContaining({ icon: 'error', text: 'Internal Server Error' }));
    expect(exportExcel).not.toHaveBeenCalled();
    expect(component.loading()).toBeFalse();
  });

  it('Cancel closes the dialog without a result', () => {
    (fixture.nativeElement.querySelector('button.closeButtonMargin') as HTMLButtonElement).click();
    expect(close).toHaveBeenCalledWith();
  });

  it('the Report button submits the form', () => {
    (fixture.nativeElement.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    reportRequest().flush({ success: false, message: 'x', data: null });
  });
});
