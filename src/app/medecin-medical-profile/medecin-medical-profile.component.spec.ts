import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MedecinMedicalProfileComponent } from './medecin-medical-profile.component';

describe('MedecinMedicalProfileComponent', () => {
  let component: MedecinMedicalProfileComponent;
  let fixture: ComponentFixture<MedecinMedicalProfileComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MedecinMedicalProfileComponent]
    });
    fixture = TestBed.createComponent(MedecinMedicalProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
