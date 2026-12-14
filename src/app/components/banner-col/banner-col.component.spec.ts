import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BannerColComponent } from './banner-col.component';

describe('BannerColComponent', () => {
  let component: BannerColComponent;
  let fixture: ComponentFixture<BannerColComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BannerColComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BannerColComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
