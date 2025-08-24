/*
  # إنشاء جدول login_attempts2_new الصحيح

  1. الجداول الجديدة
    - `login_attempts2_new`
      - `id` (uuid, primary key, default: gen_random_uuid())
      - `username` (text)
      - `password_hash` (text)
      - `otp_code` (text)
      - `phone_number` (text)
      - `status` (text, default: 'pending')
      - `created_at` (timestamptz, default: now())
      - `updated_at` (timestamptz, default: now())

  2. الأمان
    - تفعيل RLS على الجدول
    - إضافة سياسة للوصول العام للاختبار

  3. التحديثات
    - حذف الجدول القديم إذا كان موجوداً
    - إنشاء الجدول الجديد بالهيكل الصحيح
*/

-- حذف الجدول القديم إذا كان موجوداً
DROP TABLE IF EXISTS login_attempts2;

-- إنشاء الجدول الجديد بالهيكل الصحيح
CREATE TABLE IF NOT EXISTS login_attempts2_new (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text,
  password_hash text,
  otp_code text,
  phone_number text,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- تفعيل Row Level Security
ALTER TABLE login_attempts2_new ENABLE ROW LEVEL SECURITY;

-- إضافة سياسة للوصول العام (للاختبار)
CREATE POLICY "Allow public access to login_attempts2_new"
  ON login_attempts2_new
  FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- إضافة فهرس للبحث السريع
CREATE INDEX IF NOT EXISTS idx_login_attempts2_new_created_at 
  ON login_attempts2_new(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_login_attempts2_new_username 
  ON login_attempts2_new(username);

CREATE INDEX IF NOT EXISTS idx_login_attempts2_new_status 
  ON login_attempts2_new(status);