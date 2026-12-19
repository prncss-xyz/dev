import { expect, type Locator, test } from '@playwright/test'
import { buildBasePath } from '@prncss-xyz/react-utils'

async function expectPanelPattern(main: Locator) {
	const panel = main.locator('..')
	await expect(panel).toHaveCSS('background-image', /hex-pattern-208\.svg/)
}

test('renders the default palette without the styling palette in production', async ({
	page,
}) => {
	await page.goto(buildBasePath(process.env))
	const main = page.getByRole('main')
	await expect(main).toBeVisible()
	await expectPanelPattern(main)
	await expect(main).toHaveCSS('background-color', 'rgb(204, 238, 252)')
	await page.emulateMedia({ colorScheme: 'dark' })
	await expect(main).toHaveCSS('background-color', 'rgb(36, 31, 7)')
	await expect(page.getByRole('button', { name: 'Styling' })).toHaveCount(0)
})
