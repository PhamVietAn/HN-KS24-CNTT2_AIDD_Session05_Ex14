import {chromium, expect} from '@playwright/test';
import {mkdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

// Read-only UI verification. Start API and Vite before running this script.
await mkdir('evidence', {recursive: true});
const browser = await chromium.launch({headless: true});
const page = await browser.newPage({viewport: {width: 1440, height: 1050}, locale: 'vi-VN'});
const checks = [];
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const date = () => page.locator('input[type=date]');
async function selectDate(value) {
  if (await date().inputValue() === value) {
    await expect(page.locator('.overview-kpis')).toBeVisible();
    return;
  }
  const response = page.waitForResponse(r => r.url().includes(`/api/overview?date=${value}`) && r.status() === 200);
  await date().fill(value);
  await response;
  await expect(page.locator('.overview')).toBeVisible();
}
try {
  await page.goto('http://localhost:5190');
  await expect(date()).toBeVisible();
  await selectDate('2026-12-14');
  await expect(page.getByText('Họp nhóm tuần', {exact: true})).toBeVisible();
  await expect(page.getByText('Phỏng vấn', {exact: true})).toBeVisible();
  await expect(page.locator('tbody tr')).toHaveCount(2);
  await expect(page.locator('.kpi-duration')).toHaveText('2 giờ');
  await date().blur();
  await page.screenshot({path: 'evidence/01-overview-desktop.png', fullPage: true});
  checks.push('Desktop: lịch Nam + Hà ngày 14/12, dữ liệu API thật.');

  await page.setViewportSize({width: 390, height: 844});
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw new Error('Trang tràn ngang ở 390px');
  await page.screenshot({path: 'evidence/02-overview-mobile.png', fullPage: true});
  checks.push('Mobile 390px: không tràn ngang toàn trang.');
  await page.setViewportSize({width: 1440, height: 1050});

  await selectDate('2026-12-20');
  await expect(page.getByText('Phòng Sen', {exact: true})).toBeVisible();
  await expect(page.locator('.overview')).not.toContainText('Họp nhóm tuần');
  await date().blur();
  await page.screenshot({path: 'evidence/03-overview-empty.png', fullPage: true});
  checks.push('Ngày không có lịch: vẫn giữ danh sách phòng, không còn lịch ngày trước.');

  await page.route('**/api/overview?*', async route => {
    await new Promise(r => setTimeout(r, 800));
    await route.fulfill({status: 500, contentType: 'application/json', body: JSON.stringify({error: 'Lỗi kiểm thử kết nối'})});
  });
  await date().fill('2026-12-15');
  await expect(page.getByRole('status')).toBeVisible();
  await page.screenshot({path: 'evidence/04-overview-loading.png', fullPage: true});
  await expect(page.getByRole('alert')).toBeVisible();
  await page.screenshot({path: 'evidence/05-overview-error.png', fullPage: true});
  await page.unroute('**/api/overview?*');
  await page.getByRole('button', {name: 'Thử lại'}).click();
  await expect(page.getByText('Demo cho khách', {exact: true})).toBeVisible();
  checks.push('Loading, API 500 và Thử lại phục hồi dữ liệu thật (lỗi được mô phỏng qua Playwright).');

  await page.route('**/api/overview?date=2026-12-14', async route => {
    await new Promise(r => setTimeout(r, 700));
    await route.continue().catch(() => {});
  });
  await date().fill('2026-12-14');
  await date().fill('2026-12-15');
  await expect(page.getByText('Demo cho khách', {exact: true})).toBeVisible();
  await page.waitForTimeout(900);
  await expect(page.locator('.overview')).not.toContainText('Họp nhóm tuần');
  await page.unroute('**/api/overview?date=2026-12-14');
  checks.push('Đổi ngày nhanh: response ngày cũ không ghi đè ngày mới.');

  await selectDate('2026-12-14');
  await page.locator('.overview-book').click();
  await expect(date()).toHaveValue('2026-12-14');
  await page.screenshot({path: 'evidence/06-prefilled-booking.png', fullPage: true});
  await page.getByRole('navigation').getByRole('button', {name: 'Tổng quan', exact: true}).click();
  await selectDate('2026-12-20');
  await page.locator('.overview-empty button').click();
  await expect(date()).toHaveValue('2026-12-20');
  checks.push('V2: hai CTA giữ ngày từ Tổng quan (14/12 và ngày rỗng 20/12).');

  await page.getByRole('navigation').getByRole('button', {name: 'Phòng họp', exact: true}).click();
  await page.locator('.room-card').filter({hasText: 'Phòng Trúc'}).getByRole('button').click();
  await expect(page.locator('select')).toHaveValue('2');
  const today = await page.evaluate(() => {
    const parts = new Intl.DateTimeFormat('en-US', {timeZone:'Asia/Ho_Chi_Minh', year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(new Date());
    const get = type => parts.find(p => p.type === type).value;
    return `${get('year')}-${get('month')}-${get('day')}`;
  });
  await expect(date()).toHaveValue(today);
  checks.push('V2: chọn Phòng Trúc vẫn giữ roomId=2 và ngày mặc định hôm nay.');

  for (const label of ['Phòng họp', 'Đặt phòng', 'Lịch của tôi']) {
    await page.getByRole('navigation').getByRole('button', {name: label, exact: true}).click();
    await expect(page.locator('main')).toBeVisible();
    if (label === 'Phòng họp') await expect(page.getByRole('heading', {name: 'Phòng Sen'})).toBeVisible();
    if (label === 'Đặt phòng') {
      await expect(date()).toHaveValue(today);
      await expect(page.locator('select')).toHaveValue('1');
    }
    if (label === 'Lịch của tôi') await expect(page.getByText('Họp nhóm tuần', {exact: true})).toBeVisible();
  }
  checks.push('Ba màn cũ mở được; không có JavaScript pageerror.');
  expect(errors).toEqual([]);

  for (const option of ['a', 'b']) {
    await page.goto(pathToFileURL(resolve(`docs/design/option-${option}.svg`)).href);
    await page.screenshot({path: `evidence/design-option-${option}.png`, fullPage: true});
  }
  await writeFile('evidence/ui-checks.json', JSON.stringify({passed: true, checks, pageErrors: errors}, null, 2));
  console.log(JSON.stringify({passed: true, checks}, null, 2));
} finally {
  await browser.close();
}
