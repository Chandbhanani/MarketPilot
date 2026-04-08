'use client';

import { supabase } from './supabase';

export interface User {
  id: string;
  email: string;
  role: 'wholesaler' | 'retailer';
  company_name: string;
  gstin?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  wholesaler_id?: string;  // Only set for retailers — their linked wholesaler's ID
  wholesaler_name?: string; // Cached for display
}

const SESSION_KEY = 'mp_session';

export function getSession(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setSession(user: User): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function clearSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SESSION_KEY);
}

export async function loginUser(email: string, password: string): Promise<{ user: User | null; error: string | null }> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email.toLowerCase().trim())
    .eq('password_hash', password)
    .single();

  if (error || !data) {
    return { user: null, error: 'Invalid email or password.' };
  }

  const user: User = {
    id: data.id,
    email: data.email,
    role: data.role,
    company_name: data.company_name,
    gstin: data.gstin,
    phone: data.phone,
    address: data.address,
    city: data.city,
    state: data.state,
    pincode: data.pincode,
    wholesaler_id: data.wholesaler_id,
  };

  // If retailer, fetch their wholesaler's name
  if (data.role === 'retailer' && data.wholesaler_id) {
    const { data: ws } = await supabase.from('users').select('company_name').eq('id', data.wholesaler_id).single();
    if (ws) user.wholesaler_name = ws.company_name;
  }

  setSession(user);
  return { user, error: null };
}

export async function signupUser(params: {
  email: string;
  password: string;
  role: 'wholesaler' | 'retailer';
  company_name: string;
  gstin?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  wholesaler_id?: string; // Required for retailers
}): Promise<{ user: User | null; error: string | null }> {
  // Check if email exists
  const { data: existing } = await supabase
    .from('users')
    .select('id')
    .eq('email', params.email.toLowerCase().trim())
    .maybeSingle();

  if (existing) {
    return { user: null, error: 'An account with this email already exists.' };
  }

  const id = `USR-${params.role.toUpperCase().slice(0, 2)}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  const { data, error } = await supabase
    .from('users')
    .insert({
      id,
      email: params.email.toLowerCase().trim(),
      password_hash: params.password,
      role: params.role,
      company_name: params.company_name,
      gstin: params.gstin || null,
      phone: params.phone || null,
      address: params.address || null,
      city: params.city || null,
      state: params.state || null,
      pincode: params.pincode || null,
      wholesaler_id: params.wholesaler_id || null,
    })
    .select()
    .single();

  if (error || !data) {
    return { user: null, error: 'Registration failed. Please try again.' };
  }

  const user: User = {
    id: data.id,
    email: data.email,
    role: data.role,
    company_name: data.company_name,
    gstin: data.gstin,
    phone: data.phone,
    address: data.address,
    city: data.city,
    state: data.state,
    pincode: data.pincode,
    wholesaler_id: data.wholesaler_id,
  };

  if (data.role === 'retailer' && data.wholesaler_id) {
    const { data: ws } = await supabase.from('users').select('company_name').eq('id', data.wholesaler_id).single();
    if (ws) user.wholesaler_name = ws.company_name;
  }

  setSession(user);
  return { user, error: null };
}
