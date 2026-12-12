import core, { ignorePatterns } from '@prncss-xyz/config/oxlint/core'
import react from '@prncss-xyz/config/oxlint/react'
import stylex from '@prncss-xyz/config/oxlint/stylex'
import type { OxlintConfig } from 'vite-plus/lint'

const lintConfig: OxlintConfig = {
	extends: [core, react, stylex],
	ignorePatterns,
	overrides: [
		{
			files: ['src/features/StylingPalette.tsx'],
			rules: { 'stylex/valid-styles': 'off' },
		},
	],
	plugins: [],
	settings: {
		react: {
			version: '19.2.3',
		},
	},
}

export default lintConfig
