import http from 'http';
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';

// Simple manual .env.local parser without external dependency
const envFile = fs.readFileSync('.env.local', 'utf-8');
const envConfig = {};
envFile.split('\n').forEach(line => {
  const trimmed = line.trim();
  if (trimmed && !trimmed.startsWith('#')) {
    const idx = trimmed.indexOf('=');
    if (idx > -1) {
      const key = trimmed.substring(0, idx).trim();
      const val = trimmed.substring(idx + 1).trim().replace(/^["']|["']$/g, '');
      envConfig[key] = val;
    }
  }
});

for (const k in envConfig) {
  process.env[k] = envConfig[k];
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

console.log('=== Phase 2 Verification Test Suite ===');
console.log('Supabase URL:', supabaseUrl ? supabaseUrl : 'NOT CONFIGURED');
console.log('Supabase Anon Key present:', !!supabaseAnonKey);

// 1. Test HTTP routes on localhost:3000
const routes = ['/', '/login', '/register', '/patient', '/hospital', '/insurance'];

function checkRoute(route) {
  return new Promise((resolve) => {
    http.get(`http://localhost:3000${route}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        const hasContent = data.length > 500;
        console.log(`[HTTP GET] ${route.padEnd(12)} -> Status: ${res.statusCode} | Length: ${data.length} bytes | OK: ${res.statusCode === 200 && hasContent}`);
        resolve({ route, status: res.statusCode, ok: res.statusCode === 200 });
      });
    }).on('error', (err) => {
      console.error(`[HTTP GET] ${route} -> ERROR: ${err.message}`);
      resolve({ route, status: 500, ok: false });
    });
  });
}

// 2. Test Supabase Auth
async function testSupabaseAuth() {
  if (!supabaseUrl || !supabaseAnonKey) {
    console.log('[Supabase Auth] Skipped: credentials missing');
    return;
  }
  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  const testEmail = `verify_${Date.now()}@claimsense.test`;
  const testPassword = 'Password123!Secure';

  console.log(`Testing Supabase Auth SignUp with email: ${testEmail}...`);
  try {
    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword,
      options: {
        data: {
          full_name: 'Dr. Test Verifier',
          role: 'hospital',
          organization_id: 'org-apollo-01'
        }
      }
    });

    if (signUpError) {
      console.log(`[Supabase Auth SignUp] Notice/Error: ${signUpError.message}`);
    } else {
      console.log(`[Supabase Auth SignUp] SUCCESS! User ID: ${signUpData.user?.id}, Confirmation: ${signUpData.user?.confirmed_at ? 'Auto-confirmed' : 'Confirmation email queued/pending'}`);
    }

    console.log(`Testing Supabase Auth SignIn...`);
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email: testEmail,
      password: testPassword
    });

    if (signInError) {
      console.log(`[Supabase Auth SignIn] Status: ${signInError.message}`);
    } else {
      console.log(`[Supabase Auth SignIn] SUCCESS! Access Token obtained for: ${signInData.user?.email}`);
      const { error: signOutError } = await supabase.auth.signOut();
      console.log(`[Supabase Auth SignOut] Status: ${signOutError ? signOutError.message : 'SUCCESS'}`);
    }
  } catch (err) {
    console.error(`[Supabase Auth] Unexpected error:`, err);
  }
}

async function run() {
  console.log('\n1. Verifying Application Server Routes:');
  for (const route of routes) {
    await checkRoute(route);
  }

  console.log('\n2. Verifying Supabase Auth & Session Handling:');
  await testSupabaseAuth();
  
  console.log('\n=== Phase 2 Verification Complete ===');
}

run();
