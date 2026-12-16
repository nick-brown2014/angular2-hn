import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  beforeEach(() => {
    const storage = new Map<string, string>();
    spyOn(localStorage, 'getItem').and.callFake(key => storage.has(key) ? storage.get(key) : null);
    spyOn(localStorage, 'setItem').and.callFake((key, value) => { storage.set(key, value); });
    const preference = Object.assign(new EventTarget(), {
      matches: false,
      media: '(prefers-color-scheme: dark)'
    });
    spyOn(window, 'matchMedia').and.returnValue(preference as unknown as MediaQueryList);
  });

  it('uses the default settings when there are no stored preferences and the system uses light mode', () => {
    expect(new SettingsService().settings).toEqual({
      showSettings: false,
      openLinkInNewTab: false,
      theme: 'default',
      titleFontSize: '16',
      listSpacing: '0'
    });
  });

  it('toggles the settings panel without persisting its visibility', () => {
    const service = new SettingsService();

    service.toggleSettings();
    expect(service.settings.showSettings).toBe(true);
    expect(new SettingsService().settings.showSettings).toBe(false);
    service.toggleSettings();
    expect(service.settings.showSettings).toBe(false);
  });

  it('persists the new-tab setting when toggled on and off', () => {
    const service = new SettingsService();

    service.toggleOpenLinksInNewTab();
    expect(service.settings.openLinkInNewTab).toBe(true);
    expect(localStorage.setItem).toHaveBeenCalledWith('openLinkInNewTab', 'true');
    expect(new SettingsService().settings.openLinkInNewTab).toBe(true);

    service.toggleOpenLinksInNewTab();
    expect(service.settings.openLinkInNewTab).toBe(false);
    expect(localStorage.setItem).toHaveBeenCalledWith('openLinkInNewTab', 'false');
    expect(new SettingsService().settings.openLinkInNewTab).toBe(false);
  });

  it('persists theme, font size and spacing and restores them for a new instance', () => {
    const service = new SettingsService();

    service.setTheme('amoledblack');
    service.setFont('20');
    service.setSpacing('5');

    expect(service.settings).toEqual(jasmine.objectContaining({
      theme: 'amoledblack',
      titleFontSize: '20',
      listSpacing: '5'
    }));
    expect(localStorage.setItem).toHaveBeenCalledWith('theme', 'amoledblack');
    expect(localStorage.setItem).toHaveBeenCalledWith('titleFontSize', '20');
    expect(localStorage.setItem).toHaveBeenCalledWith('listSpacing', '5');
    expect(new SettingsService().settings).toEqual(service.settings);
  });
});
