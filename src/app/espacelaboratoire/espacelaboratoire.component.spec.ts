import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EspacelaboratoireComponent } from './espacelaboratoire.component';

describe('EspacelaboratoireComponent', () => {
  let component: EspacelaboratoireComponent;
  let fixture: ComponentFixture<EspacelaboratoireComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [EspacelaboratoireComponent]
    });
    fixture = TestBed.createComponent(EspacelaboratoireComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
