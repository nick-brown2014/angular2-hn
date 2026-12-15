import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { By } from '@angular/platform-browser';

import { Settings } from '../../shared/models/settings';
import { SettingsService } from '../../shared/services/settings.service';
import { SettingsComponent } from '../settings/settings.component';
import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  let fixture: ComponentFixture<HeaderComponent>;
  let settings: Settings;
  let toggleSettings: jasmine.Spy;

  beforeEach(() => {
    settings = { theme: 'default', showSettings: false, openLinkInNewTab: false, titleFontSize: '16', listSpacing: '0' };
    toggleSettings = jasmine.createSpy('toggleSettings').and.callFake(() => { settings.showSettings = !settings.showSettings; });
    TestBed.configureTestingModule({
      declarations: [HeaderComponent, SettingsComponent],
      imports: [RouterTestingModule],
      providers: [{ provide: SettingsService, useValue: { settings, toggleSettings } }]
    });
    fixture = TestBed.createComponent(HeaderComponent);
    fixture.detectChanges();
  });

  it('shows and hides the settings panel when the gear is clicked', () => {
    expect(fixture.nativeElement.querySelector('app-settings')).toBeNull();
    const gear: HTMLImageElement = fixture.nativeElement.querySelector('img[alt="Settings"]');
    gear.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-settings h1').textContent).toBe('Settings');

    gear.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-settings')).toBeNull();
    expect(toggleSettings.calls.count()).toBe(2);
  });

  it('links to each feed and scrolls to the top on selection', () => {
    const scroll = spyOn(window, 'scrollTo');
    const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('a'));
    expect(links.map(link => link.getAttribute('href'))).toEqual(['/news/1', '/newest/1', '/show/1', '/ask/1', '/jobs/1']);

    fixture.debugElement.query(By.css('.home-link')).triggerEventHandler('click', new MouseEvent('click', { ctrlKey: true }));
    expect(scroll).toHaveBeenCalledWith(0, 0);
  });
});
