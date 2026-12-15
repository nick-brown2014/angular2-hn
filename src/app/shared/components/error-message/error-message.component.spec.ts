import { TestBed } from '@angular/core/testing';

import { ErrorMessageComponent } from './error-message.component';

describe('ErrorMessageComponent', () => {
  it('renders the supplied failure message and explains how to load the page offline', () => {
    TestBed.configureTestingModule({ declarations: [ErrorMessageComponent] });
    const fixture = TestBed.createComponent(ErrorMessageComponent);
    fixture.componentInstance.message = 'Could not load stories.';
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.strong').textContent).toBe('Could not load stories.');
    expect(fixture.nativeElement.textContent).toContain('visit this page with a network connection');
  });
});
