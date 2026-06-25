import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RadioPatientComponent } from './radio-patient.component';

describe('RadioPatientComponent', () => {
  let component: RadioPatientComponent;
  let fixture: ComponentFixture<RadioPatientComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [RadioPatientComponent]
    });
    fixture = TestBed.createComponent(RadioPatientComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
