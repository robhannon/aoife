import { test, expect } from '@playwright/test'

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
)

async function login(page, email) {
  await page.goto('/')
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Send code' }).click()
  await page.getByLabel('Code').fill('000000')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aoife n Rob Doin Stuff')
}

async function expectNoSideScroll(page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(overflow).toBeLessThanOrEqual(1)
}

async function snap(page, testInfo, name) {
  await testInfo.attach(name, { body: await page.screenshot({ fullPage: true }), contentType: 'image/png' })
}

test('signed-out visitors only see the login form and get nothing from the API', async ({ page, request }, testInfo) => {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('/')
  await expect(page.getByLabel('Email')).toBeVisible()
  await expectNoSideScroll(page)
  await snap(page, testInfo, 'login')

  expect((await request.get('/api/content')).status()).toBe(401)
  expect((await request.get('/photos/anything.jpg')).status()).toBe(401)
  expect((await request.get('/uploads/anything.jpg')).status()).toBe(401)
  expect(errors).toEqual([])
})

test('a wrong code is rejected', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Email').fill('admin@e2e.test')
  await page.getByRole('button', { name: 'Send code' }).click()
  await page.getByLabel('Code').fill('111111')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('alert')).toContainText('Invalid')
})

test('an unknown email never gets in', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Email').fill('stranger@e2e.test')
  await page.getByRole('button', { name: 'Send code' }).click()
  await page.getByLabel('Code').fill('000000')
  await page.getByRole('button', { name: 'Sign in' }).click()
  await expect(page.getByRole('alert')).toContainText('Invalid')
})

test('admin sees the full page with editing controls', async ({ page }, testInfo) => {
  await login(page, 'admin@e2e.test')
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aoife n Rob Doin Stuff')
  await expect(page.getByText('Admin', { exact: true })).toBeVisible()
  await expect(page.locator('section.trip').first()).toBeVisible()
  await expect(page.locator('section.finale h2')).toBeVisible()
  await expect(page.getByText('ADD PHOTO HERE').first()).toBeVisible()
  await expectNoSideScroll(page)
  await snap(page, testInfo, 'admin')
  expect(errors).toEqual([])
})

test('the first screen says Merry Christmas and more text sits below it', async ({ page }) => {
  await login(page, 'admin@e2e.test')
  await expect(page.getByRole('heading', { name: 'Merry Christmas!' })).toBeVisible()
  expect(await page.locator('.screen').count()).toBeGreaterThan(1)
  await page.locator('.screen').nth(1).scrollIntoViewIfNeeded()
  await expect(page.locator('.screen').nth(1)).toBeInViewport()
})

test('guest sees the page but cannot edit', async ({ page, request }, testInfo) => {
  await login(page, 'guest@e2e.test')
  await expect(page.locator('section.finale h2')).toBeVisible()
  await expect(page.getByText('ADD PHOTO HERE')).toHaveCount(0)
  await expect(page.locator('[draggable="true"]')).toHaveCount(0)
  await expectNoSideScroll(page)
  await snap(page, testInfo, 'guest')

  const res = await page.request.put('/api/admin/trips/trip-1/photos', {
    headers: { 'X-Requested-With': 'fetch' },
    data: { photos: [] },
  })
  expect(res.status()).toBe(403)
})

test('an uploaded photo loads and is still there after a reload', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'mutates shared server state once')

  await login(page, 'admin@e2e.test')
  const gallery = page.locator('.gallery').first()
  const before = await gallery.locator('img').count()

  await gallery.locator('input[type="file"]').setInputFiles({ name: 'test.png', mimeType: 'image/png', buffer: PNG })
  await expect(gallery.locator('img')).toHaveCount(before + 1)
  await expect(page.locator('.status').first()).toHaveText('Saved')

  await page.reload()
  const img = page.locator('.gallery').first().locator('img').last()
  await expect(img).toBeVisible()
  await expect.poll(() => img.evaluate((el) => el.naturalWidth)).toBeGreaterThan(0)
  await expect(page.locator('.gallery').first().locator('img')).toHaveCount(before + 1)
})
