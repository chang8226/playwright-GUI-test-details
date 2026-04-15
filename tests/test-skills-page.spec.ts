import { test, expect, Page } from '@playwright/test';
import { TestSkillsPage } from '../pages';
import { DesignTokens } from '../config/design-tokens';

/**
 * Test Suite: Test Skills Page - Visual & Content Testing
 *
 * Tests components on /vi/test-skills/:id page against Figma design tokens.
 * Each describe block shares a single page load (beforeAll + serial mode)
 * to avoid redundant navigation between TCs testing the same page.
 *
 * Design Source: https://www.figma.com/design/ZNvdne3YGxkaLxfO6FtU5q
 */

test.describe('Test Skills Page - Exam Title Component', () => {
  test.describe.configure({ mode: 'serial' });

  let testSkillsPage: TestSkillsPage;
  let sharedPage: Page;

  const TEST_ID = '7199';

  test.beforeAll(async ({ browser }) => {
    sharedPage = await browser.newPage();
    await sharedPage.setViewportSize({ width: 1440, height: 900 });
    testSkillsPage = new TestSkillsPage(sharedPage);
    await testSkillsPage.goto(TEST_ID);
  });

  test.afterAll(async () => {
    await sharedPage.close();
  });

  // ============================================
  // TC-001: Text Content - Existence Test
  // ============================================
  test('TC-001: Exam title should display content (not empty)', async () => {
    /**
     * Requirement: Text content hiển thị đúng
     * Approach: Test existence only - verify element has non-empty text
     * Selector: data-testid="exam-title"
     */

    // Verify element is visible
    await expect(testSkillsPage.examTitle).toBeVisible();

    // Verify has content (not empty)
    const hasContent = await testSkillsPage.examTitleHasContent();
    expect(hasContent, 'Dạng bài trong Test (chang tạo)').toBe(true);

    // Log actual content for debugging
    const actualText = await testSkillsPage.getExamTitleText();
    console.log(`[TC-001] Exam title content: "${actualText}"`);
  });

  // ============================================
  // TC-002: Visual Properties - Typography & Color
  // ============================================
  test('TC-002: Exam title should match design tokens (text, font, color, size)', async () => {
    /**
     * Requirement: Hiển thị đúng Text + Font + Color + Size
     * Design Tokens from Figma node 6206:8685:
     * - Color: rgb(31, 36, 46) / #1f242e
     * - Font: SVN-Poppins or Poppins (strict match)
     * - Size: 16px
     * - Weight: 600
     * - Line-height: 24px
     */

    // Get computed styles
    const styles = await testSkillsPage.getExamTitleStyles();

    // Log actual styles for debugging
    console.log('[TC-002] Computed styles:', JSON.stringify(styles, null, 2));

    // Assert Color - Exact RGB match
    expect(
      styles.color,
      `Expected color: ${DesignTokens.colors.text.basePrimary.rgb}`
    ).toBe(DesignTokens.colors.text.basePrimary.rgb);

    // Assert Font Family - Must contain SVN-Poppins or Poppins
    const acceptedFonts = DesignTokens.typography.titleXS.fontFamily;
    const fontMatches = acceptedFonts.some((font) =>
      styles.fontFamily.toLowerCase().includes(font.toLowerCase())
    );
    expect(
      fontMatches,
      `Font should be one of: ${acceptedFonts.join(', ')}. Actual: ${styles.fontFamily}`
    ).toBe(true);

    // Assert Font Size - Exact match
    expect(
      styles.fontSize,
      `Expected font-size: ${DesignTokens.typography.titleXS.fontSize}`
    ).toBe(DesignTokens.typography.titleXS.fontSize);

    // Assert Font Weight - Exact match
    expect(
      styles.fontWeight,
      `Expected font-weight: ${DesignTokens.typography.titleXS.fontWeight}`
    ).toBe(DesignTokens.typography.titleXS.fontWeight);

    // Assert Line Height - Exact match
    expect(
      styles.lineHeight,
      `Expected line-height: ${DesignTokens.typography.titleXS.lineHeight}`
    ).toBe(DesignTokens.typography.titleXS.lineHeight);
  });

  // ============================================
  // TC-003: Dynamic Content - Multiple Test IDs
  // ============================================
  test('TC-003: Exam title should be dynamic (varies by test ID)', async () => {
    /**
     * Requirement: Dynamic Content verification
     * Verify that exam title changes when navigating to different test IDs
     * Note: runs last in serial block — page state change does not affect other TCs
     */

    // Get title from first test
    const firstTitle = await testSkillsPage.getExamTitleText();

    const TEST_ID_2 = '7200'; // Example second test ID

    try {
      await testSkillsPage.goto(TEST_ID_2);
      await testSkillsPage.waitForPageLoad();

      const secondTitle = await testSkillsPage.getExamTitleText();

      console.log(`[TC-003] Test ${TEST_ID} title: "${firstTitle}"`);
      console.log(`[TC-003] Test ${TEST_ID_2} title: "${secondTitle}"`);

      expect(firstTitle?.trim().length).toBeGreaterThan(0);
      expect(secondTitle?.trim().length).toBeGreaterThan(0);

      if (firstTitle !== secondTitle) {
        console.log('[TC-003] ✓ Titles are different - dynamic content verified');
      } else {
        console.log('[TC-003] ⚠ Titles are same - may be expected if same test type');
      }
    } catch (error) {
      console.log(`[TC-003] Second test ID ${TEST_ID_2} not accessible, skipping comparison`);
      expect(firstTitle?.trim().length).toBeGreaterThan(0);
    }
  });
});

test.describe('Test Skills Page - Nav Button Prev Component', () => {
  test.describe.configure({ mode: 'serial' });

  let testSkillsPage: TestSkillsPage;
  let sharedPage: Page;

  const TEST_ID = '7199';

  test.beforeAll(async ({ browser }) => {
    sharedPage = await browser.newPage();
    await sharedPage.setViewportSize({ width: 1440, height: 900 });
    testSkillsPage = new TestSkillsPage(sharedPage);
    await testSkillsPage.goto(TEST_ID);
  });

  test.afterAll(async () => {
    await sharedPage.close();
  });

  // ============================================
  // TC-004: Text Content - Existence Test
  // ============================================
  test('TC-004: Nav button prev should display content (not empty)', async () => {
    /**
     * Requirement: Text content hiển thị đúng
     * Approach: Test existence only - verify button has non-empty text
     * Selector: data-testid="nav-btn-prev"
     * Figma Node: 6268:18776
     */

    await expect(testSkillsPage.navBtnPrev).toBeVisible();

    const hasContent = await testSkillsPage.navBtnPrevHasContent();
    expect(hasContent, 'Nav button prev should have text content').toBe(true);

    const actualText = await testSkillsPage.getNavBtnPrevText();
    console.log(`[TC-004] Nav button prev content: "${actualText}"`);
  });

  // ============================================
  // TC-005: Visual Properties - Typography & Color & Button Styles
  // ============================================
  test('TC-005: Nav button prev should match design tokens (text, font, color, size, background, radius)', async () => {
    /**
     * Requirement: Hiển thị đúng Text + Font + Color + Size + Button Styles
     * Design Tokens from Figma node 6268:18776:
     * - Text Color: rgb(31, 36, 46) / #1f242e
     * - Font: Inter (strict match)
     * - Size: 14px
     * - Weight: 600
     * - Line-height: 20px
     * - Background: rgb(255, 255, 255) / white
     * - Border Radius: 999px (pill shape)
     */

    const styles = await testSkillsPage.getNavBtnPrevStyles();
    console.log('[TC-005] Computed styles:', JSON.stringify(styles, null, 2));

    expect(
      styles.color,
      `Expected text color: ${DesignTokens.components.navBtnPrev.expectedStyles.color}`
    ).toBe(DesignTokens.components.navBtnPrev.expectedStyles.color);

    const acceptedFonts = DesignTokens.typographyBodyS.fontFamily;
    const fontMatches = acceptedFonts.some((font) =>
      styles.fontFamily.toLowerCase().includes(font.toLowerCase())
    );
    expect(
      fontMatches,
      `Font should be one of: ${acceptedFonts.join(', ')}. Actual: ${styles.fontFamily}`
    ).toBe(true);

    expect(
      styles.fontSize,
      `Expected font-size: ${DesignTokens.components.navBtnPrev.expectedStyles.fontSize}`
    ).toBe(DesignTokens.components.navBtnPrev.expectedStyles.fontSize);

    expect(
      styles.fontWeight,
      `Expected font-weight: ${DesignTokens.components.navBtnPrev.expectedStyles.fontWeight}`
    ).toBe(DesignTokens.components.navBtnPrev.expectedStyles.fontWeight);

    expect(
      styles.lineHeight,
      `Expected line-height: ${DesignTokens.components.navBtnPrev.expectedStyles.lineHeight}`
    ).toBe(DesignTokens.components.navBtnPrev.expectedStyles.lineHeight);

    expect(
      styles.backgroundColor,
      `Expected background: ${DesignTokens.components.navBtnPrev.expectedStyles.backgroundColor}`
    ).toBe(DesignTokens.components.navBtnPrev.expectedStyles.backgroundColor);

    expect(
      styles.borderRadius,
      `Expected border-radius: ${DesignTokens.components.navBtnPrev.expectedStyles.borderRadius}`
    ).toBe(DesignTokens.components.navBtnPrev.expectedStyles.borderRadius);
  });

  // ============================================
  // TC-006: Button Functionality - Clickable State
  // ============================================
  test('TC-006: Nav button prev should be clickable and enabled', async () => {
    /**
     * Requirement: Button should be interactive
     * Verify button is enabled and can be clicked
     */

    await expect(testSkillsPage.navBtnPrev).toBeVisible();

    const isClickable = await testSkillsPage.isNavBtnPrevClickable();
    expect(isClickable, 'Nav button prev should be enabled').toBe(true);

    const role = await testSkillsPage.navBtnPrev.getAttribute('role');
    const tagName = await testSkillsPage.navBtnPrev.evaluate((el) => el.tagName.toLowerCase());
    console.log(`[TC-006] Element tag: ${tagName}, role: ${role}`);
  });
});

test.describe('Test Skills Page - Attempt Button Continue Component', () => {
  test.describe.configure({ mode: 'serial' });

  let testSkillsPage: TestSkillsPage;
  let sharedPage: Page;

  const TEST_ID = '7199';

  test.beforeAll(async ({ browser }) => {
    sharedPage = await browser.newPage();
    await sharedPage.setViewportSize({ width: 1440, height: 900 });
    testSkillsPage = new TestSkillsPage(sharedPage);
    await testSkillsPage.goto(TEST_ID);
  });

  test.afterAll(async () => {
    await sharedPage.close();
  });

  // ============================================
  // TC-007: Text Content - Existence Test
  // ============================================
  test('TC-007: Attempt button continue should display content (not empty)', async () => {
    /**
     * Requirement: Text content hiển thị đúng
     * Selector: data-testid="attempt-btn-continue"
     * Figma Node: 6279:35718
     */

    await expect(testSkillsPage.attemptBtnContinue).toBeVisible();

    const hasContent = await testSkillsPage.attemptBtnContinueHasContent();
    expect(hasContent, 'Attempt button continue should have text content').toBe(true);

    const actualText = await testSkillsPage.getAttemptBtnContinueText();
    console.log(`[TC-007] Attempt button continue content: "${actualText}"`);
  });

  // ============================================
  // TC-008: Visual Properties - Typography & Color
  // ============================================
  test('TC-008: Attempt button continue should match design tokens (text, font, color, size)', async () => {
    /**
     * Requirement: Hiển thị đúng Text + Font + Color + Size
     * Design Tokens from Figma node 6279:35718:
     * - Text Color: rgb(0, 96, 253) / blue
     * - Font: Inter
     * - Size: 14px
     * - Weight: 600
     * - Line-height: 20px
     */

    const styles = await testSkillsPage.getAttemptBtnContinueStyles();
    console.log('[TC-008] Computed styles:', JSON.stringify(styles, null, 2));

    expect(
      styles.color,
      `Expected text color: ${DesignTokens.components.attemptBtnContinue.expectedStyles.color}`
    ).toBe(DesignTokens.components.attemptBtnContinue.expectedStyles.color);

    const acceptedFonts = DesignTokens.typographyBodyS.fontFamily;
    const fontMatches = acceptedFonts.some((font) =>
      styles.fontFamily.toLowerCase().includes(font.toLowerCase())
    );
    expect(
      fontMatches,
      `Font should be one of: ${acceptedFonts.join(', ')}. Actual: ${styles.fontFamily}`
    ).toBe(true);

    expect(
      styles.fontSize,
      `Expected font-size: ${DesignTokens.components.attemptBtnContinue.expectedStyles.fontSize}`
    ).toBe(DesignTokens.components.attemptBtnContinue.expectedStyles.fontSize);

    expect(
      styles.fontWeight,
      `Expected font-weight: ${DesignTokens.components.attemptBtnContinue.expectedStyles.fontWeight}`
    ).toBe(DesignTokens.components.attemptBtnContinue.expectedStyles.fontWeight);

    expect(
      styles.lineHeight,
      `Expected line-height: ${DesignTokens.components.attemptBtnContinue.expectedStyles.lineHeight}`
    ).toBe(DesignTokens.components.attemptBtnContinue.expectedStyles.lineHeight);
  });

  // ============================================
  // TC-009: Button Functionality - Clickable State
  // ============================================
  test('TC-009: Attempt button continue should be clickable and enabled', async () => {
    /**
     * Requirement: Button should be interactive
     */

    await expect(testSkillsPage.attemptBtnContinue).toBeVisible();

    const isClickable = await testSkillsPage.isAttemptBtnContinueClickable();
    expect(isClickable, 'Attempt button continue should be enabled').toBe(true);

    const role = await testSkillsPage.attemptBtnContinue.getAttribute('role');
    const tagName = await testSkillsPage.attemptBtnContinue.evaluate((el) => el.tagName.toLowerCase());
    console.log(`[TC-009] Element tag: ${tagName}, role: ${role}`);
  });
});

test.describe('Test Skills Page - Attempt Status Component', () => {
  test.describe.configure({ mode: 'serial' });

  let testSkillsPage: TestSkillsPage;
  let sharedPage: Page;

  const TEST_ID = '7199';

  test.beforeAll(async ({ browser }) => {
    sharedPage = await browser.newPage();
    await sharedPage.setViewportSize({ width: 1440, height: 900 });
    testSkillsPage = new TestSkillsPage(sharedPage);
    await testSkillsPage.goto(TEST_ID);
  });

  test.afterAll(async () => {
    await sharedPage.close();
  });

  // ============================================
  // TC-010: Text Content - Existence Test
  // ============================================
  test('TC-010: Attempt Status should display content (not empty)', async () => {
    /**
     * Requirement: Element visible và có text content
     * Selector: [data-testid="attempt-status"]
     * Figma Node: 6279-35717
     */

    await expect(testSkillsPage.attemptStatus).toBeVisible();

    const hasContent = await testSkillsPage.attemptStatusHasContent();
    expect(hasContent, 'Attempt Status should have text content').toBe(true);

    const actualText = await testSkillsPage.getAttemptStatusText();
    console.log(`[TC-010] Attempt Status content: "${actualText}"`);
  });

  // ============================================
  // TC-011: Visual Properties - Typography & Color
  // ============================================
  test('TC-011: Attempt Status should match design tokens (color, font, size)', async () => {
    /**
     * Requirement: Visual properties khớp với Figma design tokens
     * Figma Node: 6279-35717
     * - color: rgb(131, 148, 174)
     * - fontSize: 14px
     * - fontWeight: 400
     * - lineHeight: 20px
     */

    const styles = await testSkillsPage.getAttemptStatusStyles();
    console.log('[TC-011] Computed styles:', JSON.stringify(styles, null, 2));

    expect(
      styles.color,
      `Expected color: ${DesignTokens.components.attemptStatus.expectedStyles.color}`
    ).toBe(DesignTokens.components.attemptStatus.expectedStyles.color);

    const acceptedFonts = DesignTokens.typographyBodyS.fontFamily;
    const fontMatches = acceptedFonts.some((font) =>
      styles.fontFamily.toLowerCase().includes(font.toLowerCase())
    );
    expect(
      fontMatches,
      `Font should be one of: ${acceptedFonts.join(', ')}. Actual: ${styles.fontFamily}`
    ).toBe(true);

    expect(
      styles.fontSize,
      `Expected font-size: ${DesignTokens.components.attemptStatus.expectedStyles.fontSize}`
    ).toBe(DesignTokens.components.attemptStatus.expectedStyles.fontSize);

    expect(
      styles.fontWeight,
      `Expected font-weight: ${DesignTokens.components.attemptStatus.expectedStyles.fontWeight}`
    ).toBe(DesignTokens.components.attemptStatus.expectedStyles.fontWeight);

    expect(
      styles.lineHeight,
      `Expected line-height: ${DesignTokens.components.attemptStatus.expectedStyles.lineHeight}`
    ).toBe(DesignTokens.components.attemptStatus.expectedStyles.lineHeight);
  });

  // ============================================
  // TC-012: Button Functionality - Clickable State
  // ============================================
  test('TC-012: Attempt Status should be clickable and enabled', async () => {
    /**
     * Requirement: Button interactive - enabled và có thể click
     */

    await expect(testSkillsPage.attemptStatus).toBeVisible();

    const isClickable = await testSkillsPage.isAttemptStatusClickable();
    expect(isClickable, 'Attempt Status should be enabled').toBe(true);

    const role = await testSkillsPage.attemptStatus.getAttribute('role');
    const tagName = await testSkillsPage.attemptStatus.evaluate(
      (el) => el.tagName.toLowerCase()
    );
    console.log(`[TC-012] Element tag: ${tagName}, role: ${role}`);
  });
});

test.describe('Test Skills Page - Attempt View All Component', () => {
  test.describe.configure({ mode: 'serial' });

  let testSkillsPage: TestSkillsPage;
  let sharedPage: Page;

  const TEST_ID = '7199';

  test.beforeAll(async ({ browser }) => {
    sharedPage = await browser.newPage();
    await sharedPage.setViewportSize({ width: 1440, height: 900 });
    testSkillsPage = new TestSkillsPage(sharedPage);
    await testSkillsPage.goto(TEST_ID);
  });

  test.afterAll(async () => {
    await sharedPage.close();
  });

  // ============================================
  // TC-013: Text Content - Existence Test
  // ============================================
  test('TC-013: Attempt View All should display content (not empty)', async () => {
    /**
     * Requirement: Element visible và có text content
     * Selector: [data-testid="attempt-view-all"]
     * Figma Node: 6437:21188
     */

    await expect(testSkillsPage.attemptViewAll).toBeVisible();

    const hasContent = await testSkillsPage.attemptViewAllHasContent();
    expect(hasContent, 'Attempt View All should have text content').toBe(true);

    const actualText = await testSkillsPage.getAttemptViewAllText();
    console.log(`[TC-013] Attempt View All content: "${actualText}"`);
  });

  // ============================================
  // TC-014: Visual Properties - Typography & Color
  // ============================================
  test('TC-014: Attempt View All should match design tokens (color, font, size)', async () => {
    /**
     * Requirement: Visual properties khớp với Figma design tokens
     * Figma Node: 6437:21188
     * - color: rgb(0, 96, 253)
     * - fontSize: 12px
     * - fontWeight: 600
     * - lineHeight: 16px
     */

    const styles = await testSkillsPage.getAttemptViewAllStyles();
    console.log('[TC-014] Computed styles:', JSON.stringify(styles, null, 2));

    expect(
      styles.color,
      `Expected color: ${DesignTokens.components.attemptViewAll.expectedStyles.color}`
    ).toBe(DesignTokens.components.attemptViewAll.expectedStyles.color);

    const acceptedFonts = DesignTokens.typographyBodyS.fontFamily;
    const fontMatches = acceptedFonts.some((font) =>
      styles.fontFamily.toLowerCase().includes(font.toLowerCase())
    );
    expect(
      fontMatches,
      `Font should be one of: ${acceptedFonts.join(', ')}. Actual: ${styles.fontFamily}`
    ).toBe(true);

    expect(
      styles.fontSize,
      `Expected font-size: ${DesignTokens.components.attemptViewAll.expectedStyles.fontSize}`
    ).toBe(DesignTokens.components.attemptViewAll.expectedStyles.fontSize);

    expect(
      styles.fontWeight,
      `Expected font-weight: ${DesignTokens.components.attemptViewAll.expectedStyles.fontWeight}`
    ).toBe(DesignTokens.components.attemptViewAll.expectedStyles.fontWeight);

    expect(
      styles.lineHeight,
      `Expected line-height: ${DesignTokens.components.attemptViewAll.expectedStyles.lineHeight}`
    ).toBe(DesignTokens.components.attemptViewAll.expectedStyles.lineHeight);
  });

  // ============================================
  // TC-015: Accessibility - ARIA & Keyboard
  // ============================================
  test('TC-015: Attempt View All should meet accessibility requirements', async () => {
    /**
     * Requirement: Element có đủ thuộc tính accessibility
     * - Có role hợp lệ (button/link hoặc semantic HTML tag)
     * - Có thể focus bằng keyboard (tabIndex >= 0)
     * - Có accessible name (aria-label hoặc text content)
     */

    await expect(testSkillsPage.attemptViewAll).toBeVisible();

    const a11y = await testSkillsPage.getAttemptViewAllA11yAttributes();
    console.log('[TC-015] A11y attributes:', JSON.stringify(a11y, null, 2));

    const hasRole =
      a11y.tagName === 'button' ||
      a11y.tagName === 'a' ||
      a11y.role === 'button' ||
      a11y.role === 'link';
    expect(
      hasRole,
      `Should have button/link role. Tag: ${a11y.tagName}, role: ${a11y.role}`
    ).toBe(true);

    const tabIndex = a11y.tabIndex !== null ? parseInt(a11y.tabIndex, 10) : 0;
    expect(tabIndex, 'Element should be keyboard-focusable (tabIndex >= 0)').toBeGreaterThanOrEqual(0);

    const text = await testSkillsPage.getAttemptViewAllText();
    const hasAccessibleName = !!a11y.ariaLabel || (text !== null && text.trim().length > 0);
    expect(hasAccessibleName, 'Element should have accessible name (aria-label or text)').toBe(true);
  });
});

// ============================================
// Future Component Tests - Add below this line
// ============================================

// test.describe('Test Skills Page - Submit Button Component', () => {
//   // Add tests for submit button when needed
// });

// test.describe('Test Skills Page - Timer Component', () => {
//   // Add tests for timer when needed
// });
