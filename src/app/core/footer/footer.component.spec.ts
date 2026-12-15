import { TestBed } from '@angular/core/testing';

import { FooterComponent } from './footer.component';

describe('FooterComponent', () => {
  it('links to the project repository in a separate tab without opener access', () => {
    TestBed.configureTestingModule({ declarations: [FooterComponent] });
    const fixture = TestBed.createComponent(FooterComponent);
    fixture.detectChanges();

    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('#footer a');
    expect(link.textContent).toBe('GitHub');
    expect(link.href).toBe('https://github.com/hdjirdeh/angular2-hn');
    expect(link.target).toBe('_blank');
    expect(link.relList.contains('noopener')).toBe(true);
  });
});
