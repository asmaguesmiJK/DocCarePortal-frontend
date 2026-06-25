import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PatientMedicalProfileComponent } from './patient-medical-profile.component';

describe('PatientMedicalProfileComponent', () => {
  let component: PatientMedicalProfileComponent;
  let fixture: ComponentFixture<PatientMedicalProfileComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PatientMedicalProfileComponent]
    });
    fixture = TestBed.createComponent(PatientMedicalProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
