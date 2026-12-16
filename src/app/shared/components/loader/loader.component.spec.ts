import { TestBed } from '@angular/core/testing';

import { LoaderComponent } from './loader.component';

describe('LoaderComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ declarations: [LoaderComponent] }).compileComponents();
  });

  it('renders loading text', () => {
    const fixture = TestBed.createComponent(LoaderComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.loading-section .loader').textContent.trim()).toBe('Loading...');
  });
});
