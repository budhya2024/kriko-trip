'use client'

import React, { createContext, useContext } from 'react'
import { EMPTY_SITE_NAVIGATION, type SiteNavigation } from '@/lib/navigation'

const SiteNavigationContext = createContext<SiteNavigation>(EMPTY_SITE_NAVIGATION)

export interface SiteNavigationProviderProps {
  children: React.ReactNode
  navigation: SiteNavigation
}

export function SiteNavigationProvider({ children, navigation }: SiteNavigationProviderProps) {
  return <SiteNavigationContext.Provider value={navigation}>{children}</SiteNavigationContext.Provider>
}

export function useSiteNavigation(): SiteNavigation {
  return useContext(SiteNavigationContext)
}
