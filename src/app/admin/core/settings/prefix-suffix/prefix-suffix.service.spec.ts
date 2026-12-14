import { TestBed } from '@angular/core/testing';

import { PrefixSuffixService } from './prefix-suffix.service';

describe('PrefixSuffixService', () => {
  let service: PrefixSuffixService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PrefixSuffixService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
