import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoginPharmacierComponent } from './login-pharmacier.component';

describe('LoginPharmacierComponent', () => {
  let component: LoginPharmacierComponent;
  let fixture: ComponentFixture<LoginPharmacierComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [LoginPharmacierComponent]
    });
    fixture = TestBed.createComponent(LoginPharmacierComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
