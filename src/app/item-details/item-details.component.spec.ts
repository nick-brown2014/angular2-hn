import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, Subject, throwError } from 'rxjs';

import { SharedComponentsModule } from '../shared/components/shared-components.module';
import { Story } from '../shared/models/story';
import { PipesModule } from '../shared/pipes/pipes.module';
import { HackerNewsAPIService } from '../shared/services/hackernews-api.service';
import { SettingsService } from '../shared/services/settings.service';
import { CommentComponent } from './comment/comment.component';
import { ItemDetailsComponent } from './item-details.component';

describe('ItemDetailsComponent', () => {
  let fixture: ComponentFixture<ItemDetailsComponent>;
  let details: HTMLElement;
  let api: jasmine.SpyObj<HackerNewsAPIService>;
  let story: Story;

  beforeEach(async () => {
    api = jasmine.createSpyObj('HackerNewsAPIService', ['fetchItemContent']);
    await TestBed.configureTestingModule({
      declarations: [ItemDetailsComponent, CommentComponent],
      imports: [RouterTestingModule, SharedComponentsModule, PipesModule],
      providers: [
        { provide: HackerNewsAPIService, useValue: api },
        { provide: SettingsService, useValue: { settings: { openLinkInNewTab: false } } },
        { provide: ActivatedRoute, useValue: { params: of({ id: '42' }) } }
      ]
    }).compileComponents();

    story = Object.assign(new Story(), {
      id: 42,
      title: 'A discussion',
      url: 'item?id=42',
      content: '<strong>Discussion topic</strong>',
      type: 'story',
      comments: [],
      comments_count: 0
    });
    fixture = TestBed.createComponent(ItemDetailsComponent);
    details = fixture.nativeElement;
  });

  it('loads the item from the route ID and renders the title, body and comments', () => {
    const response = new Subject<Story>();
    api.fetchItemContent.and.returnValue(response);
    fixture.detectChanges();

    expect(api.fetchItemContent).toHaveBeenCalledWith(42);
    expect(details.querySelector('app-loader')).not.toBeNull();

    response.next(Object.assign(story, {
      comments_count: 1,
      comments: [{ user: 'reader', content: '<em>A reply</em>', comments: [] }]
    }));
    response.complete();
    fixture.detectChanges();

    expect(details.querySelector('app-loader')).toBeNull();
    expect(details.querySelector('.laptop .title').textContent.trim()).toBe('A discussion');
    expect(details.querySelector('.subject strong').textContent).toBe('Discussion topic');
    expect(details.querySelector('.comment-list app-comment .comment-text em').textContent).toBe('A reply');
  });

  it('renders an empty comment list for a story without comments', () => {
    api.fetchItemContent.and.returnValue(of(story));
    fixture.detectChanges();

    expect(details.querySelector('.comment-list')).not.toBeNull();
    expect(details.querySelector('.comment-list app-comment')).toBeNull();
  });

  it('renders the error when the item cannot be loaded', () => {
    api.fetchItemContent.and.returnValue(throwError(new Error('Offline')));
    fixture.detectChanges();

    expect(details.querySelector('app-error-message .strong').textContent).toBe('Could not load item comments.');
    expect(details.querySelector('app-loader')).toBeNull();
    expect(details.querySelector('.item')).toBeNull();
  });
});
