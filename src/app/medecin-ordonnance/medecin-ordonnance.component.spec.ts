import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MedecinOrdonnanceComponent } from './medecin-ordonnance.component';

describe('MedecinOrdonnanceComponent', () => {
  let component: MedecinOrdonnanceComponent;
  let fixture: ComponentFixture<MedecinOrdonnanceComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MedecinOrdonnanceComponent]
    });
    fixture = TestBed.createComponent(MedecinOrdonnanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
