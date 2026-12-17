declare module '*.css'
declare module 'virtual:stylex:css-only'
declare module 'virtual:git-branch' {
	export const branch: string
}

interface ImportMeta {
	readonly viteRsc: {
		loadCss: (importer?: string) => import('react').ReactNode
	}
}
