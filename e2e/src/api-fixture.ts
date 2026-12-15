// Serialized by Protractor and installed before the app bootstraps.
export function installApiFixture() {
  const story = {
    id: 42,
    title: 'A dependable Hacker News test story',
    url: 'item?id=42',
    user: 'alice',
    points: 17,
    type: 'ask',
    time_ago: 'one hour ago',
    comments_count: 1
  };
  const responses = {
    '/news?page=1': [story],
    '/item/42': {
      id: story.id,
      title: story.title,
      url: story.url,
      user: story.user,
      points: story.points,
      type: story.type,
      time_ago: story.time_ago,
      comments_count: story.comments_count,
      comments: [{ id: 43, user: 'bob', time_ago: 'just now', content: 'A fixture comment', comments: [] }]
    }
  };

  const originalOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method: string, url: string, ...options: unknown[]) {
    const requestUrl = new URL(url, window.location.href);
    if (requestUrl.origin === 'https://node-hnapi.herokuapp.com') {
      const path = requestUrl.pathname + requestUrl.search;
      const hasFixture = Object.prototype.hasOwnProperty.call(responses, path);
      url = hasFixture
        ? 'data:application/json,' + encodeURIComponent(JSON.stringify(responses[path]))
        : 'data:text/html,Not%20found';
    }
    options.unshift(method, url);
    originalOpen.apply(this, options);
  };
}
