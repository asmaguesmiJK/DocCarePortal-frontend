import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LaboratoireProfileComponent } from './laboratoire-profile.component';

describe('LaboratoireProfileComponent', () => {
  let component: LaboratoireProfileComponent;
  let fixture: ComponentFixture<LaboratoireProfileComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [LaboratoireProfileComponent]
    });
    fixture = TestBed.createComponent(LaboratoireProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
