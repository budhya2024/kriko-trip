'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import AuthModal from './AuthModal'
import { useAuth } from './AuthContext'

const PAGES_WITH_OWN_AUTH_FLOW = new Set(['/login', '/register'])

export default function ProfileCompletionPrompt() {
  const pathname = usePathname()
  const { isLoggedIn, isAuthLoading, profileComplete } = useAuth()
  const [isDismissed, setIsDismissed] = useState(false)

  const shouldPrompt =
    isLoggedIn &&
    !isAuthLoading &&
    !profileComplete &&
    !isDismissed &&
    !PAGES_WITH_OWN_AUTH_FLOW.has(pathname)

  return <AuthModal isOpen={shouldPrompt} onClose={() => setIsDismissed(true)} initialStep="profile" />
}
