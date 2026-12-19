import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

import contentCollections from '@content-collections/vite'
import { buildBasePath, injectWebfontToCss } from '@prncss-xyz/react-utils/vite'
import stylex from '@stylexjs/unplugin'
import react from '@vitejs/plugin-react'
import { ViteWebfontDownload } from 'vite-plugin-webfont-dl'
import { defineConfig } from 'vite-plus'

import { viteWebfontDownloadConfig } from './fontConstants'
import fmt from './oxfmt.config'
import lint from './oxlint.config'
import {
	stylexInjectOnlyIntoTarget,
	stylexLightningCssOptions,
	stylexRootCssInjectionTarget,
} from './stylex.config'

/**
 * Stubs `*.dev.ts` and `*.dev.tsx` modules out of production builds. Rolldown still loads modules
 * imported from dead `import.meta.env.DEV` branches, and StyleX would then ship their CSS.
 */
const stubDevModules = {
	name: 'stub-dev-modules',
	apply: 'build',
	enforce: 'pre',
	load(id: string) {
		if (/\.dev\.tsx?$/.test(id)) return 'export {}'
	},
} as const

const gitBranchId = 'virtual:git-branch'
const resolvedGitBranchId = `\0${gitBranchId}`

let cachedBranch: string | undefined

function git(...args: string[]) {
	return execFileSync('git', args, { encoding: 'utf8' }).trim()
}

function currentBranch() {
	cachedBranch ??=
		git('branch', '--show-current') || git('rev-parse', '--short', 'HEAD')
	assert(cachedBranch)
	return cachedBranch
}

/**
 * Serves the branch the dev server runs on (the abbreviated commit SHA on a detached HEAD)
 * as the `virtual:git-branch` module. Git runs on first load and the result is kept for the process.
 */
const gitBranchPlugin = {
	name: 'git-branch',
	apply: 'serve',
	resolveId(id: string) {
		if (id === gitBranchId) return resolvedGitBranchId
	},
	load(id: string) {
		if (id !== resolvedGitBranchId) return
		return `export const branch = ${JSON.stringify(currentBranch())}`
	},
} as const

export default defineConfig({
	build: {
		rollupOptions: {
			external: (id) =>
				[
					'virtual:stylex:css-only',
					'rehype-mermaid',
					'mermaid-isomorphic',
					'playwright-core',
				].some((pkg) => id === pkg || id.startsWith(`${pkg}/`)),
		},
	},
	fmt,
	lint,
	optimizeDeps: {
		exclude: ['@prncss-xyz/react-utils'],
	},
	plugins: [
		stubDevModules,
		gitBranchPlugin,
		// the StyleX Vite plugin (@stylexjs/unplugin), keeps file watchers and cause the Vite dev server to keep alive when tests have completed
		process.env.VITEST
			? null
			: stylexInjectOnlyIntoTarget(
					stylex.vite({
						env: {
							basePath: buildBasePath(process.env),
						},
						aliases: {
							'@/*': [fileURLToPath(new URL('./src/*', import.meta.url))],
						},
						devMode: 'css-only',
						devPersistToDisk: true,
						lightningcssOptions: stylexLightningCssOptions,
						cssInjectionTarget: stylexRootCssInjectionTarget,
						runtimeInjection: false,
						useCSSLayers: { before: ['reset'] },
					}),
					stylexRootCssInjectionTarget,
				),
		react({ compiler: true }),
		contentCollections({
			isEnabled: (config) =>
				!process.env.VITEST &&
				(config.mode === 'production' ||
					('command' in config && config.command === 'serve')),
		}),
		ViteWebfontDownload(viteWebfontDownloadConfig),
		injectWebfontToCss(),
	],
	resolve: {
		alias: {
			'@': fileURLToPath(new URL('./src', import.meta.url)),
		},
	},
	run: {
		tasks: {
			check: {
				command: 'vp check',
				dependsOn: ['build'],
			},
			staged: {
				command: 'vp staged',
			},
			commitlint: {
				command: 'commitlint --edit',
			},
			start: {
				command: 'waku start',
				dependsOn: ['build'],
			},
			build: {
				command: 'waku build',
				cache: {
					output: ['dist/**'],
					input: [
						'tsconfig.json',
						'vite.config.ts',
						'package.json',
						'pnpm-workspace.yaml',
						'content/**',
						'**/src/**/*.{js,ts,jsx,tsx}',
					],
					env: ['VITE_GITHUB_REPOSITORY', 'VITE_BASE_URL', 'VITE_BASE_PATH'],
				},
			},
			tsc: {
				cache: {
					input: [
						'tsconfig.json',
						'vite.config.ts',
						'package.json',
						'pnpm-workspace.yaml',
						'content/**',
						'**/src/**/*.{js,ts,jsx,tsx}',
					],
				},
				command: 'tsc --noEmit',
				dependsOn: ['build'],
			},
			'tsc:changed': {
				cache: {
					input: [
						'tsconfig.json',
						'vite.config.ts',
						'package.json',
						'pnpm-workspace.yaml',
						'content/**',
						'**/src/**/*.{js,ts,jsx,tsx}',
					],
				},
				command: 'tsc --noEmit',
			},
			'test:e2e': {
				cache: {
					input: [
						'tsconfig.json',
						'vite.config.ts',
						'package.json',
						'pnpm-workspace.yaml',
						'content/**',
						'**/src/**/*.{js,ts,jsx,tsx}',
						'playwright.config.ts',
						'spec/**/*.spec.tsx',
					],
					env: ['VITE_GITHUB_REPOSITORY', 'VITE_BASE_URL', 'VITE_BASE_PATH'],
				},
				command: 'playwright test',
				dependsOn: ['build'],
			},
			'test:e2e:changed': {
				command: 'playwright test --only-changed',
			},
			'test:units': {
				cache: {
					input: [
						'tsconfig.json',
						'vite.config.ts',
						'package.json',
						'pnpm-workspace.yaml',
						'content/**',
						'**/src/**/*.{js,ts,jsx,tsx}',
					],
				},
				command: 'vp test',
			},
			'test:units:changed': {
				command: 'vp test --changed',
			},
			ci: {
				// Cancelling parallel tasks can orphan Playwright's web server and
				// keep the runner's output pipes open after a test failure.
				cache: false,
				command: [
					'vp run test:units',
					'vp run check:knip',
					'vp run check:box',
					'vp run build',
					'vp run check',
					'vp run tsc',
					'vp run test:e2e',
				],
			},
			pre_commit: {
				cache: false,
				command: [
					'vp run test:units:changed',
					'vp run check:knip',
					'vp run check:box',
					'vp run build',
					'vp run tsc:changed',
					'vp run test:e2e:changed',
				],
			},
		},
	},
	staged: {
		'*': 'coach',
	},
	test: {
		coverage: {
			exclude: ['**/src/**/*.test.{js,ts,jsx,tsx}', '**/src/test.setup.ts'],
			provider: 'v8',
			reporter: ['text', 'json'],
		},
		globals: true,
		include: ['**/src/**/*.test.{js,ts,jsx,tsx}'],
		passWithNoTests: true,
		pool: 'forks',
	},
})
