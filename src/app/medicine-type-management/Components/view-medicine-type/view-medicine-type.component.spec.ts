import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import Swal from 'sweetalert2/dist/sweetalert2.js';

import { provideAppTesting } from '../../../../testing/app-testing';
import { APIPaths } from '../../../_common/constant';
import { ViewMedicineTypeComponent } from './view-medicine-type.component';

describe('ViewMedicineTypeComponent', () => {
  let params: BehaviorSubject<Record<string, string>>;
  let http: HttpTestingController;
  let fire: jasmine.Spy;

  const create = () => {
    params = new BehaviorSubject<Record<string, string>>({ id: 'id-1' });
    TestBed.configureTestingModule({
      imports: [ViewMedicineTypeComponent],
      providers: [...provideAppTesting(), { provide: ActivatedRoute, useValue: { params } }],
    });
    http = TestBed.inject(HttpTestingController);
    fire = spyOn(Swal, 'fire').and.resolveTo({} as never);
    const fixture = TestBed.createComponent(ViewMedicineTypeComponent);
    fixture.detectChanges();
    return fixture;
  };
  const request = () => http.expectOne((r) => r.url === APIPaths.getMedicineTypeById);

  afterEach(() => http.verify());

  it('should create and ask for the record named in the route', () => {
    const fixture = create();
    const req = request();
    expect(req.request.params.get('Id')).toBe('id-1');
    expect(fixture.componentInstance.loading()).toBeTrue();
    expect(fixture.nativeElement.querySelector('mat-spinner')).not.toBeNull();
    req.flush({ success: true, message: '', data: { typeName: 'Tablet', medicinePotency: [] } });
  });

  it('shows the name and the potencies of the loaded record', () => {
    const fixture = create();
    request().flush({ success: true, message: '', data: { typeName: 'Tablet', medicinePotency: ['5 mg', '10 mg'] } });
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Tablet');
    expect(text).toContain('5 mg,10 mg');
    expect(fixture.nativeElement.querySelector('mat-spinner')).toBeNull();
  });

  it('shows N/A and an error popup when the record is not found', () => {
    const fixture = create();
    request().flush({ success: false, message: 'MedicineType not found', data: null });
    fixture.detectChanges();

    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'MedicineType not found', icon: 'error' }));
    expect((fixture.nativeElement.textContent as string).match(/N\/A/g)?.length).toBe(2);
    expect(fixture.componentInstance.loading()).toBeFalse();
  });

  it('shows "Internal Server Error" when the request fails', () => {
    const fixture = create();
    request().flush('x', { status: 500, statusText: 'Server Error' });
    expect(fire).toHaveBeenCalledWith(jasmine.objectContaining({ text: 'Internal Server Error' }));
    expect(fixture.componentInstance.loading()).toBeFalse();
  });

  it('loads the new record when the route id changes', () => {
    const fixture = create();
    request().flush({ success: true, message: '', data: { typeName: 'Tablet', medicinePotency: [] } });

    params.next({ id: 'id-2' });
    const req = request();
    expect(req.request.params.get('Id')).toBe('id-2');
    req.flush({ success: true, message: '', data: { typeName: 'Syrup', medicinePotency: [] } });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Syrup');
  });
});
