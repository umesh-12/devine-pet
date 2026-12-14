import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesReturnListComponent } from './sales-return-list.component';

describe('SalesReturnListComponent', () => {
  let component: SalesReturnListComponent;
  let fixture: ComponentFixture<SalesReturnListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SalesReturnListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesReturnListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
