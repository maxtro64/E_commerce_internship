'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'

const Switch = React.forwardRef(({ className, checked, onChange, disabled, ...props }, ref) => {
  const [internalChecked, setInternalChecked] = React.useState(checked || false)

  React.useEffect(() => {
    if (checked !== undefined) {
      setInternalChecked(checked)
    }
  }, [checked])

  const handleToggle = () => {
    if (disabled) return
    const newState = !internalChecked
    setInternalChecked(newState)
    if (onChange) onChange(newState)
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={internalChecked}
      disabled={disabled}
      ref={ref}
      onClick={handleToggle}
      className={cn(
        'peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:opacity-50',
        internalChecked ? 'bg-blue-600' : 'bg-white/10',
        className
      )}
      {...props}
    >
      <span
        className={cn(
          'pointer-events-none block h-5 w-5 rounded-full bg-white shadow-lg ring-0 transition-transform',
          internalChecked ? 'translate-x-5' : 'translate-x-0'
        )}
      />
    </button>
  )
})

Switch.displayName = 'Switch'

export { Switch }
