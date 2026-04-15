#!/usr/bin/env node

/**
 * Quick Component Code Generator
 * 
 * Tạo code snippets để copy-paste vào các file.
 * Script này KHÔNG cần Figma API - bạn input tokens thủ công.
 * 
 * Usage:
 *   npx ts-node scripts/generate-component.ts
 * 
 * Hoặc với args:
 *   npx ts-node scripts/generate-component.ts \
 *     --node-id="6268:18776" \
 *     --testid="nav-btn-prev" \
 *     --name="navBtnPrev" \
 *     --type="button" \
 *     --color="rgb(31, 36, 46)" \
 *     --font-size="14px" \
 *     --font-weight="600" \
 *     --line-height="20px" \
 *     --font-family="Inter" \
 *     --bg-color="rgb(255, 255, 255)" \
 *     --border-radius="999px"
 */

import * as readline from 'readline';

// ============================================
// TYPES
// ============================================

interface ComponentConfig {
  nodeId: string;
  testId: string;
  name: string;
  componentType: 'text' | 'button' | 'input' | 'container';
  tokens: {
    color: string;
    fontSize: string;
    fontWeight: string;
    lineHeight: string;
    fontFamily: string;
    backgroundColor?: string;
    borderRadius?: string;
  };
}

// ============================================
// CODE GENERATORS
// ============================================

function generateDesignTokensCode(config: ComponentConfig): string {
  const { name, nodeId, testId, componentType, tokens } = config;
  const isButton = componentType === 'button';
  
  let code = `    // === ADD TO config/design-tokens.ts (inside components object) ===
    ${name}: {
      selector: '[data-testid="${testId}"]',
      fallbackSelector: '[data-node-id="${nodeId}"]',
      expectedStyles: {
        color: '${tokens.color}',
        fontSize: '${tokens.fontSize}',
        fontWeight: '${tokens.fontWeight}',
        lineHeight: '${tokens.lineHeight}',`;
  
  if (isButton && tokens.backgroundColor) {
    code += `
        backgroundColor: '${tokens.backgroundColor}',`;
  }
  if (isButton && tokens.borderRadius) {
    code += `
        borderRadius: '${tokens.borderRadius}',`;
  }
  
  code += `
      },
    },`;
  
  return code;
}

function generateLocatorCode(config: ComponentConfig): string {
  const { name, testId, componentType } = config;
  const typeDesc: Record<string, string> = {
    text: 'Text element',
    button: 'Button element',
    input: 'Input element',
    container: 'Container element',
  };
  
  return `
  // === ADD TO pages/TestSkillsPage.ts (LOCATORS section) ===
  /** ${typeDesc[componentType]} - ${testId} */
  readonly ${name}: Locator;

  // === ADD TO constructor ===
  this.${name} = page.locator(
    DesignTokens.components.${name}.selector
  );`;
}

function generateMethodsCode(config: ComponentConfig): string {
  const { name, componentType, tokens } = config;
  const Name = name.charAt(0).toUpperCase() + name.slice(1);
  const isButton = componentType === 'button';
  
  let code = `
  // === ADD TO pages/TestSkillsPage.ts (before closing brace) ===
  
  // ============================================
  // ${name.toUpperCase()} - Assertions & Helpers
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
    fontFamily: string;${isButton ? `
    backgroundColor: string;
    borderRadius: string;` : ''}
  }> {
    await this.${name}.waitFor({ state: 'visible' });
    return await this.${name}.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        color: styles.color,
        fontSize: styles.fontSize,
        fontWeight: styles.fontWeight,
        lineHeight: styles.lineHeight,
        fontFamily: styles.fontFamily,${isButton ? `
        backgroundColor: styles.backgroundColor,
        borderRadius: styles.borderRadius,` : ''}
      };
    });
  }

  async assert${Name}TextColor(): Promise<void> {
    const styles = await this.get${Name}Styles();
    const expectedColor = DesignTokens.components.${name}.expectedStyles.color;
    expect(styles.color, \`Color should be \${expectedColor}\`).toBe(expectedColor);
  }

  async assert${Name}FontFamily(): Promise<void> {
    const styles = await this.get${Name}Styles();
    const acceptedFonts = ['${tokens.fontFamily}'];
    const hasValidFont = this.fontFamilyMatches(styles.fontFamily, acceptedFonts);
    expect(hasValidFont, \`Font should be: \${acceptedFonts.join(', ')}\`).toBe(true);
  }

  async assert${Name}FontSize(): Promise<void> {
    const styles = await this.get${Name}Styles();
    const expected = DesignTokens.components.${name}.expectedStyles.fontSize;
    expect(styles.fontSize, \`Font size should be \${expected}\`).toBe(expected);
  }

  async assert${Name}FontWeight(): Promise<void> {
    const styles = await this.get${Name}Styles();
    const expected = DesignTokens.components.${name}.expectedStyles.fontWeight;
    expect(styles.fontWeight, \`Font weight should be \${expected}\`).toBe(expected);
  }

  async assert${Name}LineHeight(): Promise<void> {
    const styles = await this.get${Name}Styles();
    const expected = DesignTokens.components.${name}.expectedStyles.lineHeight;
    expect(styles.lineHeight, \`Line height should be \${expected}\`).toBe(expected);
  }`;

  if (isButton) {
    code += `

  async assert${Name}BackgroundColor(): Promise<void> {
    const styles = await this.get${Name}Styles();
    const expected = DesignTokens.components.${name}.expectedStyles.backgroundColor;
    expect(styles.backgroundColor, \`Background should be \${expected}\`).toBe(expected);
  }

  async assert${Name}BorderRadius(): Promise<void> {
    const styles = await this.get${Name}Styles();
    const expected = DesignTokens.components.${name}.expectedStyles.borderRadius;
    expect(styles.borderRadius, \`Border radius should be \${expected}\`).toBe(expected);
  }

  async is${Name}Clickable(): Promise<boolean> {
    await this.${name}.waitFor({ state: 'visible' });
    return await this.${name}.isEnabled();
  }

  async click${Name}(): Promise<void> {
    await this.${name}.waitFor({ state: 'visible' });
    await this.${name}.click();
  }`;
  }

  code += `

  async assert${Name}VisualProperties(): Promise<void> {
    await this.assert${Name}TextColor();
    await this.assert${Name}FontFamily();
    await this.assert${Name}FontSize();
    await this.assert${Name}FontWeight();
    await this.assert${Name}LineHeight();${isButton ? `
    await this.assert${Name}BackgroundColor();
    await this.assert${Name}BorderRadius();` : ''}
  }`;

  return code;
}

function generateTestCasesCode(config: ComponentConfig, tcStartNumber: number): string {
  const { name, nodeId, testId, componentType, tokens } = config;
  const Name = name.charAt(0).toUpperCase() + name.slice(1);
  const isButton = componentType === 'button';
  
  const tc1 = String(tcStartNumber).padStart(3, '0');
  const tc2 = String(tcStartNumber + 1).padStart(3, '0');
  const tc3 = String(tcStartNumber + 2).padStart(3, '0');
  
  let code = `
// === ADD TO tests/test-skills-page.spec.ts ===

test.describe('Test Skills Page - ${Name} Component', () => {
  let testSkillsPage: TestSkillsPage;
  const TEST_ID = '7199';

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    testSkillsPage = new TestSkillsPage(page);
    await testSkillsPage.goto(TEST_ID);
  });

  test('TC-${tc1}: ${Name} should display content (not empty)', async () => {
    /**
     * Selector: data-testid="${testId}"
     * Figma Node: ${nodeId}
     */
    await expect(testSkillsPage.${name}).toBeVisible();
    const hasContent = await testSkillsPage.${name}HasContent();
    expect(hasContent, '${Name} should have text content').toBe(true);
    
    const actualText = await testSkillsPage.get${Name}Text();
    console.log(\`[TC-${tc1}] ${Name} content: "\${actualText}"\`);
  });

  test('TC-${tc2}: ${Name} should match design tokens', async () => {
    /**
     * Design Tokens from Figma node ${nodeId}:
     * - Color: ${tokens.color}
     * - Font: ${tokens.fontFamily}
     * - Size: ${tokens.fontSize}
     * - Weight: ${tokens.fontWeight}
     * - Line-height: ${tokens.lineHeight}${isButton ? `
     * - Background: ${tokens.backgroundColor}
     * - Border Radius: ${tokens.borderRadius}` : ''}
     */
    const styles = await testSkillsPage.get${Name}Styles();
    console.log('[TC-${tc2}] Computed styles:', JSON.stringify(styles, null, 2));

    expect(styles.color).toBe(DesignTokens.components.${name}.expectedStyles.color);
    expect(styles.fontSize).toBe(DesignTokens.components.${name}.expectedStyles.fontSize);
    expect(styles.fontWeight).toBe(DesignTokens.components.${name}.expectedStyles.fontWeight);
    expect(styles.lineHeight).toBe(DesignTokens.components.${name}.expectedStyles.lineHeight);${isButton ? `
    expect(styles.backgroundColor).toBe(DesignTokens.components.${name}.expectedStyles.backgroundColor);
    expect(styles.borderRadius).toBe(DesignTokens.components.${name}.expectedStyles.borderRadius);` : ''}
  });`;

  if (isButton) {
    code += `

  test('TC-${tc3}: ${Name} should be clickable and enabled', async () => {
    await expect(testSkillsPage.${name}).toBeVisible();
    const isClickable = await testSkillsPage.is${Name}Clickable();
    expect(isClickable, '${Name} should be enabled').toBe(true);
  });`;
  }

  code += `
});`;

  return code;
}

// ============================================
// CLI
// ============================================

async function promptUser(): Promise<ComponentConfig> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const ask = (q: string, defaultVal?: string): Promise<string> => {
    const prompt = defaultVal ? `${q} (default: ${defaultVal}): ` : `${q}: `;
    return new Promise((resolve) => {
      rl.question(prompt, (answer) => {
        resolve(answer.trim() || defaultVal || '');
      });
    });
  };

  console.log('\n🚀 Quick Component Code Generator\n');
  console.log('Enter design tokens from Figma:\n');

  const nodeId = await ask('Figma Node ID (e.g., 6268:18776)');
  const testId = await ask('Web data-testid (e.g., nav-btn-prev)');
  const name = await ask('Variable name', toCamelCase(testId));
  
  console.log('\nComponent type: 1=text, 2=button, 3=input, 4=container');
  const typeChoice = await ask('Choose', '1');
  const typeMap: Record<string, 'text' | 'button' | 'input' | 'container'> = {
    '1': 'text', '2': 'button', '3': 'input', '4': 'container',
  };
  const componentType = typeMap[typeChoice] || 'text';

  console.log('\n--- Design Tokens ---');
  const color = await ask('Text color (rgb)', 'rgb(31, 36, 46)');
  const fontSize = await ask('Font size', '14px');
  const fontWeight = await ask('Font weight', '600');
  const lineHeight = await ask('Line height', '20px');
  const fontFamily = await ask('Font family', 'Inter');
  
  let backgroundColor, borderRadius;
  if (componentType === 'button') {
    backgroundColor = await ask('Background color', 'rgb(255, 255, 255)');
    borderRadius = await ask('Border radius', '999px');
  }

  rl.close();

  return {
    nodeId,
    testId,
    name,
    componentType,
    tokens: {
      color,
      fontSize,
      fontWeight,
      lineHeight,
      fontFamily,
      backgroundColor,
      borderRadius,
    },
  };
}

function toCamelCase(str: string): string {
  return str.replace(/[-_](.)/g, (_, c) => c.toUpperCase());
}

function parseArgs(): Partial<ComponentConfig> | null {
  const args = process.argv.slice(2);
  if (args.length === 0) return null;
  
  const get = (key: string): string | undefined => {
    const arg = args.find(a => a.startsWith(`--${key}=`));
    return arg?.split('=')[1];
  };
  
  const nodeId = get('node-id');
  const testId = get('testid');
  if (!nodeId || !testId) return null;
  
  return {
    nodeId,
    testId,
    name: get('name') || toCamelCase(testId),
    componentType: (get('type') as any) || 'text',
    tokens: {
      color: get('color') || 'rgb(31, 36, 46)',
      fontSize: get('font-size') || '14px',
      fontWeight: get('font-weight') || '600',
      lineHeight: get('line-height') || '20px',
      fontFamily: get('font-family') || 'Inter',
      backgroundColor: get('bg-color'),
      borderRadius: get('border-radius'),
    },
  };
}

// ============================================
// MAIN
// ============================================

async function main() {
  let config: ComponentConfig;
  
  const argsConfig = parseArgs();
  if (argsConfig && argsConfig.nodeId && argsConfig.testId) {
    config = argsConfig as ComponentConfig;
  } else {
    config = await promptUser();
  }

  console.log('\n' + '='.repeat(60));
  console.log('📋 GENERATED CODE - Copy & paste into respective files');
  console.log('='.repeat(60));

  console.log('\n\n' + '─'.repeat(60));
  console.log('📄 FILE 1: config/design-tokens.ts');
  console.log('─'.repeat(60));
  console.log(generateDesignTokensCode(config));

  console.log('\n\n' + '─'.repeat(60));
  console.log('📄 FILE 2: pages/TestSkillsPage.ts (Locators)');
  console.log('─'.repeat(60));
  console.log(generateLocatorCode(config));

  console.log('\n\n' + '─'.repeat(60));
  console.log('📄 FILE 2: pages/TestSkillsPage.ts (Methods)');
  console.log('─'.repeat(60));
  console.log(generateMethodsCode(config));

  console.log('\n\n' + '─'.repeat(60));
  console.log('📄 FILE 3: tests/test-skills-page.spec.ts');
  console.log('─'.repeat(60));
  console.log(generateTestCasesCode(config, 7)); // Start from TC-007

  console.log('\n\n' + '='.repeat(60));
  console.log('✅ Done! Copy the code above into respective files.');
  console.log('='.repeat(60) + '\n');
}

main();
