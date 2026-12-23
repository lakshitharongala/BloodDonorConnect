import { TestBed } from '@angular/core/testing';
import { EmergencySupport } from './emergency-support';

describe('EmergencySupport', () => {
  let service: EmergencySupport;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(EmergencySupport);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
