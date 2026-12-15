import { TestBed } from '@angular/core/testing';

import { LoaderComponent } from './loader.component';

describe('LoaderComponent', () => {
  it('displays loading feedback while the host is waiting for data', () => {
    TestBed.configureTestingModule({ declarations: [LoaderComponent] });
    const fixture = TestBed.createComponent(LoaderComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.loader').textContent.trim()).toBe('Loading...');
  });
});
