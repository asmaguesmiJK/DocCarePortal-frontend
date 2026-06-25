import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacienProfileComponent } from './pharmacien-profile.component';

describe('PharmacienProfileComponent', () => {
  let component: PharmacienProfileComponent;
  let fixture: ComponentFixture<PharmacienProfileComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PharmacienProfileComponent]
    });
    fixture = TestBed.createComponent(PharmacienProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
