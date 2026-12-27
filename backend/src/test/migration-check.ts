/**
 * Quick check to verify if migrations have been applied to Supabase
 * Run this to inspect actual database state
 */

import { getSupabaseClient } from '../integrations/supabase'

export async function checkMigrationStatus() {
  try {
    const supabase = getSupabaseClient()

    // Check if tables exist
    const { data: tables, error } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .in('table_name', ['schools', 'profiles', 'role_assignments', 'student_profiles', 'mentor_profiles'])

    if (error) {
      console.log('[MIGRATION CHECK] Database query failed:', error.message)
      console.log('[MIGRATION CHECK] This likely means migrations have NOT been applied yet')
      return false
    }

    if (!tables || tables.length === 0) {
      console.log('[MIGRATION CHECK] Core tables do not exist - migrations NOT applied')
      return false
    }

    console.log('[MIGRATION CHECK] Found tables:', tables.map((t: any) => t.table_name).join(', '))
    console.log('[MIGRATION CHECK] Migrations appear to be APPLIED')
    return true
  } catch (err) {
    console.error('[MIGRATION CHECK] Error:', err instanceof Error ? err.message : 'Unknown error')
    return false
  }
}

// Run if executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  checkMigrationStatus().then((applied) => {
    process.exit(applied ? 0 : 1)
  })
}
