'use client'

import * as stylex from '@stylexjs/stylex'
import { toJsxRuntime } from 'hast-util-to-jsx-runtime'
import { type ReactNode, useEffect, useState } from 'react'
import { Fragment, jsx, jsxs } from 'react/jsx-runtime'
import { createHighlighter } from 'shiki'

import { shikiThemes } from '../shiki'

type Highlighter = Awaited<ReturnType<typeof createHighlighter>>

const highlighterPromise = createHighlighter({
	langs: ['json'],
	themes: [shikiThemes.light, shikiThemes.dark],
})

let cachedHighlighter: Highlighter | null = null

void highlighterPromise.then((highlighter) => {
	cachedHighlighter = highlighter
})

const styles = stylex.create({
	loading: {
		whiteSpace: 'pre-wrap',
	},
})

function highlightJson(highlighter: Highlighter, jsonStr: string): ReactNode {
	const hast = highlighter.codeToHast(jsonStr, {
		lang: 'json',
		themes: shikiThemes,
		transformers: [
			{
				pre(node) {
					const currentClass = node.properties.className
					const currentClasses = Array.isArray(currentClass)
						? currentClass.map(String)
						: []
					node.properties.className = currentClasses
				},
			},
		],
	})
	return toJsxRuntime(hast, { Fragment, jsx, jsxs })
}

export function JsonPre({ u }: { u: unknown }) {
	const jsonStr = JSON.stringify(u, null, 2)

	const [highlighter, setHighlighter] = useState<Highlighter | null>(
		() => cachedHighlighter,
	)

	useEffect(() => {
		let active = true
		void highlighterPromise.then((highlighter) => {
			if (!active) return
			setHighlighter(highlighter)
		})
		return () => {
			active = false
		}
	}, [])

	if (highlighter === null)
		return <pre {...stylex.props(styles.loading)}>{jsonStr}</pre>
	return highlightJson(highlighter, jsonStr)
}
