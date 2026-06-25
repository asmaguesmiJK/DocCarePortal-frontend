import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UploadResultatLaboComponentComponent } from './upload-resultat-labo-component.component';

describe('UploadResultatLaboComponentComponent', () => {
  let component: UploadResultatLaboComponentComponent;
  let fixture: ComponentFixture<UploadResultatLaboComponentComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [UploadResultatLaboComponentComponent]
    });
    fixture = TestBed.createComponent(UploadResultatLaboComponentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
