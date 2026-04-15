/**
 * Design Tokens extracted from Figma
 * Source: https://www.figma.com/design/ZNvdne3YGxkaLxfO6FtU5q
 * Component: Writing task 2: To what extent do you agree/disagree
 * Node ID: 6206:8685
 *
 * Last updated: Auto-extracted via Figma MCP
 */

export const DesignTokens = {
  // Typography - Title XS
  typography: {
    titleXS: {
      fontFamily: ['SVN-Poppins', 'Poppins'], // Accepted font families
      fontWeight: '600',
      fontSize: '16px',
      lineHeight: '24px',
      letterSpacing: '0%',
    },
  },

  // Colors
  colors: {
    text: {
      basePrimary: {
        hex: '#1f242e',
        rgb: 'rgb(31, 36, 46)',
        r: 31,
        g: 36,
        b: 46,
      },
    },
  },
  // Typography - Title S
  typographyBodyS: {
    fontFamily: ['Inter'],
    fontWeight: '600',
    fontSize: '14px',
    lineHeight: '20px',
  },
  // Component specific tokens
  components: {
    examTitle: {
      selector: '[data-testid="exam-title"]',
      fallbackSelector: '[data-node-id="6206:8685"]',
      expectedStyles: {
        color: 'rgb(31, 36, 46)',
        fontSize: '16px',
        fontWeight: '600',
        lineHeight: '24px',
      },
    },
    navBtnPrev: {
      selector: '[data-testid="nav-btn-prev"]',
      fallbackSelector: '[data-node-id="6268:18776"]',
      expectedStyles: {
        // Button container
        backgroundColor: 'rgb(255, 255, 255)',
        borderRadius: '999px',
        // Text inside button
        color: 'rgb(31, 36, 46)',
        fontSize: '14px',
        fontWeight: '600',
        lineHeight: '20px',
      },
    },
    attemptTitle: {
      selector: '[data-testid="attempt-title"]',
      fallbackSelector: '[data-node-id="6279-35716"]',
      expectedStyles: {
        color: 'rgb(31, 36, 46)',
        fontSize: '14px',
        fontWeight: '600',
        lineHeight: '20px',
      },
    },
    attemptStatus: {
      selector: '[data-testid="attempt-status"]',
      fallbackSelector: '[data-node-id="6279-35717"]',
      expectedStyles: {
        color: 'rgb(131, 148, 174)',
        fontSize: '14px',
        fontWeight: '400',
        lineHeight: '20px',
      },
    },
  
    attemptBtnContinue: {
      selector: '[data-testid="attempt-btn-continue"]',
      fallbackSelector: '[data-node-id="6279:35718"]',
      expectedStyles: {
        color: 'rgb(0, 96, 253)',
        fontSize: '14px',
        fontWeight: '600',
        lineHeight: '20px',
      },
    },
    attemptViewAll: {
      selector: '[data-testid="attempt-view-all"]',
      fallbackSelector: '[data-node-id="6437:21188"]',
      expectedStyles: {
        color: 'rgb(0, 96, 253)',
        fontSize: '12px',
        fontWeight: '600',
        lineHeight: '16px',
      },
    },
  },



} as const;


// Type definitions for better IntelliSense
export type TypographyToken = keyof typeof DesignTokens.typography;
export type ColorToken = keyof typeof DesignTokens.colors.text;
