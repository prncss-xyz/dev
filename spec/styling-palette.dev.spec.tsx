import { expect, test } from '@playwright/test'
import { buildBasePath } from '@prncss-xyz/react-utils'

test('switches the background pattern between palettes', async ({ page }) => {
	await page.goto(buildBasePath(process.env))
	await page.waitForLoadState('networkidle')
	const trigger = page.getByRole('button', { name: 'Styling' })
	await trigger.click()
	const original = page
		.getByRole('group', { name: 'Palette' })
		.getByRole('button', { name: 'Original' })
	await expect(
		page.getByRole('button', { name: 'Classic #208' }),
	).toHaveAttribute('aria-pressed', 'true')
	await expect(page.locator('output')).toHaveText('8')
	const main = page.locator('main')
	const panel = main.locator('..')
	const header = page.locator('header')
	const frame = header.locator('..')
	for (const [number, light, dark] of [
		[148, 'rgb(202, 239, 246)', 'rgb(38, 30, 6)'],
		[167, 'rgb(207, 237, 255)', 'rgb(42, 28, 7)'],
		[188, 'rgb(211, 240, 220)', 'rgb(26, 35, 12)'],
		[208, 'rgb(204, 238, 252)', 'rgb(36, 31, 7)'],
	] as const) {
		const option = page.getByRole('button', { name: `Classic #${number}` })
		await option.click()
		await expect(option).toHaveAttribute('aria-pressed', 'true')
		await expect(option).toHaveCSS('outline-style', 'solid')
		await expect(panel).toHaveCSS(
			'background-image',
			new RegExp(`hex-pattern-${number}\\.svg`),
		)
		await expect(main).toHaveCSS('background-color', light)
		await expect(header).toHaveCSS('background-color', light)
		await expect(frame).toHaveCSS('background-color', light)
		await page.emulateMedia({ colorScheme: 'dark' })
		await expect(main).toHaveCSS('background-color', dark)
		await expect(header).toHaveCSS('background-color', dark)
		await page.emulateMedia({ colorScheme: 'light' })
	}
	const intensity = page.getByRole('slider', { name: 'Hue intensity' })
	await intensity.fill('10')
	await expect(page.locator('output')).toHaveText('10')
	await expect(main).toHaveCSS('background-color', 'rgb(197, 239, 255)')
	await original.click()
	await expect(intensity).toBeDisabled()
	await expect(panel).toHaveCSS('background-image', /hex-pattern\.svg/)
	await expect(main).toHaveCSS('background-color', 'rgb(226, 232, 240)')
	await expect(header).toHaveCSS('background-color', 'rgb(226, 232, 240)')
	await page.keyboard.press('Escape')
	await expect(original).not.toBeVisible()
})
