import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FindDonors } from './find-donors';

describe('FindDonors', () => {
  let component: FindDonors;
  let fixture: ComponentFixture<FindDonors>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FindDonors],
    }).compileComponents();

    fixture = TestBed.createComponent(FindDonors);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
