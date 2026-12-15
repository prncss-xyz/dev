import { renderToReadableStream } from 'react-dom/server'
import { describe, expect, test, vi } from 'vite-plus/test'

import { QRView } from './QR'

vi.mock('@stylexjs/stylex', () => ({
	create: (styles: object) => styles,
	props: () => ({}),
}))

vi.mock('@/layouts/Box', async () => {
	const { createElement } = await import('react')
	return {
		Box: ({ href, children }: { href: string; children: React.ReactNode }) =>
			createElement('a', { href }, children),
		Col: ({ children }: { children: React.ReactNode }) =>
			createElement('div', null, children),
	}
})

vi.mock('@/meta', () => ({
	basePath: '/dev/',
	baseUrl: 'https://example.com',
}))

vi.mock('qrcode', () => ({
	default: { toString: vi.fn(async (value: string) => value) },
}))

async function render(href: string) {
	const stream = await renderToReadableStream(
		<QRView href={href} name='Example' />,
	)
	return new Response(stream).text()
}

describe('QRView', () => {
	test('resolves internal links against the site URL and base path', async () => {
		const html = await render('/blog/post?query=1#section')
		expect(html).toContain(
			'https%3A%2F%2Fexample.com%2Fdev%2Fblog%2Fpost%3Fquery%3D1%23section',
		)
		expect(html).toContain('href="/dev/blog/post?query=1#section"')
	})

	test('preserves external links', async () => {
		const html = await render('https://other.example/path')
		expect(html).toContain('https%3A%2F%2Fother.example%2Fpath')
		expect(html).toContain('href="https://other.example/path"')
	})
})
