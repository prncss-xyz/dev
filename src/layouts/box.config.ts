import { defineBoxConfig } from '../../scripts/box/config.ts'

const sizes = { file: './tokens/sizes.stylex.ts', export: 'sizes' } as const
const spaces = { file: './tokens/spaces.stylex.ts', export: 'spaces' } as const
const colors = { file: './tokens/colors.stylex.ts', export: 'colors' } as const

export default defineBoxConfig({
	output: './Box.gen.tsx',
	props: {
		flex: {
			type: 'enum',
			values: {
				col: { display: 'flex', flexDirection: 'column' },
				row: { display: 'flex', flexDirection: 'row' },
			},
		},
		wrap: { type: 'flag', style: { flexWrap: 'wrap' } },
		h: { type: 'token', ...sizes, properties: ['height'] },
		maxH: { type: 'token', ...sizes, properties: ['maxHeight'] },
		maxW: { type: 'token', ...sizes, properties: ['maxWidth'] },
		minH: { type: 'token', ...sizes, properties: ['minHeight'] },
		minW: { type: 'token', ...sizes, properties: ['minWidth'] },
		w: { type: 'token', ...sizes, properties: ['width'] },
		p: { type: 'token', ...spaces, properties: ['padding'] },
		pb: { type: 'token', ...spaces, properties: ['paddingBottom'] },
		pl: { type: 'token', ...spaces, properties: ['paddingLeft'] },
		pr: { type: 'token', ...spaces, properties: ['paddingRight'] },
		pt: { type: 'token', ...spaces, properties: ['paddingTop'] },
		fontFamily: {
			type: 'token',
			file: './tokens/fontFamilies.stylex.ts',
			export: 'fontFamilies',
			properties: ['fontFamily'],
		},
		fontSize: {
			type: 'token',
			file: './tokens/fontSizes.stylex.ts',
			export: 'fontSizes',
			properties: ['fontSize'],
		},
		fontWeight: {
			type: 'token',
			file: './tokens/fontWeights.stylex.ts',
			export: 'fontWeights',
			properties: ['fontWeight'],
		},
		italic: { type: 'flag', style: { fontStyle: 'italic' } },
		underline: { type: 'flag', style: { textDecoration: 'underline' } },
		monospace: { type: 'flag', style: { fontFamily: 'monospace' } },
		px: {
			type: 'token',
			...spaces,
			properties: ['paddingLeft', 'paddingRight'],
		},
		py: {
			type: 'token',
			...spaces,
			properties: ['paddingBottom', 'paddingTop'],
		},
		gap: { type: 'token', ...spaces, properties: ['gap'] },
		grow: { type: 'enum', values: { 1: { flexGrow: 1 } } },
		align: {
			type: 'enum',
			values: {
				baseline: { alignItems: 'baseline' },
				center: { alignItems: 'center' },
				end: { alignItems: 'flex-end' },
				start: { alignItems: 'flex-start' },
				stretch: { alignItems: 'stretch' },
			},
		},
		justify: {
			type: 'enum',
			values: {
				around: { justifyContent: 'space-around' },
				between: { justifyContent: 'space-between' },
				center: { justifyContent: 'center' },
				end: { justifyContent: 'flex-end' },
				start: { justifyContent: 'flex-start' },
			},
		},
		textAlign: {
			type: 'enum',
			values: {
				center: { textAlign: 'center' },
				left: { textAlign: 'left' },
			},
		},
		color: { type: 'token', ...colors, properties: ['color'] },
		bg: { type: 'token', ...colors, properties: ['backgroundColor'] },
		borderColor: { type: 'token', ...colors, properties: ['borderColor'] },
		border: {
			type: 'enum',
			values: {
				bottom: { borderBottomStyle: 'solid' },
				around: { borderStyle: 'solid' },
			},
		},
		borderRadius: {
			type: 'token',
			file: './tokens/borderRadii.stylex.ts',
			export: 'borderRadii',
			properties: ['borderRadius'],
		},
		borderWidth: {
			type: 'token',
			file: './tokens/borderWidth.stylex.ts',
			export: 'borderWidth',
			properties: ['borderWidth'],
		},
	},
})
