import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MessageConsultationComponent } from './message-consultation.component';

describe('MessageConsultationComponent', () => {
  let component: MessageConsultationComponent;
  let fixture: ComponentFixture<MessageConsultationComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MessageConsultationComponent]
    });
    fixture = TestBed.createComponent(MessageConsultationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
