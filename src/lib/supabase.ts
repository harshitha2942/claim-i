import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.trim().length > 0 &&
  supabaseAnonKey.trim().length > 0 &&
  supabaseUrl.startsWith('https://')
);

/**
 * Supabase client instance with session persistence.
 */
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  })
  : null;

/**
 * Storage Helper: Generate temporary signed URLs for private documents
 */
export async function getDocumentSignedUrl(
  storagePath: string,
  expiresInSeconds = 3600
): Promise<string | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.storage
      .from('claim-documents')
      .createSignedUrl(storagePath, expiresInSeconds);
    if (error) {
      console.warn('Error generating signed URL:', error.message);
      return null;
    }
    return data?.signedUrl || null;
  } catch (err) {
    console.warn('Storage signed URL exception:', err);
    return null;
  }
}

/**
 * Storage Helper: Upload medical document to private bucket
 */
export async function uploadClaimFile(
  file: File,
  claimId: string
): Promise<{ path: string; error: string | null }> {
  if (!supabase) return { path: '', error: 'Supabase is not configured' };
  try {
    const filePath = `${claimId}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const { error: uploadError } = await supabase.storage
      .from('claim-documents')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      return { path: '', error: uploadError.message };
    }
    return { path: filePath, error: null };
  } catch (err: any) {
    return { path: '', error: err.message || 'Upload failed' };
  }
}
