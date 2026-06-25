import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegisterAssuranceComponent } from './register-assurance.component';

describe('RegisterAssuranceComponent', () => {
  let component: RegisterAssuranceComponent;
  let fixture: ComponentFixture<RegisterAssuranceComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [RegisterAssuranceComponent]
    });
    fixture = TestBed.createComponent(RegisterAssuranceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
