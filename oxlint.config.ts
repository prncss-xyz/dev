import shared, { ignorePatterns } from '@prncss-xyz/config/oxlint'
import type { OxlintConfig } from 'vite-plus/lint'

const lintConfig: OxlintConfig = {
	extends: [shared],
	ignorePatterns,
	plugins: [],
	jsPlugins: [
		{
			name: 'stylex',
			specifier: '@stylexjs/eslint-plugin',
		},
		{
			name: 'max-file-length',
			specifier: './oxlint-plugins/max-file-length.ts',
		},
	],
	rules: {
		'react/error-boundaries': 'error',
		'react/globals': 'error',
		'react/immutability': 'error',
		'react/incompatible-library': 'error',
		'react/preserve-manual-memoization': 'error',
		'react/purity': 'error',
		'react/refs': 'error',
		'react/set-state-in-effect': 'error',
		'react/set-state-in-render': 'error',
		'react/static-components': 'error',
		'react/use-memo': 'error',
		'react/unsupported-syntax': 'error',
		'func-style': ['error', 'declaration', { allowTypeAnnotation: true }],
		'stylex/enforce-extension': 'error',
		'stylex/no-conflicting-props': 'error',
		'stylex/no-legacy-contextual-styles': 'error',
		'stylex/no-lookahead-selectors': 'error',
		'stylex/no-nonstandard-styles': 'error',
		'stylex/no-unused': 'error',
		'stylex/valid-shorthands': 'error',
		'stylex/valid-styles': 'error',
		'max-file-length/max-file-length': ['error', { utf16: 20_000 }],
	},
	settings: {
		react: {
			version: '19.2.3',
		},
	},
}

export default lintConfig
