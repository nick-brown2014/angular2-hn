import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject, throwError } from 'rxjs';

import { SharedComponentsModule } from '../../shared/components/shared-components.module';
import { Story } from '../../shared/models/story';
import { PipesModule } from '../../shared/pipes/pipes.module';
import { HackerNewsAPIService } from '../../shared/services/hackernews-api.service';
import { SettingsService } from '../../shared/services/settings.service';
import { ItemComponent } from '../item/item.component';
import { FeedComponent } from './feed.component';

describe('FeedComponent', () => {
  let fixture: ComponentFixture<FeedComponent>;
  let feed: HTMLElement;
  let api: jasmine.SpyObj<HackerNewsAPIService>;

  beforeEach(async () => {
    api = jasmine.createSpyObj('HackerNewsAPIService', ['fetchFeed']);
    await TestBed.configureTestingModule({
      declarations: [FeedComponent, ItemComponent],
      imports: [RouterTestingModule, SharedComponentsModule, PipesModule],
      providers: [
        { provide: HackerNewsAPIService, useValue: api },
        { provide: SettingsService, useValue: { settings: { titleFontSize: '16', listSpacing: '0' } } },
        { provide: ActivatedRoute, useValue: { data: of({ feedType: 'news' }), params: of({ page: '2' }) } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FeedComponent);
    feed = fixture.nativeElement;
  });

  it('shows a loader until the requested page arrives, then renders its stories in order', () => {
    const response = new Subject<Story[]>();
    api.fetchFeed.and.returnValue(response);
    fixture.detectChanges();

    expect(api.fetchFeed).toHaveBeenCalledWith('news', 2);
    expect(feed.querySelector('app-loader').textContent).toContain('Loading...');
    expect(feed.querySelector('ol')).toBeNull();

    response.next([
      { id: 42, title: 'First story', url: 'https://example.com/one', type: 'story' } as Story,
      { id: 43, title: 'Second story', url: 'https://example.com/two', type: 'story' } as Story
    ]);
    response.complete();
    fixture.detectChanges();

    expect(feed.querySelector('app-loader')).toBeNull();
    expect(feed.querySelector('ol').start).toBe(31);
    expect(Array.from(feed.querySelectorAll('li.post .title')).map(title => title.textContent.trim()))
      .toEqual(['First story', 'Second story']);
  });

  it('renders no stories when the response is empty', () => {
    api.fetchFeed.and.returnValue(of([]));
    fixture.detectChanges();

    expect(feed.querySelector('ol')).not.toBeNull();
    expect(feed.querySelectorAll('li.post').length).toBe(0);
    expect(feed.querySelector('app-loader')).toBeNull();
    expect(feed.querySelector('app-error-message')).toBeNull();
  });

  it('renders the feed error instead of the loader or list on failure', () => {
    api.fetchFeed.and.returnValue(throwError(new Error('Offline')));
    fixture.detectChanges();

    expect(feed.querySelector('app-error-message .strong').textContent).toBe('Could not load news stories.');
    expect(feed.querySelector('app-loader')).toBeNull();
    expect(feed.querySelector('ol')).toBeNull();
  });
});
