import { TestBed } from '@angular/core/testing';
import { DonorLogin } from './donor-login';

describe('DonorLogin', () => {
  let service: DonorLogin;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DonorLogin);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
