import { TestBed } from '@angular/core/testing';
import { MyProjects } from './myProjects';

describe('MyProjects', () => {
  let service: MyProjects;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MyProjects);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
