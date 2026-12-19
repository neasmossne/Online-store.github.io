import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
const email = process.argv[2]?.trim().toLowerCase()

if (!supabaseUrl) {
  throw new Error('Set SUPABASE_URL or VITE_SUPABASE_URL in .env.')
}

if (!serviceRoleKey || serviceRoleKey.startsWith('sb_publishable_')) {
  throw new Error('Set the Supabase service-role secret in SUPABASE_SERVICE_ROLE_KEY in .env.')
}

if (!email) {
  throw new Error('Usage: npm run set-admin-role -- admin@example.com')
}

const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

async function findUserByEmail(targetEmail) {
  const perPage = 100

  for (let page = 1; ; page += 1) {
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage })
    if (error) {
      throw new Error(`Unable to list Supabase Auth users: ${error.message}`)
    }

    const user = data.users.find((candidate) => candidate.email?.toLowerCase() === targetEmail)
    if (user) return user
    if (data.users.length < perPage) return null
  }
}

async function setAdminRole() {
  const user = await findUserByEmail(email)
  if (!user) {
    throw new Error('No Supabase Auth user was found for that email. Create the user first.')
  }

  const { error } = await supabaseAdmin.auth.admin.updateUserById(user.id, {
    app_metadata: {
      ...user.app_metadata,
      role: 'admin',
    },
  })

  if (error) {
    throw new Error(`Unable to assign the admin role: ${error.message}`)
  }

  console.log('Admin role assigned successfully. Sign out and sign in again to refresh the session.')
}

setAdminRole().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
