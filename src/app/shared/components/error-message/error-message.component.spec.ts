import { TestBed } from '@angular/core/testing';

import { ErrorMessageComponent } from './error-message.component';

describe('ErrorMessageComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ declarations: [ErrorMessageComponent] }).compileComponents();
  });

  it('renders the supplied message and offline guidance', () => {
    const fixture = TestBed.createComponent(ErrorMessageComponent);
    fixture.componentInstance.message = 'Could not load news stories.';
    fixture.detectChanges();
    const errorSection: HTMLElement = fixture.nativeElement.querySelector('.error-section');

    expect(errorSection.querySelector('.strong').textContent).toBe('Could not load news stories.');
    expect(errorSection.textContent).toContain('visit this page with a network connection');
  });
});
