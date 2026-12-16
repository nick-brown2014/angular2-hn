import { browser, by, element, ExpectedConditions } from 'protractor';

export class AppPage {
  navigateTo() {
    return browser.get(browser.baseUrl);
  }

  getHomeLink() {
    return element(by.css('app-header .home-link'));
  }

  getFeedNavLinks() {
    return element.all(by.css('app-header .header-nav a'));
  }

  getFeedItems() {
    return element.all(by.css('app-feed li.post'));
  }

  waitForFeedItems() {
    return browser.wait(ExpectedConditions.visibilityOf(this.getFeedItems().first()), 10000, 'Feed stories did not render');
  }

  async openFirstDiscussion() {
    const link = element.all(by.css('app-feed li.post .subtext-laptop .item-details a')).first();
    const row = link.element(by.xpath('ancestor::li[1]'));
    const title = await row.element(by.css('.title')).getText();
    const url = await link.getAttribute('href');
    await link.click();
    return { title, url };
  }

  async getItemDetailsTitle() {
    const title = element(by.css('app-item-details .laptop .title'));
    await browser.wait(ExpectedConditions.visibilityOf(title), 10000, 'Item details did not render');
    return title.getText();
  }
}
