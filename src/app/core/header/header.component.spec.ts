import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { SettingsService } from '../../shared/services/settings.service';
import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  let fixture: ComponentFixture<HeaderComponent>;
  let settingsService: jasmine.SpyObj<SettingsService>;

  beforeEach(async () => {
    settingsService = jasmine.createSpyObj('SettingsService', ['toggleSettings']);
    settingsService.settings = {
      showSettings: false,
      openLinkInNewTab: false,
      theme: 'default',
      titleFontSize: '16',
      listSpacing: '0'
    };
    await TestBed.configureTestingModule({
      declarations: [HeaderComponent],
      imports: [RouterTestingModule],
      providers: [{ provide: SettingsService, useValue: settingsService }],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(HeaderComponent);
    fixture.detectChanges();
  });

  it('links to the first page of each feed', () => {
    const header: HTMLElement = fixture.nativeElement;
    expect(header.querySelector('.home-link').getAttribute('href')).toBe('/news/1');
    const links = Array.from(header.querySelectorAll('.header-nav a'));
    expect(links.map(link => [link.textContent.trim(), link.getAttribute('href')])).toEqual([
      ['new', '/newest/1'],
      ['show', '/show/1'],
      ['ask', '/ask/1'],
      ['jobs', '/jobs/1']
    ]);
  });

  it('shows the settings panel when the setting is enabled', () => {
    const header: HTMLElement = fixture.nativeElement;
    expect(header.querySelector('app-settings')).toBeNull();

    settingsService.toggleSettings.and.callFake(() => { settingsService.settings.showSettings = true; });
    header.querySelector<HTMLImageElement>('img.settings').click();
    fixture.detectChanges();

    expect(settingsService.toggleSettings).toHaveBeenCalled();
    expect(header.querySelector('app-settings')).not.toBeNull();
  });
});
