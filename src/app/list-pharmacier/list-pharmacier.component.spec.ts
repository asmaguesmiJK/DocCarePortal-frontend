import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListPharmacierComponent } from './list-pharmacier.component';

describe('ListPharmacierComponent', () => {
  let component: ListPharmacierComponent;
  let fixture: ComponentFixture<ListPharmacierComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ListPharmacierComponent]
    });
    fixture = TestBed.createComponent(ListPharmacierComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
