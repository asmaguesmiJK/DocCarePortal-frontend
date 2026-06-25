import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MedecinRendezvousComponent } from './medecin-rendezvous.component';

describe('MedecinRendezvousComponent', () => {
  let component: MedecinRendezvousComponent;
  let fixture: ComponentFixture<MedecinRendezvousComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MedecinRendezvousComponent]
    });
    fixture = TestBed.createComponent(MedecinRendezvousComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
