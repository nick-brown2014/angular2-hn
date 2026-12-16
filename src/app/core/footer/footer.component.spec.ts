import { TestBed } from '@angular/core/testing';

import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ declarations: [FooterComponent] }).compileComponents();
  });

  it('renders the project credit and links to GitHub', () => {
    const fixture = TestBed.createComponent(FooterComponent);
    fixture.detectChanges();
    const footer: HTMLElement = fixture.nativeElement.querySelector('#footer');
    const link = footer.querySelector('a');

    expect(footer.textContent).toContain('Show this project some');
    expect(link.textContent).toBe('GitHub');
    expect(link.getAttribute('href')).toBe('https://github.com/hdjirdeh/angular2-hn');
    expect(link.target).toBe('_blank');
    expect(link.rel).toBe('noopener');
  });
});
