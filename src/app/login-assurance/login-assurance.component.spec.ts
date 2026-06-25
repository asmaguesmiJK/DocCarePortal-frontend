import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoginAssuranceComponent } from './login-assurance.component';

describe('LoginAssuranceComponent', () => {
  let component: LoginAssuranceComponent;
  let fixture: ComponentFixture<LoginAssuranceComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [LoginAssuranceComponent]
    });
    fixture = TestBed.createComponent(LoginAssuranceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
