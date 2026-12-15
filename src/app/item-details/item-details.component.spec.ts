import { Location } from '@angular/common';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject } from 'rxjs';

import { SharedComponentsModule } from '../shared/components/shared-components.module';
import { Comment } from '../shared/models/comment';
import { Settings } from '../shared/models/settings';
import { Story } from '../shared/models/story';
import { PipesModule } from '../shared/pipes/pipes.module';
import { HackerNewsAPIService } from '../shared/services/hackernews-api.service';
import { SettingsService } from '../shared/services/settings.service';
import { CommentComponent } from './comment/comment.component';
import { ItemDetailsComponent } from './item-details.component';

describe('ItemDetailsComponent', () => {
  let fixture: ComponentFixture<ItemDetailsComponent>;
  let response: Subject<Story>;
  let api: jasmine.SpyObj<HackerNewsAPIService>;
  let back: jasmine.Spy;
  let scroll: jasmine.Spy;

  beforeEach(() => {
    response = new Subject();
    api = jasmine.createSpyObj('HackerNewsAPIService', ['fetchItemContent']);
    api.fetchItemContent.and.returnValue(response);
    scroll = spyOn(window, 'scrollTo');
    const settings: Settings = {
      theme: 'default', showSettings: false, openLinkInNewTab: true, titleFontSize: '16', listSpacing: '0'
    };
    TestBed.configureTestingModule({
      declarations: [ItemDetailsComponent, CommentComponent],
      imports: [RouterTestingModule, PipesModule, SharedComponentsModule],
      providers: [
        { provide: ActivatedRoute, useValue: { params: of({ id: '42' }) } },
        { provide: HackerNewsAPIService, useValue: api },
        { provide: SettingsService, useValue: { settings } }
      ]
    });
    back = spyOn(TestBed.inject(Location), 'back');
    fixture = TestBed.createComponent(ItemDetailsComponent);
    fixture.detectChanges();
  });

  afterEach(() => { response.complete(); });

  function render(story: Story) {
    response.next(story);
    fixture.detectChanges();
  }

  it('loads a numeric route ID and replaces the loader with the title and comment thread', () => {
    expect(api.fetchItemContent).toHaveBeenCalledWith(42);
    expect(scroll).toHaveBeenCalledWith(0, 0);
    expect(fixture.nativeElement.querySelector('app-loader')).not.toBeNull();

    render(Object.assign(new Story(), {
      id: 42, url: 'https://example.com/post', title: 'A post', user: 'alice', comments_count: 1,
      comments: [Object.assign(new Comment(), { user: 'bob', content: 'A reply', comments: [] })]
    }));
    const title: HTMLAnchorElement = fixture.nativeElement.querySelector('.laptop .title');
    expect(title.textContent.trim()).toBe('A post');
    expect(title.href).toBe('https://example.com/post');
    expect(title.target).toBe('_blank');
    expect(title.rel).toBe('noopener');
    expect(fixture.nativeElement.querySelector('.comment-text').textContent).toBe('A reply');
    expect(fixture.nativeElement.querySelector('app-loader')).toBeNull();
  });

  it('links an internal title to its item and displays poll contents and relative bar widths', () => {
    render(Object.assign(new Story(), {
      id: 42, url: 'item?id=42', title: 'Which option?', type: 'poll', user: 'alice',
      poll: [{ content: 'First', points: 3 }, { content: 'Second', points: 1 }], poll_votes_count: 4
    }));

    expect(fixture.nativeElement.querySelector('.laptop .title').getAttribute('href')).toBe('/item/42');
    expect(fixture.nativeElement.querySelector('.pollContent').textContent).toContain('First');
    const bars: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('.pollBar'));
    expect(bars.map(bar => bar.style.width)).toEqual(['75%', '25%']);
    fixture.nativeElement.querySelector('.back-button').click();
    expect(back).toHaveBeenCalled();
  });

  it('shows a helpful error without leaving the loader visible', () => {
    response.error(new Error('missing'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('app-error-message .strong').textContent).toBe('Could not load item comments.');
    expect(fixture.nativeElement.querySelector('app-loader, .item')).toBeNull();
  });
});
