import { Page, Locator } from '@playwright/test';

/**
 * BasePage - Foundation for all Page Objects
 * Provides common utilities for authentication and element interactions
 */
export class BasePage {
  readonly page: Page;
  readonly baseURL: string;

  constructor(page: Page) {
    this.page = page;
    this.baseURL = process.env.BASE_URL || 'https://app.testsprep.online';
  }

  /**
   * Navigate to a path with Bearer Token authentication
   */
  async navigateWithAuth(path: string): Promise<void> {
    const token = process.env.BEARER_TOKEN;

    if (!token) {
      throw new Error('BEARER_TOKEN is not set in environment variables');
    }

    // Set extra HTTP headers for all requests
    await this.page.setExtraHTTPHeaders({
      Authorization: `Bearer ${token}`,
    });

    await this.page.goto(`${this.baseURL}${path}`, {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
  }

  /**
   * Get computed styles for an element
   */
  async getComputedStyles(
    locator: Locator
  ): Promise<{
    color: string;
    fontSize: string;
    fontWeight: string;
    lineHeight: string;
    fontFamily: string;
  }> {
    return await locator.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        color: styles.color,
        fontSize: styles.fontSize,
        fontWeight: styles.fontWeight,
        lineHeight: styles.lineHeight,
        fontFamily: styles.fontFamily,
      };
    });
  }

  /**
   * Check if font family matches expected values
   * Handles fallback fonts (e.g., "SVN-Poppins", sans-serif)
   */
  fontFamilyMatches(actual: string, expected: readonly string[]): boolean {
    const normalizedActual = actual.toLowerCase().replace(/['"]/g, '');
    return expected.some((font) =>
      normalizedActual.includes(font.toLowerCase())
    );
  }

  /**
   * Wait for page to be fully loaded
   */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
  }
}
