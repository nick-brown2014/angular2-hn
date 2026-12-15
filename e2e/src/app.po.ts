import { browser, by, element, ExpectedConditions } from 'protractor';

export class AppPage {
  async navigateToFeed() {
    await browser.get(browser.baseUrl);
    await browser.wait(ExpectedConditions.visibilityOf(this.feedTitle()), 10000, 'Waiting for the first feed story');
  }

  async getFeedTitle() {
    return this.feedTitle().getText();
  }

  async openFirstItem() {
    await this.feedTitle().click();
  }

  async openFirstAuthor() {
    await element(by.css('.post .subtext-laptop a[href="/user/alice"]')).click();
  }

  async getItemTitle() {
    return this.visibleText('app-item-details .laptop .title');
  }

  async getFirstComment() {
    return this.visibleText('app-item-details .comment-text');
  }

  async getProfileError() {
    return this.visibleText('app-user app-error-message .strong');
  }

  private feedTitle() {
    return element(by.css('.post .title'));
  }

  private async visibleText(selector: string) {
    const target = element(by.css(selector));
    await browser.wait(ExpectedConditions.visibilityOf(target), 10000, 'Waiting for ' + selector);
    return target.getText();
  }
}
