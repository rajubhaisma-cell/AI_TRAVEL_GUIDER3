import { TestBed } from '@angular/core/testing';

import { Osm } from './osm';

describe('Osm', () => {
  let service: Osm;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Osm);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
