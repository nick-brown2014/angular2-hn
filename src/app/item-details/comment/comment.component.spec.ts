import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { Comment } from '../../shared/models/comment';
import { CommentComponent } from './comment.component';

describe('CommentComponent', () => {
  let fixture: ComponentFixture<CommentComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({ declarations: [CommentComponent], imports: [RouterTestingModule] });
    fixture = TestBed.createComponent(CommentComponent);
  });

  it('renders the author, comment markup and nested replies, and toggles the entire subtree', () => {
    const reply = Object.assign(new Comment(), { user: 'bob', content: 'Nested reply', comments: [] });
    fixture.componentInstance.comment = Object.assign(new Comment(), {
      user: 'alice', content: '<em>First comment</em>', time_ago: '2 hours ago', comments: [reply]
    });
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector('.meta a').getAttribute('href')).toBe('/user/alice');
    expect(root.querySelector('.time').textContent).toBe('2 hours ago');
    expect(root.querySelector('.comment-text em').textContent).toBe('First comment');
    expect(root.querySelector('.subtree app-comment .comment-text').textContent).toBe('Nested reply');

    const toggle: HTMLElement = root.querySelector('.collapse');
    const tree: HTMLElement = root.querySelector('.comment-tree > div');
    expect(toggle.textContent).toBe('[-]');
    expect(tree.hidden).toBe(false);
    toggle.click();
    fixture.detectChanges();
    expect(toggle.textContent).toBe('[+]');
    expect(tree.hidden).toBe(true);
    toggle.click();
    fixture.detectChanges();
    expect(tree.hidden).toBe(false);
  });

  it('shows a deletion marker instead of the deleted author or content', () => {
    fixture.componentInstance.comment = Object.assign(new Comment(), { deleted: true, user: 'alice', content: 'Hidden text' });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.deleted-meta').textContent).toContain('Comment Deleted');
    expect(fixture.nativeElement.querySelector('.comment-tree, a')).toBeNull();
    expect(fixture.nativeElement.textContent).not.toContain('Hidden text');
  });
});
