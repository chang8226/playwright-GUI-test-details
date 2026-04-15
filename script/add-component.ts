#!/usr/bin/env node

/**
 * Component Generator Script
 * 
 * Tự động thêm component mới vào test suite dựa trên Figma design tokens.
 * 
 * Usage:
 *   npx ts-node scripts/add-component.ts --node-id="6268:18776" --testid="nav-btn-prev" --name="navBtnPrev"
 * 
 * Hoặc interactive mode:
 *   npx ts-node scripts/add-component.ts
 * 
 * Requirements:
 *   - FIGMA_TOKEN trong .env
 *   - FIGMA_FILE_KEY trong .env (optional, có default)
 */

import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';
import dotenv from 'dotenv';

// Load .env file
dotenv.config();

// ============================================
// CONFIGURATION
// ============================================

const CONFIG = {
  figmaFileKey: process.env.FIGMA_FILE_KEY || 'ZNvdne3YGxkaLxfO6FtU5q',
  designTokensPath: './config/design-tokens.ts',
  pageObjectPath: './pages/TestSkillsPage.ts',
  testSpecPath: './tests/test-skills-page.spec.ts',
};

// ============================================
// TYPES
// ============================================

interface ComponentInput {
  nodeId: string;      // Figma node ID, e.g., "6268:18776"
  testId: string;      // data-testid on web, e.g., "nav-btn-prev"
  name: string;        // camelCase name, e.g., "navBtnPrev"
  componentType: 'text' | 'button' | 'input' | 'container';
}

interface ExtractedTokens {
  color: string;
  fontSize: string;
  fontWeight: string;
  lineHeight: string;
  fontFamily: string[];
  backgroundColor?: string;
  borderRadius?: string;
}

// ============================================
// FIGMA API
// ============================================

/**
 * Fetch design tokens từ Figma REST API
 * Requires FIGMA_TOKEN trong .env
 */
async function fetchFigmaTokens(nodeId: string): Promise<ExtractedTokens> {
  const figmaToken = process.env.FIGMA_TOKEN;
  
  if (!figmaToken) {
    console.log('⚠️  FIGMA_TOKEN not found in .env. Using mock data.');
    return getMockTokens();
  }

  console.log(`📡 Fetching Figma tokens for node: ${nodeId}`);
  
  try {
    // Convert node ID format: "6268:18776" -> "6268-18776" for URL
    //const nodeIdForUrl = nodeId.replace(':', '-');
    const normalizedNodeId = nodeId.replace(/-/g, ':'); 
    const nodeIdForUrl = encodeURIComponent(normalizedNodeId);
    
    const response = await fetch(
      `https://api.figma.com/v1/files/${CONFIG.figmaFileKey}/nodes?ids=${nodeIdForUrl}`,
      {
        headers: {
          'X-Figma-Token': figmaToken,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Figma API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    // Parse node data
    // Figma API returns nodes with decoded key (e.g. "6279:35718"), not URL-encoded
    const nodeData = data.nodes[normalizedNodeId];
    if (!nodeData || !nodeData.document) {
      throw new Error(`Node ${nodeId} not found in Figma file`);
    }

    const node = nodeData.document;
    console.log(`✅ Found node: ${node.name} (type: ${node.type})`);

    // Extract tokens from node
    return extractTokensFromNode(node);

  } catch (error) {
    console.error('❌ Figma API error:', error);
    console.log('⚠️  Falling back to mock data.');
    return getMockTokens();
  }
}

/**
 * Extract design tokens từ Figma node data
 */
function extractTokensFromNode(node: any): ExtractedTokens {
  const tokens: ExtractedTokens = {
    color: 'rgb(31, 36, 46)',
    fontSize: '14px',
    fontWeight: '600',
    lineHeight: '20px',
    fontFamily: ['Inter'],
  };

  // Nếu là TEXT node
  if (node.type === 'TEXT') {
    // Font size
    if (node.style?.fontSize) {
      tokens.fontSize = `${node.style.fontSize}px`;
    }
    
    // Font weight
    if (node.style?.fontWeight) {
      tokens.fontWeight = String(node.style.fontWeight);
    }
    
    // Line height
    if (node.style?.lineHeightPx) {
      tokens.lineHeight = `${node.style.lineHeightPx}px`;
    }
    
    // Font family
    if (node.style?.fontFamily) {
      tokens.fontFamily = [node.style.fontFamily];
    }
    
    // Text color from fills
    if (node.fills && node.fills.length > 0) {
      const fill = node.fills[0];
      if (fill.type === 'SOLID' && fill.color) {
        tokens.color = rgbToString(fill.color);
      }
    }
  }
  
  // Nếu là FRAME/COMPONENT (button, container...)
  if (['FRAME', 'COMPONENT', 'INSTANCE'].includes(node.type)) {
    // Background color
    if (node.fills && node.fills.length > 0) {
      const fill = node.fills[0];
      if (fill.type === 'SOLID' && fill.color) {
        tokens.backgroundColor = rgbToString(fill.color);
      }
    }
    
    // Border radius
    if (node.cornerRadius !== undefined) {
      tokens.borderRadius = `${node.cornerRadius}px`;
    }
    
    // Tìm text node con để lấy typography
    const textChild = findTextNode(node);
    if (textChild) {
      const textTokens = extractTokensFromNode(textChild);
      tokens.color = textTokens.color;
      tokens.fontSize = textTokens.fontSize;
      tokens.fontWeight = textTokens.fontWeight;
      tokens.lineHeight = textTokens.lineHeight;
      tokens.fontFamily = textTokens.fontFamily;
    }
  }

  console.log('🎨 Extracted tokens:', tokens);
  return tokens;
}

/**
 * Tìm TEXT node trong children (recursive)
 */
function findTextNode(node: any): any | null {
  if (node.type === 'TEXT') return node;
  
  if (node.children) {
    for (const child of node.children) {
      const found = findTextNode(child);
      if (found) return found;
    }
  }
  
  return null;
}

/**
 * Convert Figma color (0-1) to RGB string
 */
function rgbToString(color: { r: number; g: number; b: number }): string {
  const r = Math.round(color.r * 255);
  const g = Math.round(color.g * 255);
  const b = Math.round(color.b * 255);
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Mock tokens khi không có FIGMA_TOKEN
 */
function getMockTokens(): ExtractedTokens {
  return {
    color: 'rgb(31, 36, 46)',
    fontSize: '14px',
    fontWeight: '600',
    lineHeight: '20px',
    fontFamily: ['Inter'],
    backgroundColor: 'rgb(255, 255, 255)',
    borderRadius: '999px',
  };
}

// ============================================
// CODE GENERATORS
// ============================================

function generateDesignTokenEntry(input: ComponentInput, tokens: ExtractedTokens): string {
  const isButton = input.componentType === 'button';
  
  let entry = `    ${input.name}: {
      selector: '[data-testid="${input.testId}"]',
      fallbackSelector: '[data-node-id="${input.nodeId}"]',
      expectedStyles: {
        color: '${tokens.color}',
        fontSize: '${tokens.fontSize}',
        fontWeight: '${tokens.fontWeight}',
        lineHeight: '${tokens.lineHeight}',`;
  
  if (isButton && tokens.backgroundColor) {
    entry += `
        backgroundColor: '${tokens.backgroundColor}',`;
  }
  
  if (isButton && tokens.borderRadius) {
    entry += `
        borderRadius: '${tokens.borderRadius}',`;
  }
  
  entry += `
      },
    },`;
  
  return entry;
}

function generateLocatorDeclaration(input: ComponentInput): string {
  const description = getComponentDescription(input);
  return `
  /** ${description} */
  readonly ${input.name}: Locator;`;
}

function generateLocatorInit(input: ComponentInput): string {
  return `    this.${input.name} = page.locator(
      DesignTokens.components.${input.name}.selector
    ).first();`;
}

function generatePageObjectMethods(input: ComponentInput, tokens: ExtractedTokens): string {
  const Name = capitalize(input.name);
  const isButton = input.componentType === 'button';
  
  let methods = `
  // ============================================
  // ${input.name.toUpperCase()} - Assertions & Helpers
  // ============================================

  /**
   * Get ${input.name} text content
   */
  async get${Name}Text(): Promise<string | null> {
    await this.${input.name}.waitFor({ state: 'visible' });
    return await this.${input.name}.textContent();
  }

  /**
   * Check if ${input.name} has content (non-empty)
   */
  async ${input.name}HasContent(): Promise<boolean> {
    const text = await this.get${Name}Text();
    return text !== null && text.trim().length > 0;
  }

  /**
   * Get ${input.name} computed styles
   */
  async get${Name}Styles(): Promise<{
    color: string;
    fontSize: string;
    fontWeight: string;
    lineHeight: string;
    fontFamily: string;${isButton ? `
    backgroundColor: string;
    borderRadius: string;` : ''}
  }> {
    await this.${input.name}.waitFor({ state: 'visible' });
    
    return await this.${input.name}.evaluate((el) => {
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

  /**
   * Assert ${input.name} has correct text color
   */
  async assert${Name}TextColor(): Promise<void> {
    const styles = await this.get${Name}Styles();
    const expectedColor = DesignTokens.components.${input.name}.expectedStyles.color;
    expect(styles.color, \`Text color should be \${expectedColor}\`).toBe(expectedColor);
  }

  /**
   * Assert ${input.name} has correct font family
   */
  async assert${Name}FontFamily(): Promise<void> {
    const styles = await this.get${Name}Styles();
    // TODO: Update with correct typography token
    const acceptedFonts = ${JSON.stringify(tokens.fontFamily)};
    const hasValidFont = this.fontFamilyMatches(styles.fontFamily, acceptedFonts);
    expect(hasValidFont, \`Font family should contain one of: \${acceptedFonts.join(', ')}\`).toBe(true);
  }

  /**
   * Assert ${input.name} has correct font size
   */
  async assert${Name}FontSize(): Promise<void> {
    const styles = await this.get${Name}Styles();
    const expectedSize = DesignTokens.components.${input.name}.expectedStyles.fontSize;
    expect(styles.fontSize, \`Font size should be \${expectedSize}\`).toBe(expectedSize);
  }

  /**
   * Assert ${input.name} has correct font weight
   */
  async assert${Name}FontWeight(): Promise<void> {
    const styles = await this.get${Name}Styles();
    const expectedWeight = DesignTokens.components.${input.name}.expectedStyles.fontWeight;
    expect(styles.fontWeight, \`Font weight should be \${expectedWeight}\`).toBe(expectedWeight);
  }

  /**
   * Assert ${input.name} has correct line height
   */
  async assert${Name}LineHeight(): Promise<void> {
    const styles = await this.get${Name}Styles();
    const expectedLineHeight = DesignTokens.components.${input.name}.expectedStyles.lineHeight;
    expect(styles.lineHeight, \`Line height should be \${expectedLineHeight}\`).toBe(expectedLineHeight);
  }`;

  if (isButton) {
    methods += `

  /**
   * Assert ${input.name} has correct background color
   */
  async assert${Name}BackgroundColor(): Promise<void> {
    const styles = await this.get${Name}Styles();
    const expectedBg = DesignTokens.components.${input.name}.expectedStyles.backgroundColor;
    expect(styles.backgroundColor, \`Background color should be \${expectedBg}\`).toBe(expectedBg);
  }

  /**
   * Assert ${input.name} has correct border radius
   */
  async assert${Name}BorderRadius(): Promise<void> {
    const styles = await this.get${Name}Styles();
    const expectedRadius = DesignTokens.components.${input.name}.expectedStyles.borderRadius;
    expect(styles.borderRadius, \`Border radius should be \${expectedRadius}\`).toBe(expectedRadius);
  }

  /**
   * Check if ${input.name} is clickable
   */
  async is${Name}Clickable(): Promise<boolean> {
    await this.${input.name}.waitFor({ state: 'visible' });
    return await this.${input.name}.isEnabled();
  }

  /**
   * Click ${input.name}
   */
  async click${Name}(): Promise<void> {
    await this.${input.name}.waitFor({ state: 'visible' });
    await this.${input.name}.click();
  }`;
  }

  methods += `

  /**
   * Assert all visual properties of ${input.name} match design tokens
   */
  async assert${Name}VisualProperties(): Promise<void> {
    await this.assert${Name}TextColor();
    await this.assert${Name}FontFamily();
    await this.assert${Name}FontSize();
    await this.assert${Name}FontWeight();
    await this.assert${Name}LineHeight();${isButton ? `
    await this.assert${Name}BackgroundColor();
    await this.assert${Name}BorderRadius();` : ''}
  }`;

  return methods;
}

// ============================================
// FILE UPDATERS
// ============================================

function updateDesignTokensFile(input: ComponentInput, tokens: ExtractedTokens): void {
  console.log('📝 Updating design-tokens.ts...');

  let content = fs.readFileSync(CONFIG.designTokensPath, 'utf-8');

  // Check if component already exists
  if (content.includes(`${input.name}:`)) {
    console.log(`⚠️  Component "${input.name}" already exists in design-tokens.ts. Skipping.`);
    return;
  }

  const newEntry = generateDesignTokenEntry(input, tokens);

  // Find start of 'components:' block
  const componentsMarker = '  components: {';
  const componentsStart = content.indexOf(componentsMarker);
  if (componentsStart === -1) {
    console.error('❌ Could not find components block in design-tokens.ts');
    return;
  }

  // Count braces to find the matching closing brace of the components block
  let depth = 0;
  let closingBracePos = -1;
  for (let i = componentsStart + componentsMarker.length - 1; i < content.length; i++) {
    if (content[i] === '{') depth++;
    else if (content[i] === '}') {
      depth--;
      if (depth === 0) {
        closingBracePos = i;
        break;
      }
    }
  }

  if (closingBracePos === -1) {
    console.error('❌ Could not find closing brace of components block');
    return;
  }

  // Find the start of the line containing the closing brace, then insert before it
  let lineStart = closingBracePos;
  while (lineStart > 0 && content[lineStart - 1] !== '\n') lineStart--;

  content = content.slice(0, lineStart) + newEntry + '\n' + content.slice(lineStart);

  fs.writeFileSync(CONFIG.designTokensPath, content);
  console.log('✅ design-tokens.ts updated!');
}

function updatePageObjectFile(input: ComponentInput, tokens: ExtractedTokens): void {
  console.log('📝 Updating TestSkillsPage.ts...');
  
  let content = fs.readFileSync(CONFIG.pageObjectPath, 'utf-8');
  
  // Check if component already exists
  if (content.includes(`readonly ${input.name}:`)) {
    console.log(`⚠️  Component "${input.name}" already exists in TestSkillsPage.ts. Skipping.`);
    return;
  }
  
  // 1. Add locator declaration (after last readonly declaration)
  const locatorDeclaration = generateLocatorDeclaration(input);
  const lastReadonlyRegex = /(readonly \w+: Locator;)\n(\n  \/\/ Future components|\n  constructor)/;
  content = content.replace(lastReadonlyRegex, `$1${locatorDeclaration}\n$2`);
  
  // 2. Add locator initialization in constructor
  const locatorInit = generateLocatorInit(input);
  const constructorEndRegex = /(this\.\w+ = page\.locator\([^)]+\)[^;]*;)\n(\s+\})/g;
  let lastMatch;
  let match;
  while ((match = constructorEndRegex.exec(content)) !== null) {
    lastMatch = match;
  }
  if (lastMatch) {
    const insertPos = lastMatch.index + lastMatch[0].length - lastMatch[2].length;
    content = content.slice(0, insertPos) + '\n' + locatorInit + '\n' + content.slice(insertPos);
  }
  
  // 3. Add methods (before closing brace of class)
  const methods = generatePageObjectMethods(input, tokens);
  const classEndRegex = /\n\}$/;
  content = content.replace(classEndRegex, methods + '\n}');
  
  fs.writeFileSync(CONFIG.pageObjectPath, content);
  console.log('✅ TestSkillsPage.ts updated!');
}

// ============================================
// HELPERS
// ============================================

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function getComponentDescription(input: ComponentInput): string {
  const typeDescriptions: Record<string, string> = {
    text: 'Text element',
    button: 'Button element',
    input: 'Input element',
    container: 'Container element',
  };
  return `${typeDescriptions[input.componentType]} - ${input.testId}`;
}

function toCamelCase(str: string): string {
  return str
    .replace(/[-_](.)/g, (_, char) => char.toUpperCase())
    .replace(/^(.)/, (_, char) => char.toLowerCase());
}

// ============================================
// CLI INTERFACE
// ============================================

async function promptUser(): Promise<ComponentInput> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const question = (prompt: string): Promise<string> => {
    return new Promise((resolve) => {
      rl.question(prompt, (answer) => resolve(answer.trim()));
    });
  };

  console.log('\n🚀 Component Generator\n');

  const nodeId = await question('Figma Node ID (e.g., 6268:18776): ');
  const testId = await question('Web data-testid (e.g., nav-btn-prev): ');
  
  let name = await question(`Variable name (default: ${toCamelCase(testId)}): `);
  if (!name) name = toCamelCase(testId);
  
  console.log('\nComponent type:');
  console.log('  1. text (default)');
  console.log('  2. button');
  console.log('  3. input');
  console.log('  4. container');
  const typeChoice = await question('Choose (1-4): ');
  
  const typeMap: Record<string, ComponentInput['componentType']> = {
    '1': 'text',
    '2': 'button',
    '3': 'input',
    '4': 'container',
    '': 'text',
  };
  
  rl.close();
  
  return {
    nodeId,
    testId,
    name,
    componentType: typeMap[typeChoice] || 'text',
  };
}

function parseArgs(): Partial<ComponentInput> {
  const args: Partial<ComponentInput> = {};
  
  process.argv.slice(2).forEach((arg) => {
    if (arg.startsWith('--node-id=')) {
      args.nodeId = arg.replace('--node-id=', '');
    } else if (arg.startsWith('--testid=')) {
      args.testId = arg.replace('--testid=', '');
    } else if (arg.startsWith('--name=')) {
      args.name = arg.replace('--name=', '');
    } else if (arg.startsWith('--type=')) {
      args.componentType = arg.replace('--type=', '') as ComponentInput['componentType'];
    }
  });
  
  return args;
}

// ============================================
// MAIN
// ============================================

async function main() {
  try {
    // Parse command line args or prompt interactively
    const cliArgs = parseArgs();
    
    let input: ComponentInput;
    
    if (cliArgs.nodeId && cliArgs.testId) {
      input = {
        nodeId: cliArgs.nodeId,
        testId: cliArgs.testId,
        name: cliArgs.name || toCamelCase(cliArgs.testId),
        componentType: cliArgs.componentType || 'text',
      };
    } else {
      input = await promptUser();
    }
    
    console.log('\n📋 Input:', input);
    
    // Fetch tokens from Figma
    const tokens = await fetchFigmaTokens(input.nodeId);
    console.log('🎨 Tokens:', tokens);
    
    // Update files
    updateDesignTokensFile(input, tokens);
    updatePageObjectFile(input, tokens);
    
    console.log('\n✅ Done! Component added successfully.');
    console.log('\n📌 Next steps:');
    console.log('   1. Review generated code in design-tokens.ts and TestSkillsPage.ts');
    console.log('   2. Add test cases to test-skills-page.spec.ts');
    console.log('   3. Run tests: npm test');
    
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

main();
