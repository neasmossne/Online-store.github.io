import { defineStore } from 'pinia'
import { currentUser, login, logout, register } from '../services/authService'
import { supabase } from '../services/supabase'

export const useAuthStore = defineStore('auth', {
  state: () => {
    const user = currentUser()
    return {
      user: user?.role === 'admin' ? null : user,
      isSupabaseAdmin: false,
    }
  },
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
      const { error } = await supabase.auth.signOut()
      if (error) {
        throw new Error(`Unable to clear the existing session: ${error.message}`)
      }
      this.isSupabaseAdmin = false
      this.user = login(email, password, 'customer')
    },
    async signUp(name, email, password) {
      const { error } = await supabase.auth.signOut()
      if (error) {
        throw new Error(`Unable to clear the existing session: ${error.message}`)
      }
      this.isSupabaseAdmin = false
      this.user = register(name, email, password)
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
