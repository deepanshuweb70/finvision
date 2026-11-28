import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { Plus } from 'lucide-react'
import { Button } from '../components/Button'

const meta = {
  title: 'FinVision/Controls/Button',
  component: Button,
  tags: ['autodocs'],
  parameters: { layout: 'centered' },
  args: { children: 'Add position', onClick: fn() },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = { args: { variant: 'primary' } }
export const Secondary: Story = { args: { variant: 'secondary' } }
export const Ghost: Story = { args: { variant: 'ghost' } }
export const Small: Story = { args: { variant: 'primary', size: 'small', children: 'Save' } }
export const WithIcon: Story = { args: { variant: 'primary', children: <><Plus size={15} /> Add position</> } }
export const Disabled: Story = { args: { disabled: true, children: 'Unavailable' } }
