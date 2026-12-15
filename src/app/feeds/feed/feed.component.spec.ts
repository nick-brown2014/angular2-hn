import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { BehaviorSubject, Subject } from 'rxjs';

import { SharedComponentsModule } from '../../shared/components/shared-components.module';
import { Settings } from '../../shared/models/settings';
import { Story } from '../../shared/models/story';
import { PipesModule } from '../../shared/pipes/pipes.module';
import { HackerNewsAPIService } from '../../shared/services/hackernews-api.service';
import { SettingsService } from '../../shared/services/settings.service';
import { ItemComponent } from '../item/item.component';
import { FeedComponent } from './feed.component';

describe('FeedComponent', () => {
  let fixture: ComponentFixture<FeedComponent>;
  let routeParams: BehaviorSubject<{ page?: string }>;
  let routeData: BehaviorSubject<{ feedType: string }>;
  let response: Subject<Story[]>;
  let api: jasmine.SpyObj<HackerNewsAPIService>;
  let scroll: jasmine.Spy;

  beforeEach(() => {
    const settings: Settings = {
      theme: 'default', showSettings: false, openLinkInNewTab: false, titleFontSize: '16', listSpacing: '0'
    };
    routeParams = new BehaviorSubject({});
    routeData = new BehaviorSubject({ feedType: 'news' });
    response = new Subject();
    api = jasmine.createSpyObj('HackerNewsAPIService', ['fetchFeed']);
    api.fetchFeed.and.returnValue(response);
    scroll = spyOn(window, 'scrollTo');
    TestBed.configureTestingModule({
      declarations: [FeedComponent, ItemComponent],
      imports: [RouterTestingModule, SharedComponentsModule, PipesModule],
      providers: [
        { provide: ActivatedRoute, useValue: { params: routeParams, data: routeData } },
        { provide: HackerNewsAPIService, useValue: api },
        { provide: SettingsService, useValue: { settings } }
      ]
    });
    fixture = TestBed.createComponent(FeedComponent);
  });

  afterEach(() => {
    response.complete();
    routeParams.complete();
    routeData.complete();
  });

  function renderStories(count: number) {
    const stories = Array.from({ length: count }, (_, index) =>
      Object.assign(new Story(), { id: index + 1, url: '/item/' + (index + 1), title: 'Story ' + (index + 1), user: 'alice' })
    );
    response.next(stories);
    response.complete();
    fixture.detectChanges();
  }

  it('defaults to page one, replaces the loader with stories and scrolls to the top', () => {
    fixture.detectChanges();
    expect(api.fetchFeed).toHaveBeenCalledWith('news', 1);
    expect(fixture.nativeElement.querySelector('app-loader')).not.toBeNull();

    renderStories(1);
    expect(fixture.nativeElement.querySelector('app-loader')).toBeNull();
    expect(fixture.nativeElement.querySelector('ol').start).toBe(1);
    expect(fixture.nativeElement.querySelector('.post .title').textContent).toContain('Story 1');
    expect(fixture.nativeElement.querySelector('.prev, .more')).toBeNull();
    expect(scroll).toHaveBeenCalledWith(0, 0);
  });

  it('uses the route feed and page number to set pagination links and numbering', () => {
    routeData.next({ feedType: 'jobs' });
    routeParams.next({ page: '3' });
    fixture.detectChanges();
    expect(api.fetchFeed).toHaveBeenCalledWith('jobs', 3);

    renderStories(30);
    expect(fixture.nativeElement.querySelector('.job-header').textContent).toContain('Y Combinator');
    expect(fixture.nativeElement.querySelector('ol').start).toBe(61);
    expect(fixture.nativeElement.querySelectorAll('li.post').length).toBe(30);
    expect(fixture.nativeElement.querySelector('.prev').getAttribute('href')).toBe('/jobs/2');
    expect(fixture.nativeElement.querySelector('.more').getAttribute('href')).toBe('/jobs/4');
  });

  it('replaces the loader with a feed-specific error when the request fails', () => {
    routeData.next({ feedType: 'ask' });
    fixture.detectChanges();
    response.error(new Error('missing'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-error-message .strong').textContent).toBe('Could not load ask stories.');
    expect(fixture.nativeElement.querySelector('app-loader, ol')).toBeNull();
    expect(scroll).not.toHaveBeenCalled();
  });
});
