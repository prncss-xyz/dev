import type { Meta, StoryObj } from '@storybook/react'

import { Col } from '../Box'
import { Li, Ol, Ul } from './list'

const meta: Meta<typeof Ul> = {
	title: 'Layouts/Elements/List',
	component: Ul,
	parameters: { layout: 'padded' },
	tags: ['autodocs'],
}

export default meta

type Story = StoryObj<typeof Ul>
type TreeNode = readonly [label: string, children?: readonly TreeNode[]]

const unordered: readonly TreeNode[] = [
	[
		'Documents',
		[
			['Projects', [['Architecture diagrams'], ['Meeting notes']]],
			['Photos', [['Vacation album'], ['Screenshots']]],
		],
	],
	['Downloads', [['Tools', [['Package managers'], ['CLI utilities']]]]],
]

const ordered: readonly TreeNode[] = [
	[
		'Plan the feature',
		[
			['Research', [['Gather requirements'], ['Review existing patterns']]],
			['Design', [['Wireframe the UI'], ['Define data model']]],
		],
	],
	[
		'Implement',
		[
			[
				'Build components',
				[['Create styled primitives'], ['Compose page layout']],
			],
		],
	],
	['Ship to production'],
]

type TreeProps = {
	List: typeof Ul | typeof Ol
	nodes: readonly TreeNode[]
	depth: number
}

function Tree({ List, nodes, depth }: TreeProps) {
	return (
		<List data-depth={depth}>
			{nodes.map(([label, children]) => (
				<Li key={label}>
					{label}
					{children && <Tree List={List} nodes={children} depth={depth + 1} />}
				</Li>
			))}
		</List>
	)
}

/** Unordered (bulleted) list with 3 levels of nesting. */
export const Unordered: Story = {
	render: () => (
		<Col w='readable' align='stretch'>
			<Tree List={Ul} nodes={unordered} depth={0} />
		</Col>
	),
}

/** Ordered (numbered) list with 3 levels of nesting. */
export const Ordered: Story = {
	render: () => (
		<Col w='readable' align='stretch'>
			<Tree List={Ol} nodes={ordered} depth={0} />
		</Col>
	),
}
