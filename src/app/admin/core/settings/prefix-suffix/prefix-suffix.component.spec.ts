import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PrefixSuffixComponent } from './prefix-suffix.component';

describe('PrefixSuffixComponent', () => {
  let component: PrefixSuffixComponent;
  let fixture: ComponentFixture<PrefixSuffixComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PrefixSuffixComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PrefixSuffixComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
