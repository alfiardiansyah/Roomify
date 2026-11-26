import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClient } from '@supabase/supabase-js';

function getCurrentPeriod(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return res.status(500).json({
      error: 'Server configuration missing: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.',
    });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing Authorization Bearer token.' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // Verify caller is authenticated and is an owner
  const {
    data: { user: caller },
    error: authError,
  } = await supabaseAdmin.auth.getUser(token);

  if (authError || !caller) {
    return res.status(401).json({ error: 'Invalid or expired session token.' });
  }

  const { data: callerProfile, error: callerProfileError } = await supabaseAdmin
    .from('profiles')
    .select('role')
    .eq('id', caller.id)
    .single();

  if (callerProfileError || callerProfile?.role !== 'owner') {
    return res.status(403).json({ error: 'Forbidden: only the owner can create tenant accounts.' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  const name = String(body?.name ?? '').trim();
  const email = String(body?.email ?? '').trim().toLowerCase();
  const password = String(body?.password ?? '');
  const phone = String(body?.phone ?? '').trim();
  const unitId = Number(body?.unit_id);

  if (!name || !email || !password || !phone || !Number.isInteger(unitId) || unitId <= 0) {
    return res.status(400).json({
      error: 'All fields (name, email, password, phone, unit_id) are required.',
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      error: 'Password must be at least 6 characters (Supabase Auth requirement).',
    });
  }

  // Ensure target unit exists
  const { data: unitData, error: unitFetchError } = await supabaseAdmin
    .from('units')
    .select('*')
    .eq('id', unitId)
    .single();

  if (unitFetchError || !unitData) {
    return res.status(404).json({ error: 'Selected unit not found.' });
  }

  // Create Auth user
  const { data: createdAuth, error: createUserError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { name, phone, role: 'tenant' },
  });

  if (createUserError || !createdAuth.user) {
    return res.status(400).json({
      error: createUserError?.message || 'Failed to create auth account.',
    });
  }

  const newUserId = createdAuth.user.id;

  // Insert profile row; rollback auth user on failure
  const { data: profile, error: profileInsertError } = await supabaseAdmin
    .from('profiles')
    .insert({
      id: newUserId,
      name,
      email,
      role: 'tenant',
      phone,
      unit_id: unitId,
    })
    .select()
    .single();

  if (profileInsertError || !profile) {
    await supabaseAdmin.auth.admin.deleteUser(newUserId);
    return res.status(400).json({
      error: profileInsertError?.message || 'Failed to save tenant profile.',
    });
  }

  // Update unit occupancy & tenant contact info
  const { data: updatedUnit, error: unitUpdateError } = await supabaseAdmin
    .from('units')
    .update({
      status: 'terisi',
      tenant_name: name,
      tenant_phone: phone,
    })
    .eq('id', unitId)
    .select()
    .single();

  if (unitUpdateError) {
    return res.status(500).json({
      error: `Account created, but failed to update unit: ${unitUpdateError.message}`,
    });
  }

  // Ensure active-period bill exists for this unit and is linked to the new tenant
  const period = getCurrentPeriod();
  const { data: existingPayment } = await supabaseAdmin
    .from('payments')
    .select('id')
    .eq('unit_id', unitId)
    .eq('period', period)
    .maybeSingle();

  let activePayment = null;
  if (existingPayment) {
    const { data: updatedPay } = await supabaseAdmin
      .from('payments')
      .update({ user_id: newUserId })
      .eq('id', existingPayment.id)
      .select()
      .single();
    activePayment = updatedPay;
  } else {
    const { data: insertedPay } = await supabaseAdmin
      .from('payments')
      .insert({
        unit_id: unitId,
        user_id: newUserId,
        period,
        amount: unitData.price,
        status: 'belum_bayar',
      })
      .select()
      .single();
    activePayment = insertedPay;
  }

  return res.status(201).json({
    profile,
    unit: updatedUnit,
    payment: activePayment,
  });
}

