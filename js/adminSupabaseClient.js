window.supabaseAdmin = window.supabase.createClient(
  'https://chmcceutjbxjftdinllk.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNobWNjZXV0amJ4amZ0ZGlubGxrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTIxOTI5MTIsImV4cCI6MjA2Nzc2ODkxMn0.GS_qE-KgtV9XOvNBxmiix7Qks6TMitcbNpAGw4o-FSA',
  {
    auth: {
      persistSession: true,
      storage: localStorage
    }
  }
);