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

function Projects() {
	return (
		<Li>
			Projects
			<Ul data-depth={2}>
				<Li>Architecture diagrams</Li>
				<Li>Meeting notes</Li>
			</Ul>
		</Li>
	)
}

function Photos() {
	return (
		<Li>
			Photos
			<Ul data-depth={2}>
				<Li>Vacation album</Li>
				<Li>Screenshots</Li>
			</Ul>
		</Li>
	)
}

function Tools() {
	return (
		<Li>
			Tools
			<Ul data-depth={2}>
				<Li>Package managers</Li>
				<Li>CLI utilities</Li>
			</Ul>
		</Li>
	)
}

function Documents() {
	return (
		<Li>
			Documents
			<Ul data-depth={1}>
				<Projects />
				<Photos />
			</Ul>
		</Li>
	)
}

function Downloads() {
	return (
		<Li>
			Downloads
			<Ul data-depth={1}>
				<Tools />
			</Ul>
		</Li>
	)
}

/** Unordered (bulleted) list with 3 levels of nesting. */
export const Unordered: Story = {
	render: () => (
		<Col w='readable' align='stretch'>
			<Ul data-depth={0}>
				<Documents />
				<Downloads />
			</Ul>
		</Col>
	),
}

function Research() {
	return (
		<Li>
			Research
			<Ol data-depth={2}>
				<Li>Gather requirements</Li>
				<Li>Review existing patterns</Li>
			</Ol>
		</Li>
	)
}

function Design() {
	return (
		<Li>
			Design
			<Ol data-depth={2}>
				<Li>Wireframe the UI</Li>
				<Li>Define data model</Li>
			</Ol>
		</Li>
	)
}

function BuildComponents() {
	return (
		<Li>
			Build components
			<Ol data-depth={2}>
				<Li>Create styled primitives</Li>
				<Li>Compose page layout</Li>
			</Ol>
		</Li>
	)
}

function PlanFeature() {
	return (
		<Li>
			Plan the feature
			<Ol data-depth={1}>
				<Research />
				<Design />
			</Ol>
		</Li>
	)
}

function Implement() {
	return (
		<Li>
			Implement
			<Ol data-depth={1}>
				<BuildComponents />
			</Ol>
		</Li>
	)
}

/** Ordered (numbered) list with 3 levels of nesting. */
export const Ordered: Story = {
	render: () => (
		<Col w='readable' align='stretch'>
			<Ol data-depth={0}>
				<PlanFeature />
				<Implement />
				<Li>Ship to production</Li>
			</Ol>
		</Col>
	),
}
