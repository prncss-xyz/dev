import { vi } from 'vite-plus/test'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

vi.mock('@stylexjs/stylex', () => ({
	create: <T>(x: T) => x,
	props: () => ({}),
	defineVars: <T>(x: T) => x,
}))
