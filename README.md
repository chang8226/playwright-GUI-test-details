# Playwright Visual Testing Suite

Bộ test automation kiểm tra visual properties của components dựa trên Figma design tokens.

## 📁 Cấu trúc Project (POM Pattern)

```
playwright-tests/
├── config/
│   └── design-tokens.ts    # Design tokens từ Figma
├── pages/
│   ├── BasePage.ts         # Base class với common utilities
│   ├── TestSkillsPage.ts   # Page Object cho /test-skills/:id
│   └── index.ts            # Export tất cả page objects
├── tests/
│   └── test-skills-page.spec.ts  # Test specs cho TestSkillsPage
├── types/
│   └── index.ts            # TypeScript type definitions
├── .env                    # Environment variables (create from .env.example)
├── .env.example            # Template cho .env
├── playwright.config.ts    # Playwright configuration
├── package.json
├── tsconfig.json
└── README.md
```

## 🚀 Cài đặt

```bash
# 1. Install dependencies
npm install

# 2. Install Playwright browsers
npx playwright install chromium

# 3. Copy và configure environment variables
cp .env.example .env
# Sửa file .env, thêm BEARER_TOKEN
```

## ⚙️ Cấu hình Environment

Tạo file `.env` với nội dung:

```env
BEARER_TOKEN=your_actual_bearer_token_here
BASE_URL=https://app.testsprep.online
```

## 🧪 Chạy Tests

```bash
# Chạy tất cả tests
npm test

# Chạy với browser visible
npm run test:headed

# Chạy với Playwright UI
npm run test:ui

# Debug mode
npm run test:debug

# Xem HTML report
npm run test:report
```

## 📋 Test Cases

### TestSkillsPage

| TC ID | Component | Loại | Mô tả |
|-------|-----------|------|-------|
| TC-001 | exam-title | existence | Verify có nội dung, không rỗng |
| TC-002 | exam-title | visual | Color, font, size match Figma |
| TC-003 | exam-title | dynamic | Nội dung thay đổi theo test ID |
| TC-004 | nav-btn-prev | existence | Verify có nội dung, không rỗng |
| TC-005 | nav-btn-prev | visual | Color, font, size, background, border-radius match Figma |
| TC-006 | nav-btn-prev | click | Button enabled và có thể click |
| TC-007 | attempt-btn-continue | existence | Verify có nội dung, không rỗng |
| TC-008 | attempt-btn-continue | visual | Color, font, size match Figma |
| TC-009 | attempt-btn-continue | click | Button enabled và có thể click |
| TC-010 | attempt-status | existence | Verify có nội dung, không rỗng |
| TC-011 | attempt-status | visual | Color, font, size match Figma |
| TC-012 | attempt-status | click | Button enabled và có thể click |
| TC-013 | attempt-view-all | existence | Verify có nội dung, không rỗng |
| TC-014 | attempt-view-all | visual | Color, font, size match Figma |
| TC-015 | attempt-view-all | a11y | role, tabIndex, accessible name |

## 🎨 Design Tokens (từ Figma)

```typescript
// Component: exam-title
// Figma Node ID: 6206:8685

{
  color: 'rgb(31, 36, 46)',      // --text/base/primary
  fontFamily: 'SVN-Poppins',     // --title/xs/font-family
  fontSize: '16px',              // --font/title/xs/font-size
  fontWeight: '600',             // --title/xs/font-weight
  lineHeight: '24px',            // --font/title/xs/line-height
}
```

## ➕ Thêm Component Mới

Quy trình gồm **2 bước — 2 script riêng biệt** với trách nhiệm tách bạch:

```
add-component.ts  →  đăng ký component (design-tokens + page object locator/methods)
add-tests.ts      →  gen test cases vào spec file (chọn loại TC tùy ý)
```

---

### Bước 1 — Đăng ký component: `add-component.ts`

Lấy design tokens từ Figma API, cập nhật `config/design-tokens.ts` và `pages/TestSkillsPage.ts`.

**Setup Figma token (một lần):**
```bash
# .env
FIGMA_TOKEN=your_figma_token
FIGMA_FILE_KEY=ZNvdne3YGxkaLxfO6FtU5q  # optional, có default
```

**Chạy:**
```bash
npx ts-node script/add-component.ts \
  --node-id="6268:18776" \
  --testid="nav-btn-prev" \
  --type="button"
```

| Tham số | Bắt buộc | Mô tả |
|---------|----------|-------|
| `--node-id` | ✅ | Figma node ID (e.g., `6268:18776`) |
| `--testid` | ✅ | `data-testid` trên web |
| `--name` | | camelCase variable name (default: tự convert từ testid) |
| `--type` | | `text` / `button` / `input` / `container` (default: `text`) |

**Output:**
- Cập nhật `config/design-tokens.ts` — thêm entry vào `components` block
- Cập nhật `pages/TestSkillsPage.ts` — thêm locator declaration, constructor init, và helper methods

> Nếu không có `FIGMA_TOKEN`, script fallback sang mock data và vẫn tạo code đúng cấu trúc.

---

### Bước 2 — Gen test cases: `add-tests.ts`

Thêm test cases vào `tests/test-skills-page.spec.ts` và bổ sung methods vào page object nếu cần. Có thể chạy nhiều lần để thêm thêm loại TC cho component đã có.

**Chạy:**
```bash
npx ts-node script/add-tests.ts \
  --testid="nav-btn-prev" \
  --tc-types=existence,visual,click
```

| Tham số | Bắt buộc | Mô tả |
|---------|----------|-------|
| `--testid` | ✅ | `data-testid` của component đã đăng ký |
| `--tc-types` | | Danh sách loại TC cách nhau bởi dấu phẩy (default: `existence,visual,click`) |

**Các loại TC (`--tc-types`):**

| Loại | Kiểm tra | Page object method thêm |
|------|----------|------------------------|
| `existence` | Element visible, có text content | — |
| `visual` | Color, font, size, background, radius match Figma tokens | — |
| `click` | Button enabled, có thể click, đúng role | `is{Name}Clickable`, `click{Name}` |
| `hover` | Visual thay đổi khi hover | `get{Name}HoverStyles` |
| `a11y` | role, aria-label, tabIndex keyboard-focusable | `get{Name}A11yAttributes` |

**Ví dụ — thêm nhiều loại TC cho cùng 1 component:**
```bash
# Lần đầu: gen TCs cơ bản
npx ts-node script/add-tests.ts --testid="submit-btn" --tc-types=existence,visual,click

# Sau đó thêm a11y và hover (script tự detect, không gen trùng)
npx ts-node script/add-tests.ts --testid="submit-btn" --tc-types=hover,a11y
```

> Script tự detect TC nào đã tồn tại và bỏ qua, không tạo trùng. TC number được tự động tăng tiếp theo số TC lớn nhất hiện có.

---

### Ví dụ đầy đủ — thêm component `submit-btn`

```bash
# Bước 1: Đăng ký
npx ts-node script/add-component.ts \
  --node-id="6300:10001" \
  --testid="submit-btn" \
  --type="button"

# Bước 2: Gen TCs
npx ts-node script/add-tests.ts \
  --testid="submit-btn" \
  --tc-types=existence,visual,click,a11y
```

Kết quả:
- `config/design-tokens.ts` — có entry `submitBtn`
- `pages/TestSkillsPage.ts` — có locator + methods
- `tests/test-skills-page.spec.ts` — có describe block với 4 TCs mới

## ⚡ Performance

### Navigation strategy

`BasePage.navigateWithAuth` dùng `waitUntil: 'domcontentloaded'` thay vì `networkidle` để tránh timeout trên SPA có polling/analytics liên tục.

### Page sharing trong describe block

Mỗi describe block dùng `beforeAll` + `test.describe.configure({ mode: 'serial' })` để load trang **1 lần duy nhất** thay vì reload cho mỗi TC:

```typescript
test.describe('...Component', () => {
  test.describe.configure({ mode: 'serial' });   // TCs chạy tuần tự, dùng chung page

  let testSkillsPage: TestSkillsPage;
  let sharedPage: Page;

  test.beforeAll(async ({ browser }) => {
    sharedPage = await browser.newPage();
    await sharedPage.setViewportSize({ width: 1440, height: 900 });
    testSkillsPage = new TestSkillsPage(sharedPage);
    await testSkillsPage.goto(TEST_ID);          // load 1 lần
  });

  test.afterAll(async () => {
    await sharedPage.close();
  });
  // ...
});
```

| Trước | Sau |
|-------|-----|
| 15 TCs × load trang = 15 lần navigation | 5 describe blocks × load trang = **5 lần navigation** |

> **Lưu ý:** `serial` mode làm mất tính isolation giữa TCs trong cùng describe block. Tránh đặt TC có side effect (click làm thay đổi state) trước TC visual/existence. TC-003 (dynamic content, navigate sang trang khác) luôn đặt cuối.

---

## 🔧 Troubleshooting

### Token không hoạt động
- Kiểm tra BEARER_TOKEN trong file `.env`
- Đảm bảo token chưa hết hạn
- Check console log để xem HTTP response

### Font không match
- Browser có thể dùng fallback font
- Check computed fontFamily trong DevTools
- Design tokens đã include fallback fonts (SVN-Poppins, Poppins)

### Color không match
- Sử dụng exact RGB match
- Check color trong DevTools: `getComputedStyle(el).color`

## 📝 Notes

- Viewport mặc định: 1440x900
- Các describe block dùng `serial` mode + `beforeAll` — TCs trong cùng block chia sẻ page
- TC có side effect (navigate, click thay đổi state) đặt cuối trong describe block
- Screenshot được chụp khi test fail
- HTML report được generate sau mỗi lần chạy test
