import { expect, test } from '@playwright/test'
import { buildBasePath } from '@prncss-xyz/react-utils'

test('switches the background pattern between palettes', async ({ page }) => {
	await page.goto(buildBasePath(process.env))
	const trigger = page.getByRole('button', { name: 'Background colors' })
	await trigger.click()
	const original = page.getByRole('button', { name: 'Original' })
	await expect(original).toHaveAttribute('aria-pressed', 'true')
	const panel = page.locator('main').locator('..')
	for (const number of [148, 167, 188, 208]) {
		const option = page.getByRole('button', { name: `Classic #${number}` })
		await option.click()
		await expect(option).toHaveAttribute('aria-pressed', 'true')
		await expect(panel).toHaveCSS(
			'background-image',
			new RegExp(`hex-pattern-${number}\\.svg`),
		)
	}
	await original.click()
	await expect(panel).toHaveCSS('background-image', /hex-pattern\.svg/)
	await page.keyboard.press('Escape')
	await expect(original).not.toBeVisible()
})
