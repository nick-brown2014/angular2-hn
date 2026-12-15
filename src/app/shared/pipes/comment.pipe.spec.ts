import { CommentPipe } from './comment.pipe';

describe('CommentPipe', () => {
  const pipe = new CommentPipe();

  it('invites discussion when there are no comments', () => {
    expect(pipe.transform(0)).toBe('discuss');
  });

  it('uses singular and plural labels for nonempty threads', () => {
    expect(pipe.transform(1)).toBe('1 comment');
    expect(pipe.transform(12)).toBe('12 comments');
  });
});
