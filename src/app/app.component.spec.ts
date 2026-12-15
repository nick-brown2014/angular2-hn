import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';
import { Subject } from 'rxjs';

import { AppComponent } from './app.component';
import { Settings } from './shared/models/settings';
import { SettingsService } from './shared/services/settings.service';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let settings: Settings;
  let events: Subject<NavigationStart | NavigationEnd>;
  let analytics: jasmine.Spy;
  let analyticsDescriptor: PropertyDescriptor;

  beforeEach(() => {
    settings = { theme: 'default', showSettings: false, openLinkInNewTab: false, titleFontSize: '16', listSpacing: '0' };
    events = new Subject();
    analytics = jasmine.createSpy('ga');
    analyticsDescriptor = Object.getOwnPropertyDescriptor(window, 'ga');
    Object.defineProperty(window, 'ga', { configurable: true, value: analytics });

    TestBed.configureTestingModule({
      declarations: [AppComponent],
      providers: [{ provide: SettingsService, useValue: { settings } }, { provide: Router, useValue: { events } }],
      schemas: [NO_ERRORS_SCHEMA]
    });
    fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
  });

  afterEach(() => {
    events.complete();
    if (analyticsDescriptor) {
      Object.defineProperty(window, 'ga', analyticsDescriptor);
    } else {
      delete (window as Window & { ga?: jasmine.Spy }).ga;
    }
  });

  it('updates the application wrapper when the shared theme changes', () => {
    expect(fixture.nativeElement.querySelector('.default .wrapper router-outlet')).not.toBeNull();
    settings.theme = 'night';
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.night .wrapper router-outlet')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.default')).toBeNull();
  });

  it('tracks completed navigation using the redirected URL', () => {
    events.next(new NavigationStart(1, '/'));
    expect(analytics).not.toHaveBeenCalled();

    events.next(new NavigationEnd(1, '/', '/news/1'));
    expect(analytics.calls.allArgs()).toEqual([['set', 'page', '/news/1'], ['send', 'pageview']]);
  });
});
