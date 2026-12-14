import { TestBed } from '@angular/core/testing';

import { SalesReturnListService } from './sales-return-list.service';

describe('SalesReturnListService', () => {
  let service: SalesReturnListService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SalesReturnListService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
