'use client'

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  fetchMyProfile,
  updateMyProfile,
  type CustomerProfileData,
  type UpdateCustomerProfilePayload,
} from '@/lib/api/customer'
import {
  confirmCustomerEmailChange,
  fetchAuthConfig,
  requestCustomerEmailChange,
  requestCustomerSignInCode,
  resendCustomerVerificationCode,
  signInCustomer,
  signInCustomerWithCode,
  signOutCustomer,
  signUpCustomer,
  verifyCustomerEmail,
  type AuthConfig,
  type AuthUser,
} from '@/lib/api/auth'
import { ApiError } from '@/lib/api/errors'
import { onSessionExpired } from '@/lib/auth/session'

export interface UserProfile {
  name: string
  email: string
  phone: string
  phoneCountryCode: string
  phoneNumber: string
  avatar: string
  location?: string
  bio?: string
}

export interface ProfileUpdate {
  name?: string
  phoneCountryCode?: string
  phoneNumber?: string
  location?: string
  bio?: string
}

interface CompleteProfileInput {
  name: string
  phoneCountryCode: string
  phone: string
  location?: string
}

interface AuthResult {
  success: boolean
  error?: string
}

interface VerifyOtpResult extends AuthResult {
  profileComplete?: boolean
  emailVerificationRequired?: boolean
}

const EMAIL_VERIFICATION_REQUIRED: VerifyOtpResult = { success: true, emailVerificationRequired: true }

const DEFAULT_AUTH_CONFIG: AuthConfig = {
  passwordSignIn: true,
  customerSignUp: true,
  emailCodes: false,
  google: false,
}

interface AuthContextType {
  user: UserProfile | null
  isLoggedIn: boolean
  isAuthLoading: boolean
  isProfileDrawerOpen: boolean
  openProfileDrawer: () => void
  closeProfileDrawer: () => void
  authConfig: AuthConfig
  signInWithPassword: (email: string, password: string) => Promise<VerifyOtpResult>
  signUpWithPassword: (name: string, email: string, password: string) => Promise<VerifyOtpResult>
  sendEmailOtp: (email: string) => Promise<AuthResult>
  verifyEmailOtp: (email: string, otp: string) => Promise<VerifyOtpResult>
  confirmEmailVerification: (code: string) => Promise<VerifyOtpResult>
  resendEmailVerification: () => Promise<AuthResult>
  completeProfile: (input: CompleteProfileInput) => Promise<AuthResult>
  updateProfile: (updates: ProfileUpdate) => Promise<void>
  requestEmailChange: (newEmail: string) => Promise<AuthResult>
  confirmEmailChange: (newEmail: string, code: string) => Promise<AuthResult>
  updateAvatar: (avatarDataUrl: string) => void
  logout: () => Promise<void>
  refreshMe: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const DEFAULT_PHONE_COUNTRY_CODE = '+91'

const describeAuthError = (error: unknown, fallback: string): string => {
  if (!(error instanceof ApiError)) return 'Unable to reach the server. Please try again.'
  if (error.statusCode === 429) return 'Too many attempts. Please try again later.'
  if (error.statusCode === 401) return fallback
  return error.message || fallback
}

function mapProfileToUser(data: CustomerProfileData): UserProfile {
  const fullPhone = [data.phoneCountryCode, data.phone].filter(Boolean).join(' ')
  return {
    name: data.name,
    email: data.email,
    phone: fullPhone,
    phoneCountryCode: data.phoneCountryCode || DEFAULT_PHONE_COUNTRY_CODE,
    phoneNumber: data.phone || '',
    avatar: data.avatarUrl || '',
    location: data.location || '',
    bio: data.bio || '',
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [isAuthLoading, setIsAuthLoading] = useState(true)
  const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false)
  const isFetchingProfileRef = useRef(false)

  const [authConfig, setAuthConfig] = useState<AuthConfig>(DEFAULT_AUTH_CONFIG)

  useEffect(() => {
    try {
      localStorage.removeItem('krikotrip_user_profile')
      localStorage.removeItem('krikotrip_is_logged_in')
    } catch {
    }
  }, [])

  const clearSession = useCallback(() => {
    setUser(null)
    setIsProfileDrawerOpen(false)
  }, [])

  const loadProfile = useCallback(async (): Promise<boolean | null> => {
    if (isFetchingProfileRef.current) {
      return null
    }
    isFetchingProfileRef.current = true
    try {
      const data = await fetchMyProfile()
      setUser(mapProfileToUser(data))
      return data.profileComplete
    } catch {
      setUser(null)
      return null
    } finally {
      isFetchingProfileRef.current = false
      setIsAuthLoading(false)
    }
  }, [])

  useEffect(() => {
    let isCancelled = false
    void (async () => {
      const [profile, config] = await Promise.allSettled([fetchMyProfile(), fetchAuthConfig()])
      if (isCancelled) return
      if (config.status === 'fulfilled') {
        setAuthConfig(config.value)
      }
      if (profile.status === 'fulfilled') {
        setUser(mapProfileToUser(profile.value))
      }
      setIsAuthLoading(false)
    })()
    return () => {
      isCancelled = true
    }
  }, [])

  useEffect(() => onSessionExpired(clearSession), [clearSession])

  const openProfileDrawer = useCallback(() => setIsProfileDrawerOpen(true), [])
  const closeProfileDrawer = useCallback(() => setIsProfileDrawerOpen(false), [])

  const finishSignIn = useCallback(async (): Promise<VerifyOtpResult> => {
    const complete = await loadProfile()
    return { success: true, profileComplete: complete ?? false }
  }, [loadProfile])

  const finishPasswordSession = useCallback(
    (authUser: AuthUser): Promise<VerifyOtpResult> =>
      authUser.emailVerified ? finishSignIn() : Promise.resolve(EMAIL_VERIFICATION_REQUIRED),
    [finishSignIn],
  )

  const signInWithPassword = useCallback(
    async (email: string, password: string): Promise<VerifyOtpResult> => {
      let authUser: AuthUser
      try {
        authUser = await signInCustomer(email, password)
      } catch (error: unknown) {
        return { success: false, error: describeAuthError(error, 'Incorrect email or password.') }
      }
      return finishPasswordSession(authUser)
    },
    [finishPasswordSession],
  )

  const signUpWithPassword = useCallback(
    async (name: string, email: string, password: string): Promise<VerifyOtpResult> => {
      let authUser: AuthUser
      try {
        authUser = await signUpCustomer(name, email, password)
      } catch (error: unknown) {
        return { success: false, error: describeAuthError(error, 'Could not create your account.') }
      }
      return finishPasswordSession(authUser)
    },
    [finishPasswordSession],
  )

  const confirmEmailVerification = useCallback(
    async (code: string): Promise<VerifyOtpResult> => {
      try {
        await verifyCustomerEmail(code)
      } catch (error: unknown) {
        return { success: false, error: describeAuthError(error, 'Invalid or expired verification code.') }
      }
      return finishSignIn()
    },
    [finishSignIn],
  )

  const resendEmailVerification = useCallback(async (): Promise<AuthResult> => {
    try {
      await resendCustomerVerificationCode()
      return { success: true }
    } catch (error: unknown) {
      return { success: false, error: describeAuthError(error, 'Failed to resend the code.') }
    }
  }, [])

  const sendEmailOtp = useCallback(async (email: string): Promise<AuthResult> => {
    try {
      await requestCustomerSignInCode(email)
      return { success: true }
    } catch (error: unknown) {
      return { success: false, error: describeAuthError(error, 'Failed to send verification code.') }
    }
  }, [])

  const verifyEmailOtp = useCallback(
    async (email: string, otp: string): Promise<VerifyOtpResult> => {
      try {
        await signInCustomerWithCode(email, otp)
      } catch (error: unknown) {
        return { success: false, error: describeAuthError(error, 'Invalid or expired verification code.') }
      }
      return finishSignIn()
    },
    [finishSignIn],
  )

  const completeProfile = useCallback(
    async (input: CompleteProfileInput): Promise<AuthResult> => {
      try {
        const payload: UpdateCustomerProfilePayload = {
          name: input.name,
          phoneCountryCode: input.phoneCountryCode,
          phone: input.phone,
          location: input.location || null,
        }
        const updated = await updateMyProfile(payload)
        setUser(mapProfileToUser(updated))
        return { success: true }
      } catch {
        return { success: false, error: 'Failed to save profile. Please try again.' }
      }
    },
    [],
  )

  const updateProfile = useCallback(async (updates: ProfileUpdate): Promise<void> => {
    try {
      const payload: UpdateCustomerProfilePayload = {}
      if (updates.name !== undefined) {
        payload.name = updates.name
      }
      if (updates.phoneNumber !== undefined) {
        payload.phone = updates.phoneNumber
      }
      if (updates.phoneCountryCode !== undefined) {
        payload.phoneCountryCode = updates.phoneCountryCode
      }
      if (updates.location !== undefined) {
        payload.location = updates.location
      }
      if (updates.bio !== undefined) {
        payload.bio = updates.bio
      }
      const updated = await updateMyProfile(payload)
      setUser(mapProfileToUser(updated))
    } catch (err: unknown) {
      throw err
    }
  }, [])

  const requestEmailChange = useCallback(async (newEmail: string): Promise<AuthResult> => {
    try {
      await requestCustomerEmailChange(newEmail)
      return { success: true }
    } catch (error: unknown) {
      return { success: false, error: describeAuthError(error, 'Please sign in again to change your email.') }
    }
  }, [])

  const confirmEmailChange = useCallback(async (newEmail: string, code: string): Promise<AuthResult> => {
    try {
      const authUser = await confirmCustomerEmailChange(newEmail, code)
      setUser((prev) => (prev ? { ...prev, email: authUser.email } : null))
      return { success: true }
    } catch (error: unknown) {
      return { success: false, error: describeAuthError(error, 'The code is incorrect or has expired.') }
    }
  }, [])

  const updateAvatar = useCallback((avatarDataUrl: string) => {
    setUser((prev) => (prev ? { ...prev, avatar: avatarDataUrl } : null))
  }, [])

  const logout = useCallback(async (): Promise<void> => {
    try {
      await signOutCustomer()
    } catch {
    } finally {
      clearSession()
    }
  }, [clearSession])

  const refreshMe = useCallback(async (): Promise<void> => {
    await loadProfile()
  }, [loadProfile])

  const isLoggedIn = user !== null && !isAuthLoading

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn,
        isAuthLoading,
        isProfileDrawerOpen,
        openProfileDrawer,
        closeProfileDrawer,
        authConfig,
        signInWithPassword,
        signUpWithPassword,
        sendEmailOtp,
        verifyEmailOtp,
        confirmEmailVerification,
        resendEmailVerification,
        completeProfile,
        updateProfile,
        requestEmailChange,
        confirmEmailChange,
        updateAvatar,
        logout,
        refreshMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
