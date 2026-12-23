import { TestBed } from '@angular/core/testing';
import { FindDonors } from './find-donors';

describe('FindDonors', () => {
  let service: FindDonors;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FindDonors);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
