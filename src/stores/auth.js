import { defineStore } from 'pinia'
import { logout } from '../services/authService'
import { supabase } from '../services/supabase'

function customerUser(user) {
  const email = user.email || ''
  return {
    name: user.user_metadata?.name || email.split('@')[0] || email,
    email,
    role: 'customer',
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({ user: null, isSupabaseAdmin: false }),
  getters: {
    isAdmin: (state) => state.isSupabaseAdmin && state.user?.role === 'admin',
    isLoggedIn: (state) => Boolean(state.user),
  },
  actions: {
    async ensureAdminSession() {
      const { data, error } = await supabase.auth.getSession()
      if (error) {
        throw new Error(`Unable to verify the admin session: ${error.message}`)
      }

      const user = data.session?.user
      this.isSupabaseAdmin = user?.app_metadata?.role === 'admin'

      if (this.isSupabaseAdmin) {
        this.user = {
          name: user.user_metadata?.name || user.email,
          email: user.email,
          role: 'admin',
        }
      } else if (this.user?.role === 'admin') {
        this.user = null
      }

      return this.isSupabaseAdmin
    },
    async signInAdmin(email, password) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        throw new Error(`Unable to sign in: ${error.message}`)
      }

      if (data.user.app_metadata?.role !== 'admin') {
        const { error: signOutError } = await supabase.auth.signOut()
        this.isSupabaseAdmin = false
        this.user = null
        if (signOutError) {
          throw new Error(`This account is not an admin, and sign-out failed: ${signOutError.message}`)
        }
        throw new Error('This Supabase account is not authorized as an admin.')
      }

      this.isSupabaseAdmin = true
      this.user = {
        name: data.user.user_metadata?.name || data.user.email,
        email: data.user.email,
        role: 'admin',
      }
    },
    async signIn(email, password) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (error) {
        throw new Error(`Unable to sign in: ${error.message}`)
      }

      if (data.user.app_metadata?.role === 'admin') {
        const { error: signOutError } = await supabase.auth.signOut()
        this.isSupabaseAdmin = false
        this.user = null
        if (signOutError) {
          throw new Error(`This admin account cannot use customer sign-in, and sign-out failed: ${signOutError.message}`)
        }
        throw new Error('Admin accounts must sign in through the admin login page.')
      }

      logout()
      this.isSupabaseAdmin = false
      this.user = customerUser(data.user)
    },
    async signUp(email, password) {
      if (password.length < 8) {
        throw new Error('Password must be at least 8 characters.')
      }

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      })
      if (error) {
        throw new Error(`Unable to create account: ${error.message}`)
      }

      logout()
      this.isSupabaseAdmin = false
      this.user = data.session ? customerUser(data.user) : null
      return !data.session
    },
    async verifySignUp(email, token) {
      if (!/^\d{6}$/.test(token)) {
        throw new Error('Verification code must contain exactly 6 digits.')
      }

      const { data, error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token,
        type: 'signup',
      })
      if (error) {
        throw new Error(`Unable to verify email: ${error.message}`)
      }
      if (!data.user) {
        throw new Error('Supabase did not return a user after email verification.')
      }

      logout()
      this.isSupabaseAdmin = false
      this.user = customerUser(data.user)
    },
    async resendSignUpCode(email) {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
      })
      if (error) {
        throw new Error(`Unable to resend verification code: ${error.message}`)
      }
    },
    async signOut() {
      const { error } = await supabase.auth.signOut()
      if (error) {
        throw new Error(`Unable to sign out: ${error.message}`)
      }
      logout()
      this.user = null
      this.isSupabaseAdmin = false
    },
  },
})
