import * as stylex from '@stylexjs/stylex'
import { type ComponentProps, Fragment } from 'react'

import { siteFontFamily, siteWebfontCssUrl } from '../../../fontConstants'
import { embedWebfontCss } from '../../utils/embedWebfontCss'
import { Img as BaseImg } from '../images/Img'
import { createMarkdown } from '../MD/createMD'
import { A } from './A'
import { Blockquote } from './Blockquote'
import { H1, H2, H3 } from './Heading'
import { Li, Ol, Ul } from './list'
import { P } from './P'
import { shikiThemes } from './shiki'
import { Small, Sub, Sup } from './Small'

const styles = stylex.create({
	img: {
		maxHeight: '50vh',
	},
})

function Img({ style, ...rest }: ComponentProps<typeof BaseImg>) {
	return <BaseImg {...rest} style={[styles.img, style]} />
}

export const { createMD, mdToHtml } = createMarkdown({
	fontFamily: siteFontFamily,
	getFontCss: (text) =>
		embedWebfontCss(
			`${siteWebfontCssUrl}&text=${encodeURIComponent(text)}`,
			siteFontFamily,
			text,
		),
	shikiThemes,
})

export const markdownElements = {
	a: A,
	blockquote: Blockquote,
	h1: H1,
	h2: H2,
	h3: H3,
	img: Img,
	li: Li,
	ol: Ol,
	p: P,
	small: Small,
	sub: Sub,
	sup: Sup,
	ul: Ul,
}

export const MD = createMD(markdownElements)

export const MDFrag = createMD({ ...markdownElements, frag: Fragment })
