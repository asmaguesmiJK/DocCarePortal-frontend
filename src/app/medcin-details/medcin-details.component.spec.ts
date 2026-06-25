import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MedcinDetailsComponent } from './medcin-details.component';

describe('MedcinDetailsComponent', () => {
  let component: MedcinDetailsComponent;
  let fixture: ComponentFixture<MedcinDetailsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MedcinDetailsComponent]
    });
    fixture = TestBed.createComponent(MedcinDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
