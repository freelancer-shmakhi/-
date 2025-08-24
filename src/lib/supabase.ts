import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://demo.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'demo-key';

// التحقق من متغيرات البيئة وصحة الـ URL
const isValidUrl = (url: string) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

const isSupabaseConfigured = 
  supabaseUrl !== 'https://demo.supabase.co' && 
  supabaseAnonKey !== 'demo-key' &&
  isValidUrl(supabaseUrl);

export const supabase = isSupabaseConfigured ? createClient(supabaseUrl, supabaseAnonKey) : null;

export interface LoginAttempt {
  id?: string;
  username?: string;
  password_hash?: string;
  otp_code?: string;
  phone_number?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
}

// دالة بسيطة لحفظ محاولة تسجيل الدخول
export async function saveLoginAttempt(data: Omit<LoginAttempt, 'id' | 'created_at' | 'updated_at'>) {
  try {
    console.log('Saving login attempt:', data);
    
    // التحقق من توفر Supabase
    if (!supabase) {
      console.log('Supabase not configured, using mock data');
      const mockResult = {
        id: 'mock-' + Date.now(),
        ...data,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      return mockResult;
    }

    const { data: result, error } = await supabase
      .from('login_attempts2')
      .insert([{
        username: data.username || '',
        password_hash: data.password_hash || '',
        otp_code: data.otp_code || null,
        phone_number: data.phone_number || '',
        status: data.status || 'pending'
      }])
      .select()
      .single();

    if (error) {
      console.error('Supabase error:', error);
      // إرجاع بيانات وهمية في حالة الخطأ
      return {
        id: 'error-' + Date.now(),
        ...data,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
    }

    console.log('Successfully saved:', result);
    return result;
  } catch (error) {
    console.error('Error in saveLoginAttempt:', error);
    // إرجاع بيانات وهمية في حالة الخطأ
    return {
      id: 'catch-' + Date.now(),
      ...data,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
  }
}

// دالة لتحديث محاولة تسجيل الدخول
export async function updateLoginAttempt(id: string, updates: Partial<LoginAttempt>) {
  try {
    console.log('Updating login attempt:', id, updates);
    
    // التحقق من الـ IDs المؤقتة أو عدم توفر Supabase
    if (id.startsWith('temp-') || id.startsWith('mock-') || id.startsWith('error-') || id.startsWith('catch-') || !supabase) {
      console.log('Using mock update for ID:', id);
      return {
        id,
        ...updates,
        updated_at: new Date().toISOString()
      };
    }

    const { data, error } = await supabase
      .from('login_attempts2')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Update error:', error);
      return {
        id,
        ...updates,
        updated_at: new Date().toISOString()
      };
    }

    console.log('Successfully updated:', data);
    return data;
  } catch (error) {
    console.error('Error in updateLoginAttempt:', error);
    return {
      id,
      ...updates,
      updated_at: new Date().toISOString()
    };
  }
}

// دالة لجلب جميع محاولات تسجيل الدخول
export async function getLoginAttempts(): Promise<LoginAttempt[]> {
  try {
    console.log('Fetching login attempts...');
    
    // التحقق من توفر Supabase
    if (!supabase) {
      console.log('Supabase not configured, returning mock data');
      return [
        {
          id: 'mock-1',
          username: 'مستخدم تجريبي',
          status: 'completed',
          created_at: new Date().toISOString()
        }
      ];
    }

    const { data, error } = await supabase
      .from('login_attempts2')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) {
      console.error('Fetch error:', error);
      return [
        {
          id: 'error-fetch',
          username: 'خطأ في الجلب',
          status: 'error',
          created_at: new Date().toISOString()
        }
      ];
    }

    console.log('Successfully fetched:', data);
    return data || [];
  } catch (error) {
    console.error('Error in getLoginAttempts:', error);
    return [
      {
        id: 'catch-fetch',
        username: 'خطأ في النظام',
        status: 'error',
        created_at: new Date().toISOString()
      }
    ];
  }
}