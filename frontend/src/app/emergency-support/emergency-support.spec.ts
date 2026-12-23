import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EmergencySupport } from './emergency-support';

describe('EmergencySupport', () => {
  let component: EmergencySupport;
  let fixture: ComponentFixture<EmergencySupport>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmergencySupport],
    }).compileComponents();

    fixture = TestBed.createComponent(EmergencySupport);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
