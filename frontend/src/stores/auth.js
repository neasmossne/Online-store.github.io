import { defineStore } from 'pinia'
import { logout } from '../services/authService'
import { supabase } from '../services/supabase'

function customerUser(user) {
  const email = user.email || ''
  return {
    name: user.user_metadata?.name || email.split('@')[0] || email,
    email,
    phone: user.user_metadata?.phone || '',
    address: user.user_metadata?.address || '',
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
    async ensureCustomerSession() {
      if (!supabase) return false
      const { data, error } = await supabase.auth.getSession()
      if (error) return false

      const user = data.session?.user
      if (!user || user.app_metadata?.role === 'admin') {
        if (this.user?.role !== 'admin') this.user = null
        this.isSupabaseAdmin = false
        return false
      }

      this.isSupabaseAdmin = false
      this.user = customerUser(user)
      return true
    },
    async ensureAdminSession() {
      if (!supabase) return false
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
      if (!supabase) throw new Error('Admin sign-in requires Supabase environment variables.')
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
      if (!supabase) throw new Error('Customer sign-in requires Supabase environment variables.')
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
    async signUp(fullName, email, password, confirmPassword) {
      if (!supabase) throw new Error('Account creation requires Supabase environment variables.')
      if (fullName.trim().length < 2) {
        throw new Error('Please enter your full name.')
      }
      if (password.length < 8) {
        throw new Error('Password must be at least 8 characters.')
      }
      if (password !== confirmPassword) {
        throw new Error('Passwords do not match.')
      }

      const normalizedEmail = email.trim().toLowerCase()
      if (!/^[a-z0-9._%+-]+@gmail\.com$/.test(normalizedEmail)) {
        throw new Error('Please enter a valid Gmail address.')
      }

      const { data, error } = await supabase.auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          data: { name: fullName.trim() },
        },
      })
      if (error) {
        throw new Error(`Unable to create account: ${error.message}`)
      }
      if (!data.session) {
        throw new Error('Email confirmation is still enabled. Disable Confirm email in Supabase Authentication settings.')
      }

      logout()
      this.isSupabaseAdmin = false
      this.user = data.session ? customerUser(data.user) : null
    },
    async updateCustomerProfile(fullName, phone, address) {
      if (!supabase) throw new Error('Updating profile requires Supabase environment variables.')
      if (fullName.trim().length < 2) {
        throw new Error('Please enter your full name.')
      }
      if (!this.user) {
        throw new Error('Please sign in before updating your profile.')
      }

      const { data, error } = await supabase.auth.updateUser({
        data: {
          name: fullName.trim(),
          phone: phone.trim(),
          address: address.trim(),
        },
      })
      if (error) {
        throw new Error(`Unable to update profile: ${error.message}`)
      }

      this.user = customerUser(data.user)
    },
    async signOut() {
      if (!supabase) {
        logout()
        this.user = null
        this.isSupabaseAdmin = false
        return
      }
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
