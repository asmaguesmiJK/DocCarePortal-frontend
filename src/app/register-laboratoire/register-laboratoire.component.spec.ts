import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegisterLaboratoireComponent } from './register-laboratoire.component';

describe('RegisterLaboratoireComponent', () => {
  let component: RegisterLaboratoireComponent;
  let fixture: ComponentFixture<RegisterLaboratoireComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [RegisterLaboratoireComponent]
    });
    fixture = TestBed.createComponent(RegisterLaboratoireComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
