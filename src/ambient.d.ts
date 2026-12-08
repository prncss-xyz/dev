declare module '*.css'
declare module 'virtual:stylex:css-only'

interface ImportMeta {
	readonly viteRsc: {
		loadCss: (importer?: string) => import('react').ReactNode
	}
}
