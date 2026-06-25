import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConfirmationrendezvousComponent } from './confirmationrendezvous.component';

describe('ConfirmationrendezvousComponent', () => {
  let component: ConfirmationrendezvousComponent;
  let fixture: ComponentFixture<ConfirmationrendezvousComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ConfirmationrendezvousComponent]
    });
    fixture = TestBed.createComponent(ConfirmationrendezvousComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
