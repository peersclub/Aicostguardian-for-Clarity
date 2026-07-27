import React from 'react'

export default function DesignLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      {children}
    </>
  )
}

// This layout doesn't require authentication - it's a public page