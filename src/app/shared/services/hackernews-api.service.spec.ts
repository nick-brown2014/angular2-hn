import { fakeAsync, flushMicrotasks } from '@angular/core/testing';

import { Story } from '../models/story';
import { HackerNewsAPIService } from './hackernews-api.service';

class MockRequest {
  open = jasmine.createSpy('open');
  send = jasmine.createSpy('send');
  getAllResponseHeaders = jasmine.createSpy('getAllResponseHeaders').and.returnValue('');
  onload: () => void;
  onerror: (error: Event) => void;
  status = 200;
  responseText: string;

  respond(body: unknown) {
    this.responseText = JSON.stringify(body);
    this.onload();
    flushMicrotasks();
  }
}

describe('HackerNewsAPIService', () => {
  const baseUrl = 'https://node-hnapi.herokuapp.com';
  let service: HackerNewsAPIService;
  let requests: MockRequest[];

  beforeEach(() => {
    requests = [];
    spyOn(window, 'XMLHttpRequest').and.callFake(() => {
      const request = new MockRequest();
      requests.push(request);
      return request as unknown as XMLHttpRequest;
    });
    service = new HackerNewsAPIService();
  });

  function expectGet(index: number, path: string): MockRequest {
    const request = requests[index];
    expect(request.open).toHaveBeenCalledWith('get', baseUrl + path, true);
    expect(request.send).toHaveBeenCalledWith(null);
    return request;
  }

  it('fetches the requested feed page and emits the stories', fakeAsync(() => {
    const stories = [{ id: 42, title: 'A story' }];
    const next = jasmine.createSpy('next');
    const complete = jasmine.createSpy('complete');

    service.fetchFeed('newest', 2).subscribe(next, fail, complete);
    expectGet(0, '/newest?page=2').respond(stories);

    expect(next).toHaveBeenCalledWith(stories);
    expect(complete).toHaveBeenCalled();
  }));

  it('emits an empty feed', fakeAsync(() => {
    const next = jasmine.createSpy('next');

    service.fetchFeed('jobs', 1).subscribe(next, fail);
    expectGet(0, '/jobs?page=1').respond([]);

    expect(next).toHaveBeenCalledWith([]);
  }));

  it('fetches an item by ID without requesting poll options for a story', fakeAsync(() => {
    const story = { id: 42, type: 'story', title: 'A story' };
    const next = jasmine.createSpy('next');

    service.fetchItemContent(42).subscribe(next, fail);
    expectGet(0, '/item/42').respond(story);

    expect(next).toHaveBeenCalledWith(story);
    expect(requests.length).toBe(1);
  }));

  it('fetches poll options and sums their votes as responses arrive', fakeAsync(() => {
    const first = { points: 3, content: 'First option' };
    const second = { points: 9, content: 'Second option' };
    let story: Story;

    service.fetchItemContent(42).subscribe(item => story = item, fail);
    expectGet(0, '/item/42').respond({ id: 42, type: 'poll', poll: [43, 44] });
    expect(story.poll_votes_count).toBe(0);
    expect(requests.length).toBe(3);

    expectGet(2, '/item/44').respond(second);
    expect(story.poll_votes_count).toBe(9);
    expectGet(1, '/item/43').respond(first);

    expect(story.poll).toEqual([first, second]);
    expect(story.poll_votes_count).toBe(12);
  }));

  it('fetches a single poll option by ID', fakeAsync(() => {
    const option = { points: 3, content: 'First option' };
    const next = jasmine.createSpy('next');

    service.fetchPollContent(43).subscribe(next, fail);
    expectGet(0, '/item/43').respond(option);

    expect(next).toHaveBeenCalledWith(option);
  }));

  it('fetches a user by username', fakeAsync(() => {
    const user = { id: 'reader', karma: 15 };
    const next = jasmine.createSpy('next');

    service.fetchUser('reader').subscribe(next, fail);
    expectGet(0, '/user/reader').respond(user);

    expect(next).toHaveBeenCalledWith(user);
  }));

  it('reports a network error without emitting data', fakeAsync(() => {
    const next = jasmine.createSpy('next');
    const error = jasmine.createSpy('error');
    const networkError = new Event('error');

    service.fetchFeed('news', 1).subscribe(next, error);
    expectGet(0, '/news?page=1').onerror(networkError);
    flushMicrotasks();

    expect(error).toHaveBeenCalledWith(networkError);
    expect(next).not.toHaveBeenCalled();
  }));

  it('reports invalid JSON without emitting data', fakeAsync(() => {
    const next = jasmine.createSpy('next');
    const error = jasmine.createSpy('error');

    service.fetchUser('reader').subscribe(next, error);
    const request = expectGet(0, '/user/reader');
    request.responseText = '<h1>Invalid response</h1>';
    request.onload();
    flushMicrotasks();

    expect(error).toHaveBeenCalledWith(jasmine.any(SyntaxError));
    expect(next).not.toHaveBeenCalled();
  }));
});
