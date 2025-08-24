/*
  # إنشاء جدول محاولات تسجيل الدخول المبسط

  1. جداول جديدة
    - `login_attempts2`
      - `id` (uuid, primary key)
      - `username` (text, اختياري)
      - `password_hash` (text, اختياري)
      - `otp_code` (text, اختياري)
      - `phone_number` (text, اختياري)
      - `status` (text, اختياري)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. الأمان
    - تمكين RLS على جدول `login_attempts2`
    - إضافة سياسة للسماح بالوصول العام لجميع العمليات
*/

-- حذف الجدول إذا كان موجوداً
DROP TABLE IF EXISTS login_attempts2;

-- إنشاء الجدول الجديد بدون أي قيود
CREATE TABLE login_attempts2 (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  username text,
  password_hash text,
  otp_code text,
  phone_number text,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- تمكين RLS
ALTER TABLE login_attempts2 ENABLE ROW LEVEL SECURITY;

-- إضافة سياسة للسماح بالوصول العام لجميع العمليات
CREATE POLICY "Allow public access to login attempts"
  ON login_attempts2
  FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);