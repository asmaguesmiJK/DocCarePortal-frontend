import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ImageMedicalComponent } from './image-medical.component';

describe('ImageMedicalComponent', () => {
  let component: ImageMedicalComponent;
  let fixture: ComponentFixture<ImageMedicalComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ImageMedicalComponent]
    });
    fixture = TestBed.createComponent(ImageMedicalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
