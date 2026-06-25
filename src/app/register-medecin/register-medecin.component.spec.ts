import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RegisterMedecinComponent } from './register-medecin.component';

describe('RegisterMedecinComponent', () => {
  let component: RegisterMedecinComponent;
  let fixture: ComponentFixture<RegisterMedecinComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [RegisterMedecinComponent]
    });
    fixture = TestBed.createComponent(RegisterMedecinComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
