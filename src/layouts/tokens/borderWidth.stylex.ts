import { defineVars } from '@stylexjs/stylex'

export const borderWidth = defineVars({
	none: '0px',
	hairline: {
		default: '1px',
		'@media (2dppx <= resolution < 3dppx)': '0.5px',
		'@media (resolution >= 3dppx)': '0.333333px',
	},
	thin: '1px',
	medium: '2px',
	thick: '0.25rem',
})
