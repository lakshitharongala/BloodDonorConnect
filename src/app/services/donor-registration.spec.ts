import { TestBed } from '@angular/core/testing';
import { DonorRegistration } from './donor-registration';

describe('DonorRegistration', () => {
  let service: DonorRegistration;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DonorRegistration);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
