'use client'

import React, { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import brandLogo from '@/public/assets/images/brand-logo.png'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
  User,
} from 'lucide-react'
import { useAuth } from './AuthContext'
import { profileFormSchema } from '@/lib/validation/forms'
import { validateForm } from '@/lib/validation/field-errors'
import CountryPhoneSelect from './CountryPhoneSelect'

export type AuthFlowStep = 'input' | 'otp' | 'profile'

interface AuthFlowProps {
  onSuccess?: () => void
  redirectTo?: string
  isModal?: boolean
  initialStep?: Extract<AuthFlowStep, 'input' | 'profile'>
}

export default function AuthFlow({
  onSuccess,
  redirectTo = '/',
  isModal = false,
  initialStep = 'input',
}: AuthFlowProps) {
  const router = useRouter()
  const {
    isLoggedIn,
    user,
    authConfig,
    signInWithPassword,
    signUpWithPassword,
    sendEmailOtp,
    verifyEmailOtp,
    confirmEmailVerification,
    resendEmailVerification,
    completeProfile,
  } = useAuth()

  const [activeTab, setActiveTab] = useState<'email' | 'mobile'>('email')
  const [step, setStep] = useState<AuthFlowStep>(initialStep)
  const [otpPurpose, setOtpPurpose] = useState<'sign_in' | 'verify_email'>('sign_in')

  const [emailInput, setEmailInput] = useState(user?.email ?? '')
  const [method, setMethod] = useState<'password' | 'code'>('password')
  const [isSignUp, setIsSignUp] = useState(false)
  const [password, setPassword] = useState('')
  const activeMethod = authConfig.emailCodes ? method : 'password'
  const [otp, setOtp] = useState<string[]>(['', '', '', '', '', ''])
  const [timer, setTimer] = useState(30)
  const [isResendActive, setIsResendActive] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const [fullName, setFullName] = useState(user?.name ?? '')
  const [phoneCountryCode, setPhoneCountryCode] = useState('+91')
  const [phone, setPhone] = useState('')
  const [location, setLocation] = useState('')

  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([])

  const safeRedirect =
    redirectTo && redirectTo.startsWith('/') && !redirectTo.startsWith('//')
      ? redirectTo
      : '/'

  useEffect(() => {
    if (isLoggedIn && step !== 'profile') {
      if (onSuccess) {
        onSuccess()
      } else {
        router.push(safeRedirect)
      }
    }
  }, [isLoggedIn, step, onSuccess, router, safeRedirect])

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>
    if (step === 'otp' && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            setIsResendActive(true)
            return 0
          }
          return prev - 1
        });
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [step, timer])

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage('')

    const cleanEmail = emailInput.trim().toLowerCase()
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setErrorMessage('Please enter a valid email address')
      return
    }

    setIsLoading(true)
    const result = await sendEmailOtp(cleanEmail)
    setIsLoading(false)

    if (!result.success) {
      setErrorMessage(result.error || 'Failed to send verification code')
      return
    }

    openOtpStep('sign_in')
  }

  const openOtpStep = (purpose: 'sign_in' | 'verify_email') => {
    setOtpPurpose(purpose)
    setStep('otp')
    setTimer(30)
    setIsResendActive(false)
    setOtp(['', '', '', '', '', ''])
    setTimeout(() => {
      otpInputRefs.current[0]?.focus()
    }, 100)
  }

  const handleResendOtp = async () => {
    if (!isResendActive || isLoading) {
      return
    }
    setErrorMessage('')
    setIsLoading(true)
    const result =
      otpPurpose === 'verify_email'
        ? await resendEmailVerification()
        : await sendEmailOtp(emailInput.trim().toLowerCase())
    setIsLoading(false)

    if (!result.success) {
      setErrorMessage(result.error || 'Failed to resend code')
      return
    }

    setTimer(30)
    setIsResendActive(false)
    setOtp(['', '', '', '', '', ''])
    otpInputRefs.current[0]?.focus()
  }

  const handleOtpChange = (index: number, value: string) => {
    const cleanValue = value.replace(/\D/g, '').slice(-1)
    const newOtp = [...otp]
    newOtp[index] = cleanValue
    setOtp(newOtp)
    if (errorMessage) {
      setErrorMessage('')
    }

    if (cleanValue && index < 5) {
      otpInputRefs.current[index + 1]?.focus()
    }
  }

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus()
    }
  }

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!pasted) {
      return
    }
    const newOtp = [...otp]
    for (let i = 0; i < 6; i++) {
      newOtp[i] = pasted[i] || ''
    }
    setOtp(newOtp)
    const nextIndex = Math.min(pasted.length, 5)
    otpInputRefs.current[nextIndex]?.focus()
  }

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    const enteredOtp = otp.join('')
    if (enteredOtp.length !== 6) {
      setErrorMessage('Please enter the full 6-digit verification code')
      return
    }

    setErrorMessage('')
    setIsLoading(true)
    const result =
      otpPurpose === 'verify_email'
        ? await confirmEmailVerification(enteredOtp)
        : await verifyEmailOtp(emailInput.trim().toLowerCase(), enteredOtp)
    setIsLoading(false)

    if (!result.success) {
      setErrorMessage(result.error || 'Invalid or expired code')
      return
    }

    if (result.profileComplete === false) {
      setStep('profile')
      return
    }

    if (onSuccess) {
      onSuccess()
    } else {
      router.push(safeRedirect)
    }
  }

  const handleCompleteProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const validation = validateForm(profileFormSchema, {
      name: fullName,
      countryCode: phoneCountryCode,
      phone,
      location,
      bio: '',
    })
    if (!validation.success) {
      setErrorMessage(Object.values(validation.errors)[0] ?? 'Please check your details')
      return
    }

    setErrorMessage('')
    setIsLoading(true)
    const result = await completeProfile({
      name: validation.data.name,
      phoneCountryCode: validation.data.countryCode,
      phone: validation.data.phone,
      location: validation.data.location,
    })
    setIsLoading(false)

    if (!result.success) {
      setErrorMessage(result.error || 'Failed to complete profile')
      return
    }

    if (onSuccess) {
      onSuccess()
    } else {
      router.push(safeRedirect)
    }
  }

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage('')

    const cleanEmail = emailInput.trim().toLowerCase()
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setErrorMessage('Please enter a valid email address')
      return
    }
    if (isSignUp && fullName.trim().length < 2) {
      setErrorMessage('Please enter your full name')
      return
    }
    if (password.length < (isSignUp ? 8 : 1)) {
      setErrorMessage(isSignUp ? 'Use at least 8 characters for your password' : 'Please enter your password')
      return
    }

    setIsLoading(true)
    const result = isSignUp
      ? await signUpWithPassword(fullName.trim(), cleanEmail, password)
      : await signInWithPassword(cleanEmail, password)
    setIsLoading(false)

    if (!result.success) {
      setErrorMessage(result.error || 'Sign in failed. Please try again.')
      return
    }
    setPassword('')
    if (result.emailVerificationRequired) {
      openOtpStep('verify_email')
      return
    }
    if (!result.profileComplete) {
      setStep('profile')
    }
  }

  const switchMethod = (next: 'password' | 'code') => {
    setErrorMessage('')
    setMethod(next)
  }

  const emailField = (
    <div>
      <label htmlFor="auth-email" className="block text-xs font-normal text-gray-700 mb-1">
        Email Address
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
          <Mail className="h-4 w-4" />
        </div>
        <input
          id="auth-email"
          type="email"
          required
          autoFocus
          autoComplete="email"
          disabled={isLoading}
          value={emailInput}
          onChange={(e) => {
            setEmailInput(e.target.value)
            if (errorMessage) {
              setErrorMessage('')
            }
          }}
          placeholder="you@example.com"
          className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-gray-300 text-xs sm:text-sm text-gray-900 bg-white placeholder-gray-400 focus:outline-none focus:border-[#1877F2] transition-colors"
        />
      </div>
    </div>
  )

  return (
    <div className={`w-full ${isModal ? '' : 'max-w-[420px] mx-auto bg-white rounded-xl border border-gray-200 p-6 sm:p-8'}`}>
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center mb-3">
          <Image
            src={brandLogo}
            alt="KrikoTrip"
            className="h-7 w-auto object-contain"
            priority
          />
        </div>
        <h2 className="text-xl font-medium text-gray-900 tracking-tight">
          {step === 'input' && (isSignUp ? 'Create Account' : 'Sign In')}
          {step === 'otp' && 'Enter Verification Code'}
          {step === 'profile' && 'Complete Your Profile'}
        </h2>
        <p className="text-xs text-gray-500 font-normal mt-1">
          {step === 'input' && 'Explore handcrafted tours, track enquiries & earn rewards.'}
          {step === 'otp' && `Enter the 6-digit code sent to ${emailInput}`}
          {step === 'profile' && 'Tell us your name and phone number to finalize your account.'}
        </p>
      </div>

      {step === 'input' && (
        <div className="flex border-b border-gray-200 mb-5">
          <button
            type="button"
            onClick={() => setActiveTab('email')}
            className={`flex-1 py-2 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'email'
                ? 'border-[#1877F2] text-[#1877F2]'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            Email
          </button>
          <button
            type="button"
            disabled
            className="flex-1 py-2 text-xs sm:text-sm font-semibold border-b-2 border-transparent text-gray-400 cursor-not-allowed inline-flex items-center justify-center gap-1.5"
            title="Mobile OTP sign-in coming soon"
          >
            <span>Mobile</span>
            <span className="text-[10px] font-normal uppercase px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">
              Coming Soon
            </span>
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="mb-4 px-3 py-2 rounded-lg bg-red-50 border border-red-200 text-red-600 text-xs font-normal animate-in fade-in duration-150">
          {errorMessage}
        </div>
      )}

      {step === 'input' && activeMethod === 'password' && (
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          {isSignUp && (
            <div>
              <label htmlFor="auth-name" className="block text-xs font-normal text-gray-700 mb-1">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <User className="h-4 w-4" />
                </div>
                <input
                  id="auth-name"
                  type="text"
                  required
                  autoComplete="name"
                  disabled={isLoading}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-gray-300 text-xs sm:text-sm text-gray-900 bg-white placeholder-gray-400 focus:outline-none focus:border-[#1877F2] transition-colors"
                />
              </div>
            </div>
          )}

          {emailField}

          <div>
            <label htmlFor="auth-password" className="block text-xs font-normal text-gray-700 mb-1">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <input
                id="auth-password"
                type="password"
                required
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                disabled={isLoading}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (errorMessage) {
                    setErrorMessage('')
                  }
                }}
                placeholder={isSignUp ? 'At least 8 characters' : 'Your password'}
                className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-gray-300 text-xs sm:text-sm text-gray-900 bg-white placeholder-gray-400 focus:outline-none focus:border-[#1877F2] transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-lg bg-[#1877F2] hover:bg-blue-600 disabled:opacity-60 text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>{isLoading ? 'Please wait...' : isSignUp ? 'Create Account' : 'Sign In'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <p className="text-center text-xs text-gray-500">
            {isSignUp ? 'Already have an account?' : 'New to KrikoTrip?'}{' '}
            <button
              type="button"
              onClick={() => {
                setErrorMessage('')
                setIsSignUp((previous) => !previous)
              }}
              className="font-semibold text-[#1877F2] hover:underline cursor-pointer"
            >
              {isSignUp ? 'Sign in' : 'Create an account'}
            </button>
          </p>

          {authConfig.emailCodes && !isSignUp && (
            <button
              type="button"
              onClick={() => switchMethod('code')}
              className="w-full text-center text-xs font-semibold text-gray-500 hover:text-gray-800 cursor-pointer"
            >
              Email me a sign-in code instead
            </button>
          )}
        </form>
      )}

      {step === 'input' && activeMethod === 'code' && (
        <form onSubmit={handleSendOtp} className="space-y-4">
          {emailField}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-lg bg-[#1877F2] hover:bg-blue-600 disabled:opacity-60 text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>{isLoading ? 'Sending Code...' : 'Email Me a Code'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => switchMethod('password')}
            className="w-full text-center text-xs font-semibold text-gray-500 hover:text-gray-800 cursor-pointer"
          >
            Sign in with a password instead
          </button>
        </form>
      )}

      {step === 'input' && (
        <p className="pt-4 text-center text-[11px] text-gray-400 font-normal leading-relaxed">
          By continuing, you agree to KrikoTrip&apos;s{' '}
          <Link href="/terms-of-service" className="text-gray-600 underline hover:text-[#1877F2]">
            Terms
          </Link>{' '}
          and{' '}
          <Link href="/privacy-policy" className="text-gray-600 underline hover:text-[#1877F2]">
            Privacy Policy
          </Link>
          .
        </p>
      )}

      {step === 'otp' && (
        <form onSubmit={handleVerifyOtp} className="space-y-5">
          <div className="flex justify-center gap-2 sm:gap-2.5">
            {otp.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  otpInputRefs.current[idx] = el
                }}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                disabled={isLoading}
                onChange={(e) => handleOtpChange(idx, e.target.value)}
                onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                onPaste={handleOtpPaste}
                className="w-10 h-12 sm:w-12 sm:h-12 text-center text-lg font-bold border rounded-lg border-gray-300 focus:border-[#1877F2] outline-none transition-colors"
              />
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Didn&apos;t receive code?</span>
            <button
              type="button"
              disabled={!isResendActive || isLoading}
              onClick={handleResendOtp}
              className="font-semibold text-[#1877F2] hover:underline disabled:text-gray-400 disabled:no-underline cursor-pointer inline-flex items-center gap-1"
            >
              {isResendActive ? (
                <>
                  <RotateCcw className="w-3 h-3" />
                  <span>Resend Code</span>
                </>
              ) : (
                <>
                  <Clock className="w-3 h-3" />
                  <span>Resend in {timer}s</span>
                </>
              )}
            </button>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-lg bg-[#1877F2] hover:bg-blue-600 disabled:opacity-60 text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>{isLoading ? 'Verifying...' : 'Verify & Sign In'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setStep('input')}
            className="w-full text-center text-xs text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
          >
            Change email address
          </button>
        </form>
      )}

      {step === 'profile' && (
        <form onSubmit={handleCompleteProfileSubmit} className="space-y-4">
          <div className="flex items-center justify-between px-3 py-2 bg-emerald-50 rounded-lg border border-emerald-200">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="text-xs font-semibold text-emerald-900 truncate">
                {emailInput}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full shrink-0">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              Verified
            </span>
          </div>

          <div>
            <label className="block text-xs font-normal text-gray-700 mb-1">
              Full Name <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <User className="h-4 w-4" />
              </div>
              <input
                type="text"
                required
                disabled={isLoading}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-gray-300 text-xs sm:text-sm text-gray-900 bg-white placeholder-gray-400 focus:outline-none focus:border-[#1877F2] transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-normal text-gray-700 mb-1">
              Mobile Number <span className="text-red-500">*</span>
            </label>
            <div className="flex rounded-lg border border-gray-300 focus-within:border-[#1877F2] focus-within:ring-2 focus-within:ring-blue-500/20 bg-white">
              <CountryPhoneSelect
                value={phoneCountryCode}
                onChange={(code) => setPhoneCountryCode(code)}
              />
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                  <Phone className="h-4 w-4" />
                </div>
                <input
                  type="tel"
                  required
                  disabled={isLoading}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="9876543210"
                  className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm text-gray-900 bg-transparent outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-normal text-gray-700 mb-1">
              City / Location
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                <MapPin className="h-4 w-4" />
              </div>
              <input
                type="text"
                disabled={isLoading}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Kolkata, West Bengal"
                className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-gray-300 text-xs sm:text-sm text-gray-900 bg-white placeholder-gray-400 focus:outline-none focus:border-[#1877F2] transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-lg bg-[#1877F2] hover:bg-blue-600 disabled:opacity-60 text-white text-xs sm:text-sm font-medium transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>{isLoading ? 'Saving...' : 'Complete Profile & Continue'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>
      )}
    </div>
  )
}
