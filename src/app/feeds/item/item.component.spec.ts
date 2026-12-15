import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { Settings } from '../../shared/models/settings';
import { Story } from '../../shared/models/story';
import { PipesModule } from '../../shared/pipes/pipes.module';
import { SettingsService } from '../../shared/services/settings.service';
import { ItemComponent } from './item.component';

describe('ItemComponent', () => {
  let fixture: ComponentFixture<ItemComponent>;
  let settings: Settings;
  let story: Story;

  beforeEach(() => {
    settings = { theme: 'default', showSettings: false, openLinkInNewTab: false, titleFontSize: '21', listSpacing: '4' };
    TestBed.configureTestingModule({
      declarations: [ItemComponent],
      imports: [RouterTestingModule, PipesModule],
      providers: [{ provide: SettingsService, useValue: { settings } }]
    });
    fixture = TestBed.createComponent(ItemComponent);
    story = Object.assign(new Story(), {
      id: 42, title: 'Link story', url: 'https://example.com/story', domain: 'example.com',
      user: 'alice', points: 15, comments_count: 1
    });
    fixture.componentInstance.item = story;
  });

  it('renders an external title with the configured font and spacing and honors the new-tab preference', () => {
    fixture.detectChanges();
    const title: HTMLAnchorElement = fixture.nativeElement.querySelector('.title');
    expect(title.href).toBe(story.url);
    expect(title.getAttribute('target')).toBeNull();
    expect(title.getAttribute('rel')).toBeNull();
    expect(title.style.fontSize).toBe('21px');
    expect(fixture.nativeElement.firstElementChild.style.marginBottom).toBe('4px');
    expect(fixture.nativeElement.querySelector('.domain').textContent).toBe('(example.com)');

    settings.openLinkInNewTab = true;
    fixture.detectChanges();
    expect(title.target).toBe('_blank');
    expect(title.rel).toBe('noopener');
  });

  it('routes an internal story title and discussion to the item and links to the author', () => {
    story.url = 'item?id=42';
    settings.openLinkInNewTab = true;
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.title').getAttribute('href')).toBe('/item/42');
    expect(fixture.nativeElement.querySelector('.title').getAttribute('target')).toBeNull();
    expect(fixture.nativeElement.querySelector('.name a').getAttribute('href')).toBe('/user/alice');
    expect(fixture.nativeElement.querySelector('.comment-number').textContent).toContain('1 comment');
  });

  it('omits discussion and author metadata for a job', () => {
    story.type = 'job';
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.title').textContent).toContain(story.title);
    expect(fixture.nativeElement.querySelector('.comment-number, a[href="/user/alice"]')).toBeNull();
  });
});
