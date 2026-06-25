import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PharmacieDetailComponent } from './pharmacie-detail.component';

describe('PharmacieDetailComponent', () => {
  let component: PharmacieDetailComponent;
  let fixture: ComponentFixture<PharmacieDetailComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [PharmacieDetailComponent]
    });
    fixture = TestBed.createComponent(PharmacieDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
