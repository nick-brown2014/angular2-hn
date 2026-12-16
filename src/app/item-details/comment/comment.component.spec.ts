import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { Comment } from '../../shared/models/comment';
import { CommentComponent } from './comment.component';

describe('CommentComponent', () => {
  let fixture: ComponentFixture<CommentComponent>;
  let element: HTMLElement;
  let comment: Comment;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CommentComponent],
      imports: [RouterTestingModule]
    }).compileComponents();

    fixture = TestBed.createComponent(CommentComponent);
    comment = Object.assign(new Comment(), {
      user: 'reader',
      time_ago: '2 hours ago',
      content: '<em>Parent comment</em>',
      deleted: false,
      comments: []
    });
    fixture.componentInstance.comment = comment;
    element = fixture.nativeElement;
  });

  it('renders the author, time and formatted comment text without any replies', () => {
    fixture.detectChanges();
    const author = element.querySelector('.meta a');

    expect(author.textContent).toBe('reader');
    expect(author.getAttribute('href')).toBe('/user/reader');
    expect(element.querySelector('.time').textContent).toBe('2 hours ago');
    expect(element.querySelector('.comment-text em').textContent).toBe('Parent comment');
    expect(element.querySelector('.subtree app-comment')).toBeNull();
  });

  it('renders nested replies and hides and restores them when the parent is toggled', () => {
    comment.comments = [Object.assign(new Comment(), {
      user: 'reply-author',
      content: 'A nested reply',
      comments: []
    })];
    fixture.detectChanges();
    const tree = element.querySelector<HTMLElement>('.comment-tree > div');
    const toggle = element.querySelector<HTMLElement>('.meta .collapse');

    expect(tree.querySelector('.subtree app-comment .comment-text').textContent).toBe('A nested reply');
    expect(tree.hidden).toBe(false);
    expect(toggle.textContent).toBe('[-]');

    toggle.click();
    fixture.detectChanges();
    expect(tree.hidden).toBe(true);
    expect(toggle.textContent).toBe('[+]');

    toggle.click();
    fixture.detectChanges();
    expect(tree.hidden).toBe(false);
    expect(toggle.textContent).toBe('[-]');
  });

  it('renders the deleted placeholder instead of showing the comment text', () => {
    comment.deleted = true;
    fixture.detectChanges();

    expect(element.querySelector('.deleted-meta').textContent).toContain('Comment Deleted');
    expect(element.querySelector('.comment-text')).toBeNull();
  });
});
