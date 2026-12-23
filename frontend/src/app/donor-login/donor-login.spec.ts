import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DonorLogin } from './donor-login';

describe('DonorLogin', () => {
  let component: DonorLogin;
  let fixture: ComponentFixture<DonorLogin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DonorLogin],
    }).compileComponents();

    fixture = TestBed.createComponent(DonorLogin);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
