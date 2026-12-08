import type { Meta, StoryObj } from '@storybook/react'

import { Col } from '../Box'
import { JsonPre } from './JsonPre'

const meta: Meta<typeof JsonPre> = {
	title: 'Layouts/Elements/Json',
	component: JsonPre,
	parameters: { layout: 'padded' },
	tags: ['autodocs'],
}

export default meta

type Story = StoryObj<typeof JsonPre>

/** A simple JSON object display. */
export const Default: Story = {
	args: {
		u: {
			name: 'Timer Demo',
			version: '1.0.0',
			active: true,
			tags: ['react', 'waku', 'stylex', 'shiki'],
		},
	},
	render: (args) => (
		<Col w='readable' align='stretch'>
			<JsonPre {...args} />
		</Col>
	),
}

/** A more complex nested JSON structure to show syntax highlighting details. */
export const Complex: Story = {
	args: {
		u: {
			id: 'task-12345',
			title: 'Integrate Shiki syntax highlighting',
			status: 'in-progress',
			priority: 'high',
			creator: {
				name: 'Antigravity',
				role: 'AI Assistant',
			},
			stats: {
				linesAdded: 67,
				linesDeleted: 3,
				filesModified: [
					'src/layouts/elements/json.tsx',
					'src/layouts/elements/json.stories.tsx',
				],
			},
			metadata: null,
			tags: ['storybook', 'react-19', 'async-components'],
		},
	},
	render: (args) => (
		<Col w='readable' align='stretch'>
			<JsonPre {...args} />
		</Col>
	),
}
