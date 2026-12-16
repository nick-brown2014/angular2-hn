import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { Story } from '../../shared/models/story';
import { PipesModule } from '../../shared/pipes/pipes.module';
import { SettingsService } from '../../shared/services/settings.service';
import { ItemComponent } from './item.component';

describe('ItemComponent', () => {
  let fixture: ComponentFixture<ItemComponent>;
  let story: Story;
  let row: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ItemComponent],
      imports: [RouterTestingModule, PipesModule],
      providers: [{
        provide: SettingsService,
        useValue: { settings: { openLinkInNewTab: false, titleFontSize: '16', listSpacing: '0' } }
      }]
    }).compileComponents();

    fixture = TestBed.createComponent(ItemComponent);
    story = Object.assign(new Story(), {
      id: 42,
      title: 'A story',
      points: 32,
      user: 'reader',
      type: 'story',
      url: 'https://example.com/story',
      domain: 'example.com',
      comments_count: 6
    });
    fixture.componentInstance.item = story;
    row = fixture.nativeElement;
  });

  it('renders the title, points, author and comment count with their links', () => {
    fixture.detectChanges();
    const title = row.querySelector('.title');
    const details = row.querySelector('.subtext-laptop');
    const author = details.querySelector('a[href="/user/reader"]');
    const comments = details.querySelector('a[href="/item/42"]');

    expect(title.textContent.trim()).toBe('A story');
    expect(title.getAttribute('href')).toBe('https://example.com/story');
    expect(details.textContent).toContain('32 points by');
    expect(author.textContent.trim()).toBe('reader');
    expect(comments.textContent.trim()).toBe('6 comments');
  });

  it('links an internal story to its discussions and labels zero comments as discuss', () => {
    story.url = 'item?id=42';
    story.comments_count = 0;
    fixture.detectChanges();

    expect(row.querySelector('.title').getAttribute('href')).toBe('/item/42');
    expect(row.querySelector('.subtext-laptop .item-details a').textContent.trim()).toBe('discuss');
  });
});
