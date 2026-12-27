import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';

import { ALERT_TYPE } from '../models/alert';
import { AlertError, AlertService } from './alert.service';

describe('AlertService', () => {
  let service: AlertService;
  let open: jasmine.Spy;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AlertService);
    open = spyOn(service.notification, 'open');
  });

  const config = () => open.calls.mostRecent().args[2];

  it('shows an error alert in the danger style at the top for 3 seconds', () => {
    service.alert('Nope', ALERT_TYPE.ERROR);
    expect(open).toHaveBeenCalledWith('Nope', 'Close', jasmine.any(Object));
    expect(config()).toEqual({ duration: 3000, panelClass: ['alert', 'alert-danger'], verticalPosition: 'top' });
  });

  it('picks the style of each alert type', () => {
    service.alert('a', ALERT_TYPE.SUCCESS);
    expect(config().panelClass).toEqual(['alert', 'alert-success']);
    service.alert('a', ALERT_TYPE.WARNING);
    expect(config().panelClass).toEqual(['alert', 'alert-warning']);
    service.alert('a', ALERT_TYPE.PRIMARY);
    expect(config().panelClass).toEqual(['alert', 'alert-primary']);
  });

  it('uses the given action label instead of "Close"', () => {
    service.alert('a', ALERT_TYPE.PRIMARY, 'Undo');
    expect(open.calls.mostRecent().args[1]).toBe('Undo');
  });

  it('catchError re-throws the HTTP status and message with a timestamp', (done) => {
    const response = new HttpErrorResponse({ status: 500, statusText: 'Server Error', url: '/x' });
    service.catchError(response).subscribe({
      error: (error: AlertError) => {
        expect(error.code).toBe(500);
        expect(error.message).toBe(response.message);
        expect(error.originalError).toBe(response);
        expect(new Date(error.timestamp).getTime()).not.toBeNaN();
        done();
      },
    });
  });

  it('catchError prefers the message the caller passes', (done) => {
    const response = new HttpErrorResponse({ status: 404 });
    service.catchError(response, 'Not here').subscribe({
      error: (error: AlertError) => {
        expect(error.message).toBe('Not here');
        done();
      },
    });
  });

  it('catchError uses the browser error text for client-side errors', (done) => {
    const response = new HttpErrorResponse({ status: 0, error: new ErrorEvent('network', { message: 'offline' }) });
    service.catchError(response).subscribe({
      error: (error: AlertError) => {
        expect(error.code).toBe(100);
        expect(error.message).toBe('offline');
        done();
      },
    });
  });
});
