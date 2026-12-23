import { TestBed } from '@angular/core/testing';
import { DonorProfile } from './donor-profile';

describe('DonorProfile', () => {
  let service: DonorProfile;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DonorProfile);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
