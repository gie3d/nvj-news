'use client'

import { useState } from 'react'

export const RefreshButton = () => {
  const [spinning, setSpinning] = useState(false)

  const handleRefresh = () => {
    setSpinning(true)
    window.location.reload()
  }

  return (
    <button
      type="button"
      className="nav-refresh"
      data-spinning={spinning || undefined}
      onClick={handleRefresh}
      aria-label="Refresh page"
      title="Refresh"
    >
      <svg
        viewBox="0 0 24 24"
        width="15"
        height="15"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M21 12a9 9 0 1 1-2.64-6.36" />
        <polyline points="21 3 21 9 15 9" />
      </svg>
    </button>
  )
}
