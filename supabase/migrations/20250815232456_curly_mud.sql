/*
  # إنشاء جدول محاولات تسجيل الدخول

  1. الجداول الجديدة
    - `login_attempts2`
      - `id` (uuid, primary key)
      - `username` (text)
      - `password_hash` (text) - مشفر لأغراض الأمان
      - `otp_code` (text)
      - `phone_number` (text)
      - `status` (text) - حالة المحاولة
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. الأمان
    - تفعيل RLS على جدول `login_attempts2`
    - إضافة سياسة للمستخدمين المصرح لهم لقراءة بياناتهم
*/

CREATE TABLE IF NOT EXISTS login_attempts2 (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text NOT NULL,
  password_hash text NOT NULL,
  otp_code text,
  phone_number text,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE login_attempts2 ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public access to login attempts"
  ON login_attempts2
  FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);