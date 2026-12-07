import core, { ignorePatterns } from '@prncss-xyz/config/oxlint/core'
import react from '@prncss-xyz/config/oxlint/react'
import stylex from '@prncss-xyz/config/oxlint/stylex'
import type { OxlintConfig } from 'vite-plus/lint'

const lintConfig: OxlintConfig = {
	extends: [core, react, stylex],
	ignorePatterns,
	plugins: [],
	jsPlugins: [
		{
			name: 'max-file-length',
			specifier: '@prncss-xyz/config/oxlint/max-file-length',
		},
	],
	rules: {
		'max-file-length/max-file-length': ['error', { utf16: 20_000 }],
	},
	settings: {
		react: {
			version: '19.2.3',
		},
	},
}

export default lintConfig
