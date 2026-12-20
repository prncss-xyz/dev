import { readFileSync } from 'node:fs'

import { expect, type Locator, type Page, test } from '@playwright/test'
import { buildBasePath } from '@prncss-xyz/react-utils'

async function expectPanelPattern(main: Locator) {
	const panel = main.locator('..')
	await expect(panel).toHaveCSS('background-image', /hex-pattern-208\.svg/)
}

async function expectHomePayload(page: Page) {
	const css = page.locator('link[rel="stylesheet"]')
	for (const href of await css.evaluateAll((links) =>
		links.map((link) => link.getAttribute('href')),
	)) {
		if (!href || !href.startsWith('/')) continue
		const text = readFileSync('dist/public' + href, 'utf8')
		expect(text).not.toMatch(/80vh|12rem/)
	}
	const samplerHeading = page.getByRole('heading', { name: 'Heading six' })
	await expect(samplerHeading).toHaveCount(0)
}

async function expectIsolatedHome(page: Page) {
	const loaded: string[] = []
	page.on('response', (response) => loaded.push(response.url()))
	await page.goto(buildBasePath(process.env))
	await page.waitForLoadState('networkidle')
	await expectHomePayload(page)
	expect(
		loaded.filter((url) =>
			/StylingPaletteControls|fonts.googleapis.com/.test(url),
		),
	).toEqual([])
}

test('renders the default palette without the styling palette in production', async ({
	page,
}) => {
	await expectIsolatedHome(page)
	const main = page.getByRole('main')
	await expect(main).toBeVisible()
	await expectPanelPattern(main)
	await expect(main).toHaveCSS('background-color', 'rgb(204, 238, 252)')
	await page.emulateMedia({ colorScheme: 'dark' })
	await expect(main).toHaveCSS('background-color', 'rgb(36, 31, 7)')
	await expect(page.getByRole('button', { name: 'Styling' })).toHaveCount(0)
})

async function openSampler(page: Page) {
	await page.goto(buildBasePath(process.env) + 'dev')
	await expect(page.getByRole('heading', { name: 'Heading six' })).toBeVisible()
	await expect(
		page.getByRole('banner').getByRole('link', { name: 'Style sampler' }),
	).toHaveCount(0)
}

test('activates production controls on the unlisted sampler and retains selections on navigation', async ({
	page,
}) => {
	await openSampler(page)
	await page.getByRole('button', { name: 'Styling' }).click()
	await page.getByRole('slider', { name: 'Hue intensity' }).fill('4')
	await page.keyboard.press('Escape')
	await page.getByRole('link', { name: 'home link' }).click()
	await page.getByRole('button', { name: 'Styling' }).click()
	const intensity = page.getByRole('slider', { name: 'Hue intensity' })
	await expect(intensity).toHaveValue('4')
})
