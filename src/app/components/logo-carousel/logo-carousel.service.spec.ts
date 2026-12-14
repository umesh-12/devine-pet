import { TestBed } from '@angular/core/testing';

import { LogoCarouselService } from './logo-carousel.service';

describe('LogoCarouselService', () => {
  let service: LogoCarouselService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LogoCarouselService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
