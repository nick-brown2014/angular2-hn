import { CommentPipe } from './comment.pipe';

describe('CommentPipe', () => {
  const pipe = new CommentPipe();

  it('uses a singular label for one comment', () => {
    expect(pipe.transform(1)).toBe('1 comment');
  });

  it('uses a plural label for multiple comments', () => {
    expect(pipe.transform(12)).toBe('12 comments');
  });

  it('invites discussion when there are no comments', () => {
    expect(pipe.transform(0)).toBe('discuss');
  });
});
