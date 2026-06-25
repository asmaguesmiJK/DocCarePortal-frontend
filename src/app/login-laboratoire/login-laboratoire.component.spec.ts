import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoginLaboratoireComponent } from './login-laboratoire.component';

describe('LoginLaboratoireComponent', () => {
  let component: LoginLaboratoireComponent;
  let fixture: ComponentFixture<LoginLaboratoireComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [LoginLaboratoireComponent]
    });
    fixture = TestBed.createComponent(LoginLaboratoireComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
