#!/usr/bin/env node

/**
 * Test Case Generator Script
 *
 * Tự động thêm test cases vào spec file và methods vào page object
 * dựa trên component đã đăng ký trong design-tokens.ts.
 *
 * Usage:
 *   npx ts-node script/add-tests.ts --testid="nav-btn-prev" --tc-types=existence,visual,click
 *   npx ts-node script/add-tests.ts --testid="attempt-btn-continue" --tc-types=hover,a11y
 *
 * TC Types:
 *   existence  - Element visible + has non-empty text content
 *   visual     - Typography, color, font, size (từ design tokens)
 *   click      - Button enabled + clickable + role check
 *   hover      - Hover state visual feedback
 *   a11y       - Accessibility: role, aria-label, tabIndex
 *
 * Requirements:
 *   - Component phải đã được đăng ký bằng add-component.ts trước
 */

import * as fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

// ============================================
// CONFIGURATION
// ============================================

const CONFIG = {
  designTokensPath: './config/design-tokens.ts',
  pageObjectPath: './pages/TestSkillsPage.ts',
  testSpecPath: './tests/test-skills-page.spec.ts',
  defaultTestId: '7199',
};

type TcType = 'existence' | 'visual' | 'click' | 'hover' | 'a11y';

const ALL_TC_TYPES: TcType[] = ['existence', 'visual', 'click', 'hover', 'a11y'];

const TC_TYPE_LABEL: Record<TcType, string> = {
  existence: 'Existence Test',
  visual: 'Visual Properties',
  click: 'Clickable State',
  hover: 'Hover State',
  a11y: 'Accessibility',
};

interface ScriptInput {
  testId: string;
  name: string;       // camelCase derived from testId
  tcTypes: TcType[];
}

interface ComponentTokens {
  selector: string;
  nodeId: string;
  expectedStyles: Record<string, string>;
  hasBackgroundColor: boolean;
  hasBorderRadius: boolean;
}

// ============================================
// HELPERS
// ============================================

function toCamelCase(str: string): string {
  return str
    .replace(/[-_](.)/g, (_, char: string) => char.toUpperCase())
    .replace(/^(.)/, (_, char: string) => char.toLowerCase());
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function toDisplayName(testId: string): string {
  return testId
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function padTc(n: number): string {
  return String(n).padStart(3, '0');
}

function getNextTcNumber(specContent: string): number {
  const matches = specContent.match(/TC-(\d+)/g);
  if (!matches || matches.length === 0) return 1;
  const nums = matches.map((m) => parseInt(m.replace('TC-', ''), 10));
  return Math.max(...nums) + 1;
}

// ============================================
// DESIGN TOKEN READER
// ============================================

/**
 * Extract the raw text block for a component from design-tokens.ts
 * using brace-counting to find the exact closing brace.
 */
function readComponentBlock(content: string, name: string): string | null {
  const componentsMarker = 'components: {';
  const componentsStart = content.indexOf(componentsMarker);
  if (componentsStart === -1) return null;

  // Find "  name: {" within the components block
  const marker = `${name}: {`;
  const blockStart = content.indexOf(marker, componentsStart);
  if (blockStart === -1) return null;

  const openBrace = content.indexOf('{', blockStart);
  let depth = 0;
  let closingBrace = -1;

  for (let i = openBrace; i < content.length; i++) {
    if (content[i] === '{') depth++;
    else if (content[i] === '}') {
      depth--;
      if (depth === 0) {
        closingBrace = i;
        break;
      }
    }
  }

  if (closingBrace === -1) return null;
  return content.slice(openBrace, closingBrace + 1);
}

function readComponentTokens(name: string): ComponentTokens | null {
  const content = fs.readFileSync(CONFIG.designTokensPath, 'utf-8');
  const block = readComponentBlock(content, name);
  if (!block) return null;

  // selector
  const selectorMatch = block.match(/selector:\s*'([^']+)'/);
  const selector = selectorMatch ? selectorMatch[1] : `[data-testid="${name}"]`;

  // nodeId from fallbackSelector: '[data-node-id="6279:35718"]'
  const fallbackMatch = block.match(/fallbackSelector:\s*'\[data-node-id="([^"]+)"\]'/);
  const nodeId = fallbackMatch ? fallbackMatch[1] : '';

  // expectedStyles block
  const stylesBlockMatch = block.match(/expectedStyles:\s*\{([\s\S]*?)\}/);
  const expectedStyles: Record<string, string> = {};
  if (stylesBlockMatch) {
    for (const entry of stylesBlockMatch[1].matchAll(/(\w+):\s*'([^']+)'/g)) {
      expectedStyles[entry[1]] = entry[2];
    }
  }

  return {
    selector,
    nodeId,
    expectedStyles,
    hasBackgroundColor: 'backgroundColor' in expectedStyles,
    hasBorderRadius: 'borderRadius' in expectedStyles,
  };
}

// ============================================
// PAGE OBJECT METHOD GENERATORS
// ============================================

function methodExists(content: string, methodName: string): boolean {
  return content.includes(`async ${methodName}(`);
}

function generateHoverMethods(name: string): string {
  const Name = capitalize(name);
  return `
  // ============================================
  // ${name.toUpperCase()} - Hover state helpers
  // ============================================

  async get${Name}HoverStyles(): Promise<{
    color: string;
    backgroundColor: string;
    borderColor: string;
    opacity: string;
  }> {
    await this.${name}.waitFor({ state: 'visible' });
    await this.${name}.hover();

    return await this.${name}.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        color: styles.color,
        backgroundColor: styles.backgroundColor,
        borderColor: styles.borderColor,
        opacity: styles.opacity,
      };
    });
  }`;
}

function generateA11yMethods(name: string): string {
  const Name = capitalize(name);
  return `
  // ============================================
  // ${name.toUpperCase()} - Accessibility helpers
  // ============================================

  async get${Name}A11yAttributes(): Promise<{
    role: string | null;
    ariaLabel: string | null;
    ariaDescribedBy: string | null;
    tabIndex: string | null;
    tagName: string;
  }> {
    await this.${name}.waitFor({ state: 'visible' });

    return await this.${name}.evaluate((el) => ({
      role: el.getAttribute('role'),
      ariaLabel: el.getAttribute('aria-label'),
      ariaDescribedBy: el.getAttribute('aria-describedby'),
      tabIndex: el.getAttribute('tabindex'),
      tagName: el.tagName.toLowerCase(),
    }));
  }`;
}

function generateClickMethods(name: string): string {
  const Name = capitalize(name);
  return `
  // ============================================
  // ${name.toUpperCase()} - Click helpers
  // ============================================

  async is${Name}Clickable(): Promise<boolean> {
    await this.${name}.waitFor({ state: 'visible' });
    return await this.${name}.isEnabled();
  }

  async click${Name}(): Promise<void> {
    await this.${name}.waitFor({ state: 'visible' });
    await this.${name}.click();
  }`;
}

function insertBeforeClassEnd(content: string, newMethods: string): string {
  // Find the last closing brace of the class (the final '}' in file)
  // regardless of trailing whitespace/newlines
  const lastBrace = content.lastIndexOf('\n}');
  if (lastBrace === -1) {
    console.error('❌ Could not find class closing brace in TestSkillsPage.ts');
    return content;
  }
  return content.slice(0, lastBrace) + newMethods + '\n}' + content.slice(lastBrace + 2);
}

function generateExistenceVisualMethods(name: string, tokens: ComponentTokens): string {
  const Name = capitalize(name);
  const extraStyles = [
    tokens.hasBackgroundColor ? '    backgroundColor: string;' : '',
    tokens.hasBorderRadius   ? '    borderRadius: string;'     : '',
  ].filter(Boolean).join('\n');

  const extraReturns = [
    tokens.hasBackgroundColor ? '        backgroundColor: styles.backgroundColor,' : '',
    tokens.hasBorderRadius   ? '        borderRadius: styles.borderRadius,'         : '',
  ].filter(Boolean).join('\n');

  return `
  // ============================================
  // ${name.toUpperCase()} - Existence & Visual helpers
  // ============================================

  async get${Name}Text(): Promise<string | null> {
    await this.${name}.waitFor({ state: 'visible' });
    return await this.${name}.textContent();
  }

  async ${name}HasContent(): Promise<boolean> {
    const text = await this.get${Name}Text();
    return text !== null && text.trim().length > 0;
  }

  async get${Name}Styles(): Promise<{
    color: string;
    fontSize: string;
    fontWeight: string;
    lineHeight: string;
    fontFamily: string;
${extraStyles}
  }> {
    await this.${name}.waitFor({ state: 'visible' });
    return await this.${name}.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        color: styles.color,
        fontSize: styles.fontSize,
        fontWeight: styles.fontWeight,
        lineHeight: styles.lineHeight,
        fontFamily: styles.fontFamily,
${extraReturns}
      };
    });
  }`;
}

function addPageObjectMethods(input: ScriptInput, tokens: ComponentTokens): void {
  let content = fs.readFileSync(CONFIG.pageObjectPath, 'utf-8');
  let changed = false;

  const Name = capitalize(input.name);

  const needsExistenceVisual =
    (input.tcTypes.includes('existence') || input.tcTypes.includes('visual')) &&
    !methodExists(content, `get${Name}Text`);

  if (needsExistenceVisual) {
    content = insertBeforeClassEnd(content, generateExistenceVisualMethods(input.name, tokens));
    changed = true;
    console.log(`   + Added get${Name}Text / ${input.name}HasContent / get${Name}Styles`);
  }

  if (input.tcTypes.includes('click') && !methodExists(content, `is${Name}Clickable`)) {
    content = insertBeforeClassEnd(content, generateClickMethods(input.name));
    changed = true;
    console.log(`   + Added is${Name}Clickable / click${Name}`);
  }

  if (input.tcTypes.includes('hover') && !methodExists(content, `get${Name}HoverStyles`)) {
    content = insertBeforeClassEnd(content, generateHoverMethods(input.name));
    changed = true;
    console.log(`   + Added get${Name}HoverStyles`);
  }

  if (input.tcTypes.includes('a11y') && !methodExists(content, `get${Name}A11yAttributes`)) {
    content = insertBeforeClassEnd(content, generateA11yMethods(input.name));
    changed = true;
    console.log(`   + Added get${Name}A11yAttributes`);
  }

  if (changed) {
    fs.writeFileSync(CONFIG.pageObjectPath, content);
    console.log('✅ TestSkillsPage.ts updated!');
  } else {
    console.log('ℹ️  TestSkillsPage.ts: all required methods already exist, skipping.');
  }
}

// ============================================
// TEST CASE GENERATORS (1 function per TC type)
// ============================================

function generateExistenceTC(input: ScriptInput, tokens: ComponentTokens, tcNum: number): string {
  const Name = capitalize(input.name);
  const displayName = toDisplayName(input.testId);
  const tc = padTc(tcNum);

  return `
  // ============================================
  // TC-${tc}: Text Content - Existence Test
  // ============================================
  test('TC-${tc}: ${displayName} should display content (not empty)', async () => {
    /**
     * Requirement: Element visible và có text content
     * Selector: ${tokens.selector}
     * Figma Node: ${tokens.nodeId}
     */

    await expect(testSkillsPage.${input.name}).toBeVisible();

    const hasContent = await testSkillsPage.${input.name}HasContent();
    expect(hasContent, '${displayName} should have text content').toBe(true);

    const actualText = await testSkillsPage.get${Name}Text();
    console.log(\`[TC-${tc}] ${displayName} content: "\${actualText}"\`);
  });`;
}

function generateVisualTC(input: ScriptInput, tokens: ComponentTokens, tcNum: number): string {
  const Name = capitalize(input.name);
  const displayName = toDisplayName(input.testId);
  const tc = padTc(tcNum);

  const styleComment = Object.entries(tokens.expectedStyles)
    .map(([k, v]) => `     * - ${k}: ${v}`)
    .join('\n');

  const extraTitle = tokens.hasBackgroundColor ? ', background, radius' : '';

  let assertions = `
    // Assert Text Color
    expect(
      styles.color,
      \`Expected color: \${DesignTokens.components.${input.name}.expectedStyles.color}\`
    ).toBe(DesignTokens.components.${input.name}.expectedStyles.color);

    // Assert Font Family
    const acceptedFonts = DesignTokens.typographyBodyS.fontFamily;
    const fontMatches = acceptedFonts.some((font) =>
      styles.fontFamily.toLowerCase().includes(font.toLowerCase())
    );
    expect(
      fontMatches,
      \`Font should be one of: \${acceptedFonts.join(', ')}. Actual: \${styles.fontFamily}\`
    ).toBe(true);

    // Assert Font Size
    expect(
      styles.fontSize,
      \`Expected font-size: \${DesignTokens.components.${input.name}.expectedStyles.fontSize}\`
    ).toBe(DesignTokens.components.${input.name}.expectedStyles.fontSize);

    // Assert Font Weight
    expect(
      styles.fontWeight,
      \`Expected font-weight: \${DesignTokens.components.${input.name}.expectedStyles.fontWeight}\`
    ).toBe(DesignTokens.components.${input.name}.expectedStyles.fontWeight);

    // Assert Line Height
    expect(
      styles.lineHeight,
      \`Expected line-height: \${DesignTokens.components.${input.name}.expectedStyles.lineHeight}\`
    ).toBe(DesignTokens.components.${input.name}.expectedStyles.lineHeight);`;

  if (tokens.hasBackgroundColor) {
    assertions += `

    // Assert Background Color
    expect(
      styles.backgroundColor,
      \`Expected background: \${DesignTokens.components.${input.name}.expectedStyles.backgroundColor}\`
    ).toBe(DesignTokens.components.${input.name}.expectedStyles.backgroundColor);`;
  }

  if (tokens.hasBorderRadius) {
    assertions += `

    // Assert Border Radius
    expect(
      styles.borderRadius,
      \`Expected border-radius: \${DesignTokens.components.${input.name}.expectedStyles.borderRadius}\`
    ).toBe(DesignTokens.components.${input.name}.expectedStyles.borderRadius);`;
  }

  return `
  // ============================================
  // TC-${tc}: Visual Properties - Typography & Color${tokens.hasBackgroundColor ? ' & Button Styles' : ''}
  // ============================================
  test('TC-${tc}: ${displayName} should match design tokens (color, font, size${extraTitle})', async () => {
    /**
     * Requirement: Visual properties khớp với Figma design tokens
     * Figma Node: ${tokens.nodeId}
${styleComment}
     */

    const styles = await testSkillsPage.get${Name}Styles();
    console.log('[TC-${tc}] Computed styles:', JSON.stringify(styles, null, 2));
${assertions}
  });`;
}

function generateClickTC(input: ScriptInput, tcNum: number): string {
  const Name = capitalize(input.name);
  const displayName = toDisplayName(input.testId);
  const tc = padTc(tcNum);

  return `
  // ============================================
  // TC-${tc}: Button Functionality - Clickable State
  // ============================================
  test('TC-${tc}: ${displayName} should be clickable and enabled', async () => {
    /**
     * Requirement: Button interactive - enabled và có thể click
     */

    await expect(testSkillsPage.${input.name}).toBeVisible();

    const isClickable = await testSkillsPage.is${Name}Clickable();
    expect(isClickable, '${displayName} should be enabled').toBe(true);

    const role = await testSkillsPage.${input.name}.getAttribute('role');
    const tagName = await testSkillsPage.${input.name}.evaluate(
      (el) => el.tagName.toLowerCase()
    );
    console.log(\`[TC-${tc}] Element tag: \${tagName}, role: \${role}\`);
  });`;
}

function generateHoverTC(input: ScriptInput, tcNum: number): string {
  const Name = capitalize(input.name);
  const displayName = toDisplayName(input.testId);
  const tc = padTc(tcNum);

  return `
  // ============================================
  // TC-${tc}: Hover State - Visual Feedback
  // ============================================
  test('TC-${tc}: ${displayName} should show visual feedback on hover', async () => {
    /**
     * Requirement: Hover state thay đổi visual rõ ràng
     * TODO: Cập nhật expected hover values từ Figma design nếu có
     */

    await expect(testSkillsPage.${input.name}).toBeVisible();

    // Capture styles before hover
    const stylesBefore = await testSkillsPage.get${Name}Styles();

    // Capture styles after hover
    const stylesAfter = await testSkillsPage.get${Name}HoverStyles();

    console.log('[TC-${tc}] Before hover:', JSON.stringify(stylesBefore, null, 2));
    console.log('[TC-${tc}] After hover:', JSON.stringify(stylesAfter, null, 2));

    // TODO: Replace with specific expected values from Figma
    // e.g. expect(stylesAfter.backgroundColor).toBe('rgb(...)');
    const hasVisualChange =
      stylesAfter.color !== stylesBefore.color ||
      stylesAfter.backgroundColor !== (stylesBefore as Record<string, string>).backgroundColor ||
      stylesAfter.opacity !== '1';

    console.log(\`[TC-${tc}] Visual change detected on hover: \${hasVisualChange}\`);
  });`;
}

function generateA11yTC(input: ScriptInput, tcNum: number): string {
  const Name = capitalize(input.name);
  const displayName = toDisplayName(input.testId);
  const tc = padTc(tcNum);

  return `
  // ============================================
  // TC-${tc}: Accessibility - ARIA & Keyboard
  // ============================================
  test('TC-${tc}: ${displayName} should meet accessibility requirements', async () => {
    /**
     * Requirement: Element có đủ thuộc tính accessibility
     * - Có role hợp lệ (button/link hoặc semantic HTML tag)
     * - Có thể focus bằng keyboard (tabIndex >= 0)
     * - Có accessible name (aria-label hoặc text content)
     */

    await expect(testSkillsPage.${input.name}).toBeVisible();

    const a11y = await testSkillsPage.get${Name}A11yAttributes();
    console.log('[TC-${tc}] A11y attributes:', JSON.stringify(a11y, null, 2));

    // Should have semantic role or be a native interactive element
    const hasRole =
      a11y.tagName === 'button' ||
      a11y.tagName === 'a' ||
      a11y.role === 'button' ||
      a11y.role === 'link';
    expect(
      hasRole,
      \`Should have button/link role. Tag: \${a11y.tagName}, role: \${a11y.role}\`
    ).toBe(true);

    // Should be keyboard-focusable
    const tabIndex = a11y.tabIndex !== null ? parseInt(a11y.tabIndex, 10) : 0;
    expect(tabIndex, 'Element should be keyboard-focusable (tabIndex >= 0)').toBeGreaterThanOrEqual(0);

    // Should have an accessible name
    const text = await testSkillsPage.get${Name}Text();
    const hasAccessibleName = !!a11y.ariaLabel || (text !== null && text.trim().length > 0);
    expect(hasAccessibleName, 'Element should have accessible name (aria-label or text)').toBe(true);
  });`;
}

function generateTC(
  tcType: TcType,
  input: ScriptInput,
  tokens: ComponentTokens,
  tcNum: number,
): string {
  switch (tcType) {
    case 'existence': return generateExistenceTC(input, tokens, tcNum);
    case 'visual':    return generateVisualTC(input, tokens, tcNum);
    case 'click':     return generateClickTC(input, tcNum);
    case 'hover':     return generateHoverTC(input, tcNum);
    case 'a11y':      return generateA11yTC(input, tcNum);
  }
}

// ============================================
// SPEC FILE UPDATER
// ============================================

/**
 * Find the position of the closing '}' of the describe block
 * that contains describeLabel, using brace-counting.
 */
function findDescribeClosingBrace(content: string, describeLabel: string): number {
  const labelPos = content.indexOf(describeLabel);
  if (labelPos === -1) return -1;

  const openBrace = content.indexOf('{', labelPos);
  if (openBrace === -1) return -1;

  let depth = 0;
  for (let i = openBrace; i < content.length; i++) {
    if (content[i] === '{') depth++;
    else if (content[i] === '}') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function updateTestSpecFile(input: ScriptInput, tokens: ComponentTokens): void {
  console.log('\n📝 Updating test-skills-page.spec.ts...');

  let content = fs.readFileSync(CONFIG.testSpecPath, 'utf-8');
  const displayName = toDisplayName(input.testId);
  const describeLabel = `Test Skills Page - ${displayName} Component`;
  const alreadyHasDescribe = content.includes(describeLabel);

  // Determine which tc-types to skip (already exist)
  const tcTypesToGen: TcType[] = [];

  for (const tcType of input.tcTypes) {
    if (alreadyHasDescribe) {
      // Check if this tc-type's label already exists inside the describe block
      const closingBrace = findDescribeClosingBrace(content, describeLabel);
      const describeBlock = closingBrace !== -1
        ? content.slice(content.indexOf(describeLabel), closingBrace)
        : '';

      if (describeBlock.includes(TC_TYPE_LABEL[tcType])) {
        console.log(`   ⚠️  TC type "${tcType}" already exists in describe block. Skipping.`);
        continue;
      }
    }
    tcTypesToGen.push(tcType);
  }

  if (tcTypesToGen.length === 0) {
    console.log('ℹ️  All requested TC types already exist. Nothing to add.');
    return;
  }

  let startTcNum = getNextTcNumber(content);
  const newTcBlocks = tcTypesToGen.map((tcType) => {
    const block = generateTC(tcType, input, tokens, startTcNum);
    console.log(`   + TC-${padTc(startTcNum)} [${tcType}]`);
    startTcNum++;
    return block;
  });

  if (alreadyHasDescribe) {
    // Insert new TCs before the closing `});` of the existing describe block
    const closingBrace = findDescribeClosingBrace(content, describeLabel);
    let lineStart = closingBrace;
    while (lineStart > 0 && content[lineStart - 1] !== '\n') lineStart--;

    content =
      content.slice(0, lineStart) +
      newTcBlocks.join('\n') + '\n' +
      content.slice(lineStart);
  } else {
    // Create a new describe block
    const newDescribeBlock = `
test.describe('${describeLabel}', () => {
  test.describe.configure({ mode: 'serial' });

  let testSkillsPage: TestSkillsPage;
  let sharedPage: Page;

  const TEST_ID = '${CONFIG.defaultTestId}';

  test.beforeAll(async ({ browser }) => {
    sharedPage = await browser.newPage();
    await sharedPage.setViewportSize({ width: 1440, height: 900 });
    testSkillsPage = new TestSkillsPage(sharedPage);
    await testSkillsPage.goto(TEST_ID);
  });

  test.afterAll(async () => {
    await sharedPage.close();
  });
${newTcBlocks.join('\n')}
});`;

    const futureMarker = '// Future Component Tests';
    const insertPos = content.indexOf(futureMarker);

    if (insertPos !== -1) {
      // Find start of the comment line above
      let lineStart = insertPos;
      while (lineStart > 0 && content[lineStart - 1] !== '\n') lineStart--;
      // Go back one more line (the `// ===...` separator line)
      lineStart--;
      while (lineStart > 0 && content[lineStart - 1] !== '\n') lineStart--;

      content = content.slice(0, lineStart) + newDescribeBlock + '\n\n' + content.slice(lineStart);
    } else {
      content = content.trimEnd() + '\n' + newDescribeBlock + '\n';
    }
  }

  fs.writeFileSync(CONFIG.testSpecPath, content);
  console.log('✅ test-skills-page.spec.ts updated!');
}

// ============================================
// CLI PARSING
// ============================================

function parseArgs(): ScriptInput {
  const args: Record<string, string> = {};

  process.argv.slice(2).forEach((arg) => {
    const eqIdx = arg.indexOf('=');
    if (eqIdx === -1) return;
    const key = arg.slice(0, eqIdx).replace(/^--/, '');
    const val = arg.slice(eqIdx + 1);
    args[key] = val;
  });

  const testId = args['testid'];
  if (!testId) {
    console.error('❌ --testid is required.');
    console.error('   Example: npx ts-node script/add-tests.ts --testid="nav-btn-prev" --tc-types=existence,visual,click');
    process.exit(1);
  }

  const tcTypesRaw = args['tc-types'] || 'existence,visual,click';
  const tcTypes = tcTypesRaw.split(',').map((t) => t.trim() as TcType);

  const invalid = tcTypes.filter((t) => !ALL_TC_TYPES.includes(t));
  if (invalid.length > 0) {
    console.error(`❌ Unknown tc-types: ${invalid.join(', ')}`);
    console.error(`   Valid types: ${ALL_TC_TYPES.join(', ')}`);
    process.exit(1);
  }

  return {
    testId,
    name: toCamelCase(testId),
    tcTypes,
  };
}

// ============================================
// MAIN
// ============================================

function main() {
  const input = parseArgs();

  console.log(`\n📋 Component : ${input.testId} (${input.name})`);
  console.log(`   TC Types  : ${input.tcTypes.join(', ')}`);

  // 1. Verify component is registered in design-tokens.ts
  const tokens = readComponentTokens(input.name);
  if (!tokens) {
    console.error(`\n❌ Component "${input.name}" not found in design-tokens.ts.`);
    console.error('   Run add-component.ts first to register the component:');
    console.error(`   npx ts-node script/add-component.ts --node-id="<figma-node>" --testid="${input.testId}"`);
    process.exit(1);
  }
  console.log(`   Selector  : ${tokens.selector}`);

  // 2. Add page object methods if needed (click/hover/a11y only)
  console.log('\n📝 Checking TestSkillsPage.ts...');
  addPageObjectMethods(input, tokens);

  // 3. Generate and insert test cases into spec file
  updateTestSpecFile(input, tokens);

  console.log('\n✅ Done!');
  console.log('\n📌 Next steps:');
  console.log('   1. Review generated TCs in tests/test-skills-page.spec.ts');
  if (input.tcTypes.includes('hover')) {
    console.log('   2. [hover TC] Cập nhật expected hover values từ Figma design');
  }
  console.log('   3. Run tests: npm test');
}

main();
