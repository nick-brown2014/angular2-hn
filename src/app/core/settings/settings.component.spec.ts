import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Settings } from '../../shared/models/settings';
import { SettingsService } from '../../shared/services/settings.service';
import { SettingsComponent } from './settings.component';

describe('SettingsComponent', () => {
  let fixture: ComponentFixture<SettingsComponent>;
  let service: jasmine.SpyObj<SettingsService>;

  beforeEach(() => {
    const settings: Settings = {
      theme: 'night', showSettings: true, openLinkInNewTab: true, titleFontSize: '19', listSpacing: '4'
    };
    service = jasmine.createSpyObj('SettingsService', [
      'toggleSettings', 'toggleOpenLinksInNewTab', 'setTheme', 'setFont', 'setSpacing'
    ]);
    service.settings = settings;
    TestBed.configureTestingModule({
      declarations: [SettingsComponent],
      providers: [{ provide: SettingsService, useValue: service }]
    });
    fixture = TestBed.createComponent(SettingsComponent);
    fixture.detectChanges();
  });

  function input(selector: string): HTMLInputElement {
    return fixture.nativeElement.querySelector(selector);
  }

  it('reflects the current link, theme, font and spacing preferences in the controls', () => {
    expect(input('[type="checkbox"]').checked).toBe(true);
    expect(input('[value="night"]').checked).toBe(true);
    expect(input('[value="default"]').checked).toBe(false);
    expect(input('[type="number"][min="1"]').value).toBe('19');
    expect(input('[type="number"][min="0"]').value).toBe('4');
  });

  it('forwards panel, link and theme interactions to the settings service', () => {
    fixture.nativeElement.querySelector('.close').click();
    input('[type="checkbox"]').click();
    input('[value="amoledblack"]').click();

    expect(service.toggleSettings).toHaveBeenCalled();
    expect(service.toggleOpenLinksInNewTab).toHaveBeenCalled();
    expect(service.setTheme).toHaveBeenCalledWith('amoledblack');
  });

  it('passes edited font and spacing values to the settings service', () => {
    const font = input('[type="number"][min="1"]');
    font.value = '23';
    font.dispatchEvent(new KeyboardEvent('keyup'));
    const spacing = input('[type="number"][min="0"]');
    spacing.value = '7';
    spacing.dispatchEvent(new KeyboardEvent('keyup'));

    expect(service.setFont).toHaveBeenCalledWith('23');
    expect(service.setSpacing).toHaveBeenCalledWith('7');
  });
});
