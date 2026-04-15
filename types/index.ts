/**
 * Type definitions for Playwright visual testing
 */

export interface ComponentStyles {
  color: string;
  fontSize: string;
  fontWeight: string;
  lineHeight: string;
  fontFamily?: string;
}

export interface VisualTestResult {
  selector: string;
  passed: boolean;
  expected: ComponentStyles;
  actual: ComponentStyles;
  differences?: string[];
}

export interface TextContentResult {
  selector: string;
  hasContent: boolean;
  textContent: string | null;
}
