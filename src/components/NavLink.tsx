'use client'
import { isoAssert } from '@prncss-xyz/react-utils'
import {
	type ComponentProps,
	createContext,
	type ReactNode,
	use,
	useOptimistic,
	useTransition,
} from 'react'
import { Link, useRouter } from 'waku'

type Navigation = {
	path: string
	next: string | undefined
	navigate: (to: string, scroll: boolean | undefined) => void
}

const NavigationContext = createContext<Navigation | null>(null)

/**
 * Shares the committed path and the pending destination between every `NavLink`,
 * so a navigation started from any link highlights the destination everywhere.
 */
export function NavigationProvider({ children }: { children: ReactNode }) {
	const { path, push } = useRouter()
	const [next, setNext] = useOptimistic<string | undefined>(undefined)
	const [, startTransition] = useTransition()
	function navigate(to: string, scroll: boolean | undefined) {
		startTransition(async () => {
			setNext(to)
			await push(to as any, { scroll })
		})
	}
	return (
		<NavigationContext value={{ path, next, navigate }}>
			{children}
		</NavigationContext>
	)
}

/**
 * While a page loads, both the link to the current page and the link to the
 * destination are marked `aria-current`; the current one clears on commit.
 */
export function NavLink({
	to,
	children,
	onClick,
	scroll,
	...rest
}: Omit<ComponentProps<typeof Link>, 'to'> & { to: string }) {
	const navigation = use(NavigationContext)
	isoAssert(navigation, 'NavLink must be rendered inside NavigationProvider')
	const { path, next, navigate } = navigation
	return (
		<Link
			{...rest}
			aria-current={path === to || next === to ? 'page' : undefined}
			to={to as any}
			onClick={(event) => {
				onClick?.(event)
				if (
					event.defaultPrevented ||
					event.button !== 0 ||
					event.metaKey ||
					event.ctrlKey ||
					event.shiftKey ||
					event.altKey
				)
					return
				event.preventDefault()
				const destination = new URL(event.currentTarget.href)
				const smoothScroll =
					scroll !== false && !destination.hash && (scroll || path !== to)
				if (smoothScroll) {
					window.scrollTo({
						left: 0,
						top: 0,
						behavior: window.matchMedia('(prefers-reduced-motion: reduce)')
							.matches
							? 'instant'
							: 'smooth',
					})
				}
				navigate(to, smoothScroll ? false : scroll)
			}}
		>
			{children}
		</Link>
	)
}
