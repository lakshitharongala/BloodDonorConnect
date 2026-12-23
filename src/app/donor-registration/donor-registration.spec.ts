import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DonorRegistration } from './donor-registration';

describe('DonorRegistration', () => {
  let component: DonorRegistration;
  let fixture: ComponentFixture<DonorRegistration>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DonorRegistration],
    }).compileComponents();

    fixture = TestBed.createComponent(DonorRegistration);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
