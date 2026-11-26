import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment (.env).');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const INITIAL_ACCOUNTS = [
  {
    name: 'Herachan',
    email: 'genieherawati25@gmail.com',
    password: process.env.SEED_OWNER_PASSWORD || 'genieheracantik05',
    role: 'owner',
    phone: '089618287450',
    unit_id: null,
  },
  {
    name: 'Siti Rahmawati',
    email: 'siti@example.com',
    password: process.env.SEED_TENANT_SITI_PASSWORD || 'siti123',
    role: 'tenant',
    phone: '081298765432',
    unit_id: 1,
  },
  {
    name: 'Budi Santoso',
    email: 'budi@example.com',
    password: process.env.SEED_TENANT_BUDI_PASSWORD || 'budi123',
    role: 'tenant',
    phone: '081387654321',
    unit_id: 2,
  },
];

async function upsertAccount(account) {
  const { data: listData, error: listErr } = await supabase.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });
  if (listErr) throw listErr;

  let authUser = listData.users.find(
    (u) => u.email?.toLowerCase() === account.email.toLowerCase()
  );

  if (!authUser) {
    const { data: created, error: createErr } = await supabase.auth.admin.createUser({
      email: account.email,
      password: account.password,
      email_confirm: true,
      user_metadata: {
        name: account.name,
        phone: account.phone,
        role: account.role,
      },
    });
    if (createErr || !created.user) throw createErr || new Error('Failed to create user');
    authUser = created.user;
    console.log(`Created auth user: ${account.email} (${account.role})`);
  } else {
    console.log(`Auth user already exists: ${account.email}`);
  }

  const { error: profileErr } = await supabase.from('profiles').upsert(
    {
      id: authUser.id,
      name: account.name,
      email: account.email,
      role: account.role,
      phone: account.phone,
      unit_id: account.unit_id,
    },
    { onConflict: 'id' }
  );
  if (profileErr) throw profileErr;

  if (account.unit_id) {
    await supabase
      .from('payments')
      .update({ user_id: authUser.id })
      .eq('unit_id', account.unit_id)
      .is('user_id', null);

    await supabase
      .from('reports')
      .update({ user_id: authUser.id })
      .eq('unit_id', account.unit_id)
      .is('user_id', null);
  }
}

async function main() {
  for (const account of INITIAL_ACCOUNTS) {
    await upsertAccount(account);
  }
  console.log('Initial Supabase Auth users and profiles synced successfully.');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

