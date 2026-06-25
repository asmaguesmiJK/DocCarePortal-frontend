import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EspacepharmacieComponent } from './espacepharmacie.component';

describe('EspacepharmacieComponent', () => {
  let component: EspacepharmacieComponent;
  let fixture: ComponentFixture<EspacepharmacieComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EspacepharmacieComponent]
    });
    fixture = TestBed.createComponent(EspacepharmacieComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
