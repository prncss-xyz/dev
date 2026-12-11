import { describe, expect, test } from 'vite-plus/test'

import { tint } from './tint'

describe('tint', () => {
	test('applies the hue of the source color', () => {
		expect(tint('#0093a5', 0.9288, 0.025)).toBe('#d5ecf1')
		expect(tint('#d6b43e', 0.1596, 0.025)).toBe('#110d02')
	})

	test('yields a gray without chroma', () => {
		expect(tint('#d6b43e', 0.5, 0)).toBe('#636363')
	})
})
