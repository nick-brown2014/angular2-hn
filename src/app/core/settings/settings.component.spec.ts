import { TestBed } from '@angular/core/testing';

import { SettingsService } from '../../shared/services/settings.service';
import { SettingsComponent } from './settings.component';

describe('SettingsComponent', () => {
  let settingsService: jasmine.SpyObj<SettingsService>;
  let panel: HTMLElement;

  beforeEach(async () => {
    settingsService = jasmine.createSpyObj('SettingsService', [
      'toggleSettings', 'toggleOpenLinksInNewTab', 'setTheme', 'setFont', 'setSpacing'
    ]);
    settingsService.settings = {
      showSettings: true,
      openLinkInNewTab: true,
      theme: 'night',
      titleFontSize: '18',
      listSpacing: '3'
    };
    await TestBed.configureTestingModule({
      declarations: [SettingsComponent],
      providers: [{ provide: SettingsService, useValue: settingsService }]
    }).compileComponents();

    const fixture = TestBed.createComponent(SettingsComponent);
    fixture.detectChanges();
    panel = fixture.nativeElement;
  });

  it('reflects the current saved preferences in its controls', () => {
    const checkbox = panel.querySelector<HTMLInputElement>('[type="checkbox"]');
    const nightOption = panel.querySelector<HTMLInputElement>('[value="night"]');
    const [font, spacing] = Array.from(panel.querySelectorAll<HTMLInputElement>('[type="number"]'));

    expect(checkbox.checked).toBe(true);
    expect(nightOption.checked).toBe(true);
    expect(font.value).toBe('18');
    expect(spacing.value).toBe('3');
  });

  it('forwards preference changes to the settings service', () => {
    panel.querySelector<HTMLInputElement>('[type="checkbox"]').click();
    panel.querySelector<HTMLInputElement>('[value="amoledblack"]').click();
    const [font, spacing] = Array.from(panel.querySelectorAll<HTMLInputElement>('[type="number"]'));
    font.value = '20';
    font.dispatchEvent(new KeyboardEvent('keyup'));
    spacing.value = '5';
    spacing.dispatchEvent(new KeyboardEvent('keyup'));

    expect(settingsService.toggleOpenLinksInNewTab).toHaveBeenCalled();
    expect(settingsService.setTheme).toHaveBeenCalledWith('amoledblack');
    expect(settingsService.setFont).toHaveBeenCalledWith('20');
    expect(settingsService.setSpacing).toHaveBeenCalledWith('5');
  });

  it('asks the service to close the settings panel', () => {
    panel.querySelector<HTMLElement>('.close').click();

    expect(settingsService.toggleSettings).toHaveBeenCalled();
  });
});
