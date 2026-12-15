import { SettingsService } from './settings.service';

describe('SettingsService', () => {
  const query = '(prefers-color-scheme: dark)';
  let stored: Map<string, string>;
  let media: EventTarget & { media: string; matches: boolean };

  beforeEach(() => {
    stored = new Map();
    media = Object.assign(new EventTarget(), { media: query, matches: false });
    spyOn(window, 'matchMedia').and.returnValue(media as MediaQueryList);
    spyOn(Storage.prototype, 'getItem').and.callFake(key => stored.get(key) || null);
    spyOn(Storage.prototype, 'setItem').and.callFake((key, value) => { stored.set(key, value); });
  });

  it('starts with the default light appearance and a closed settings panel', () => {
    expect(new SettingsService().settings).toEqual({
      showSettings: false,
      openLinkInNewTab: false,
      theme: 'default',
      titleFontSize: '16',
      listSpacing: '0'
    });
    expect(window.matchMedia).toHaveBeenCalledWith(query);
  });

  it('uses the current system preference if there is no saved theme', () => {
    media.matches = true;
    expect(new SettingsService().settings.theme).toBe('night');
  });

  it('restores saved preferences instead of using defaults', () => {
    media.matches = true;
    stored.set('openLinkInNewTab', 'true');
    stored.set('theme', 'amoledblack');
    stored.set('titleFontSize', '21');
    stored.set('listSpacing', '8');

    expect(new SettingsService().settings).toEqual({
      showSettings: false,
      openLinkInNewTab: true,
      theme: 'amoledblack',
      titleFontSize: '21',
      listSpacing: '8'
    });
  });

  it('updates the current theme when the operating system preference changes', () => {
    const service = new SettingsService();
    media.dispatchEvent(new MediaQueryListEvent('change', { media: query, matches: true }));
    expect(service.settings.theme).toBe('night');
    expect(stored.get('theme')).toBe('night');

    media.dispatchEvent(new MediaQueryListEvent('change', { media: query, matches: false }));
    expect(service.settings.theme).toBe('default');
    expect(stored.get('theme')).toBe('default');
  });

  it('persists theme, font, spacing and link changes across service instances', () => {
    const service = new SettingsService();
    service.setTheme('amoledblack');
    service.setFont('22');
    service.setSpacing('6');
    service.toggleOpenLinksInNewTab();

    const reloaded = new SettingsService();
    expect(reloaded.settings).toEqual(service.settings);
    reloaded.toggleOpenLinksInNewTab();
    expect(stored.get('openLinkInNewTab')).toBe('false');
  });

  it('toggles the panel without persisting its visibility', () => {
    const service = new SettingsService();
    service.toggleSettings();
    expect(service.settings.showSettings).toBe(true);
    expect(new SettingsService().settings.showSettings).toBe(false);
    service.toggleSettings();
    expect(service.settings.showSettings).toBe(false);
  });
});
