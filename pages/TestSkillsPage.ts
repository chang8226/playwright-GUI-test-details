import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { DesignTokens } from '../config/design-tokens';

/**
 * TestSkillsPage - Page Object for /test-skills/:id pages
 *
 * Contains locators and methods for testing components on the test skills page.
 * Designed for easy extension when adding new component tests.
 */
export class TestSkillsPage extends BasePage {
  // ============================================
  // LOCATORS - Add new component locators here
  // ============================================

  /** Exam title element - displays the test/exam name */
  readonly examTitle: Locator;
  readonly navBtnPrev: Locator;
  // Future components can be added here:
  // readonly submitButton: Locator;
  // readonly questionContainer: Locator;
  // readonly timerDisplay: Locator;
  /** Text element - attempt-title */
  readonly attemptTitle: Locator;
  /** Text element - attempt-status */
  readonly attemptStatus: Locator;
  /** Text element - attempt-btn-continue */
readonly attemptBtnContinue: Locator;
  /** Text element - attempt-view-all */
  readonly attemptViewAll: Locator;

  constructor(page: Page) {
    super(page);

    // Initialize locators using data-testid (primary) or data-node-id (fallback)
    this.examTitle = page.locator(
      DesignTokens.components.examTitle.selector

    );
    this.navBtnPrev = page.locator(
      DesignTokens.components.navBtnPrev.selector
    );

    this.attemptTitle = page.locator(
      DesignTokens.components.attemptTitle.selector
    );

    this.attemptStatus = page.locator(
      DesignTokens.components.attemptStatus.selector
    ).first();

    this.attemptBtnContinue = page.locator(
      DesignTokens.components.attemptBtnContinue.selector
    ).first();

    this.attemptViewAll = page.locator(
      DesignTokens.components.attemptViewAll.selector
    ).first();
  }

  // ============================================
  // NAVIGATION
  // ============================================

  /**
   * Navigate to a specific test skill page
   * @param testId - The test/exam ID (e.g., "7199")
   */
  async goto(testId: string): Promise<void> {
    await this.navigateWithAuth(`/vi/test-skills/${testId}`);
  }

  // ============================================
  // EXAM TITLE - Assertions & Helpers
  // ============================================

  /**
   * Get exam title text content
   */
  async getExamTitleText(): Promise<string | null> {
    await this.examTitle.waitFor({ state: 'visible' });
    return await this.examTitle.textContent();
  }

  /**
   * Check if exam title has content (non-empty)
   */
  async examTitleHasContent(): Promise<boolean> {
    const text = await this.getExamTitleText();
    return text !== null && text.trim().length > 0;
  }

  /**
   * Get exam title computed styles
   */
  async getExamTitleStyles(): Promise<{
    color: string;
    fontSize: string;
    fontWeight: string;
    lineHeight: string;
    fontFamily: string;
  }> {
    await this.examTitle.waitFor({ state: 'visible' });
    return await this.getComputedStyles(this.examTitle);
  }

  /**
   * Assert exam title has correct color
   * Uses exact RGB match as per design tokens
   */
  async assertExamTitleColor(): Promise<void> {
    const styles = await this.getExamTitleStyles();
    const expectedColor = DesignTokens.colors.text.basePrimary.rgb;

    expect(styles.color, `Color should be ${expectedColor}`).toBe(expectedColor);
  }

  /**
   * Assert exam title has correct font family
   * Accepts SVN-Poppins or Poppins (strict match)
   */
  async assertExamTitleFontFamily(): Promise<void> {
    const styles = await this.getExamTitleStyles();
    const acceptedFonts = DesignTokens.typography.titleXS.fontFamily;

    const hasValidFont = this.fontFamilyMatches(styles.fontFamily, acceptedFonts);

    expect(
      hasValidFont,
      `Font family should contain one of: ${acceptedFonts.join(', ')}. Actual: ${styles.fontFamily}`
    ).toBe(true);
  }

  /**
   * Assert exam title has correct font size
   */
  async assertExamTitleFontSize(): Promise<void> {
    const styles = await this.getExamTitleStyles();
    const expectedSize = DesignTokens.typography.titleXS.fontSize;

    expect(styles.fontSize, `Font size should be ${expectedSize}`).toBe(expectedSize);
  }

  /**
   * Assert exam title has correct font weight
   */
  async assertExamTitleFontWeight(): Promise<void> {
    const styles = await this.getExamTitleStyles();
    const expectedWeight = DesignTokens.typography.titleXS.fontWeight;

    expect(styles.fontWeight, `Font weight should be ${expectedWeight}`).toBe(expectedWeight);
  }

  /**
   * Assert exam title has correct line height
   */
  async assertExamTitleLineHeight(): Promise<void> {
    const styles = await this.getExamTitleStyles();
    const expectedLineHeight = DesignTokens.typography.titleXS.lineHeight;

    expect(styles.lineHeight, `Line height should be ${expectedLineHeight}`).toBe(
      expectedLineHeight
    );
  }
  // ============================================
  // COMPOSITE ASSERTIONS - Use in tests
  // ============================================

  /**
   * Assert all visual properties of exam title match design tokens
   * Combines: color, font-family, font-size, font-weight, line-height
   */
  async assertExamTitleVisualProperties(): Promise<void> {
    await this.assertExamTitleColor();
    await this.assertExamTitleFontFamily();
    await this.assertExamTitleFontSize();
    await this.assertExamTitleFontWeight();
    await this.assertExamTitleLineHeight();
  }
  
  // NAV BUTTON PREV - Assertions & Helpers
  // ============================================

  /**
   * Get nav button prev text content
   */
  async getNavBtnPrevText(): Promise<string | null> {
    await this.navBtnPrev.waitFor({ state: 'visible' });
    return await this.navBtnPrev.textContent();
  }

  /**
   * Check if nav button prev has content (non-empty)
   */
  async navBtnPrevHasContent(): Promise<boolean> {
    const text = await this.getNavBtnPrevText();
    return text !== null && text.trim().length > 0;
  }

  /**
   * Get nav button prev computed styles (for text inside button)
   */
  async getNavBtnPrevStyles(): Promise<{
    color: string;
    fontSize: string;
    fontWeight: string;
    lineHeight: string;
    fontFamily: string;
    backgroundColor: string;
    borderRadius: string;
  }> {
    await this.navBtnPrev.waitFor({ state: 'visible' });

    return await this.navBtnPrev.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        color: styles.color,
        fontSize: styles.fontSize,
        fontWeight: styles.fontWeight,
        lineHeight: styles.lineHeight,
        fontFamily: styles.fontFamily,
        backgroundColor: styles.backgroundColor,
        borderRadius: styles.borderRadius,
      };
    });
  }

  /**
   * Assert nav button prev text has correct color
   */
  async assertNavBtnPrevTextColor(): Promise<void> {
    const styles = await this.getNavBtnPrevStyles();
    const expectedColor = DesignTokens.components.navBtnPrev.expectedStyles.color;

    expect(styles.color, `Text color should be ${expectedColor}`).toBe(expectedColor);
  }

  /**
   * Assert nav button prev has correct font family (Inter)
   */
  async assertNavBtnPrevFontFamily(): Promise<void> {
    const styles = await this.getNavBtnPrevStyles();
    const acceptedFonts = DesignTokens.typographyBodyS.fontFamily;

    const hasValidFont = this.fontFamilyMatches(styles.fontFamily, acceptedFonts);

    expect(
      hasValidFont,
      `Font family should contain one of: ${acceptedFonts.join(', ')}. Actual: ${styles.fontFamily}`
    ).toBe(true);
  }

  /**
   * Assert nav button prev has correct font size
   */
  async assertNavBtnPrevFontSize(): Promise<void> {
    const styles = await this.getNavBtnPrevStyles();
    const expectedSize = DesignTokens.components.navBtnPrev.expectedStyles.fontSize;

    expect(styles.fontSize, `Font size should be ${expectedSize}`).toBe(expectedSize);
  }

  /**
   * Assert nav button prev has correct font weight
   */
  async assertNavBtnPrevFontWeight(): Promise<void> {
    const styles = await this.getNavBtnPrevStyles();
    const expectedWeight = DesignTokens.components.navBtnPrev.expectedStyles.fontWeight;

    expect(styles.fontWeight, `Font weight should be ${expectedWeight}`).toBe(expectedWeight);
  }

  /**
   * Assert nav button prev has correct line height
   */
  async assertNavBtnPrevLineHeight(): Promise<void> {
    const styles = await this.getNavBtnPrevStyles();
    const expectedLineHeight = DesignTokens.components.navBtnPrev.expectedStyles.lineHeight;

    expect(styles.lineHeight, `Line height should be ${expectedLineHeight}`).toBe(
      expectedLineHeight
    );
  }
  async assertNavBtnPrevBackgroundColor(): Promise<void> {
    const styles = await this.getNavBtnPrevStyles();
    const expectedBg = DesignTokens.components.navBtnPrev.expectedStyles.backgroundColor;

    expect(styles.backgroundColor, `Background color should be ${expectedBg}`).toBe(expectedBg);
  }

  /**
   * Assert nav button prev has correct border radius (full/pill shape)
   */
  async assertNavBtnPrevBorderRadius(): Promise<void> {
    const styles = await this.getNavBtnPrevStyles();
    const expectedRadius = DesignTokens.components.navBtnPrev.expectedStyles.borderRadius;

    expect(styles.borderRadius, `Border radius should be ${expectedRadius}`).toBe(expectedRadius);
  }

  /**
   * Assert all visual properties of nav button prev match design tokens
   */
  async assertNavBtnPrevVisualProperties(): Promise<void> {
    await this.assertNavBtnPrevTextColor();
    await this.assertNavBtnPrevFontFamily();
    await this.assertNavBtnPrevFontSize();
    await this.assertNavBtnPrevFontWeight();
    await this.assertNavBtnPrevLineHeight();
    await this.assertNavBtnPrevBackgroundColor();
    await this.assertNavBtnPrevBorderRadius();
  }

  /**
   * Check if nav button prev is clickable
   */
  async isNavBtnPrevClickable(): Promise<boolean> {
    await this.navBtnPrev.waitFor({ state: 'visible' });
    return await this.navBtnPrev.isEnabled();
  }
     
  /** * Click nav button prev   */
  async clickNavBtnPrev(): Promise<void> {
    await this.navBtnPrev.waitFor({ state: 'visible' });
    await this.navBtnPrev.click();
  }

  // ============================================
  // ATTEMPT BTN CONTINUE - Assertions & Helpers
  // ============================================

  async getAttemptBtnContinueText(): Promise<string | null> {
    await this.attemptBtnContinue.waitFor({ state: 'visible' });
    return await this.attemptBtnContinue.textContent();
  }

  async attemptBtnContinueHasContent(): Promise<boolean> {
    const text = await this.getAttemptBtnContinueText();
    return text !== null && text.trim().length > 0;
  }

  async getAttemptBtnContinueStyles(): Promise<{
    color: string;
    fontSize: string;
    fontWeight: string;
    lineHeight: string;
    fontFamily: string;
  }> {
    await this.attemptBtnContinue.waitFor({ state: 'visible' });
    return await this.attemptBtnContinue.evaluate((el) => {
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

  async isAttemptBtnContinueClickable(): Promise<boolean> {
    await this.attemptBtnContinue.waitFor({ state: 'visible' });
    return await this.attemptBtnContinue.isEnabled();
  }

  // ============================================
  // ATTEMPTSTATUS - Existence & Visual helpers
  // ============================================

  async getAttemptStatusText(): Promise<string | null> {
    await this.attemptStatus.waitFor({ state: 'visible' });
    return await this.attemptStatus.textContent();
  }

  async attemptStatusHasContent(): Promise<boolean> {
    const text = await this.getAttemptStatusText();
    return text !== null && text.trim().length > 0;
  }

  async getAttemptStatusStyles(): Promise<{
    color: string;
    fontSize: string;
    fontWeight: string;
    lineHeight: string;
    fontFamily: string;
  }> {
    await this.attemptStatus.waitFor({ state: 'visible' });
    return await this.attemptStatus.evaluate((el) => {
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

  // ============================================
  // ATTEMPTSTATUS - Click helpers
  // ============================================

  async isAttemptStatusClickable(): Promise<boolean> {
    await this.attemptStatus.waitFor({ state: 'visible' });
    return await this.attemptStatus.isEnabled();
  }

  async clickAttemptStatus(): Promise<void> {
    await this.attemptStatus.waitFor({ state: 'visible' });
    await this.attemptStatus.click();
  }

  // ============================================
  // ATTEMPTVIEWALL - Existence & Visual helpers
  // ============================================

  async getAttemptViewAllText(): Promise<string | null> {
    await this.attemptViewAll.waitFor({ state: 'visible' });
    return await this.attemptViewAll.textContent();
  }

  async attemptViewAllHasContent(): Promise<boolean> {
    const text = await this.getAttemptViewAllText();
    return text !== null && text.trim().length > 0;
  }

  async getAttemptViewAllStyles(): Promise<{
    color: string;
    fontSize: string;
    fontWeight: string;
    lineHeight: string;
    fontFamily: string;

  }> {
    await this.attemptViewAll.waitFor({ state: 'visible' });
    return await this.attemptViewAll.evaluate((el) => {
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
  // ============================================
  // ATTEMPTVIEWALL - Accessibility helpers
  // ============================================

  async getAttemptViewAllA11yAttributes(): Promise<{
    role: string | null;
    ariaLabel: string | null;
    ariaDescribedBy: string | null;
    tabIndex: string | null;
    tagName: string;
  }> {
    await this.attemptViewAll.waitFor({ state: 'visible' });

    return await this.attemptViewAll.evaluate((el) => ({
      role: el.getAttribute('role'),
      ariaLabel: el.getAttribute('aria-label'),
      ariaDescribedBy: el.getAttribute('aria-describedby'),
      tabIndex: el.getAttribute('tabindex'),
      tagName: el.tagName.toLowerCase(),
    }));
  }
}
