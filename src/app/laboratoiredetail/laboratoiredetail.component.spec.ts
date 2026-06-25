import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LaboratoiredetailComponent } from './laboratoiredetail.component';

describe('LaboratoiredetailComponent', () => {
  let component: LaboratoiredetailComponent;
  let fixture: ComponentFixture<LaboratoiredetailComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [LaboratoiredetailComponent]
    });
    fixture = TestBed.createComponent(LaboratoiredetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
