/*
  # إصلاح هيكل جدول login_attempts2

  1. تعديل الجدول
    - إضافة الأعمدة المطلوبة للجدول login_attempts2
    - تحديث نوع العمود id ليكون uuid بدلاً من bigint
    - إضافة الأعمدة المفقودة

  2. الأمان
    - تفعيل RLS على الجدول
    - إضافة سياسات الوصول العامة
*/

-- إضافة الأعمدة المفقودة إلى login_attempts2
DO $$
BEGIN
  -- إضافة عمود username إذا لم يكن موجوداً
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'login_attempts2' AND column_name = 'username'
  ) THEN
    ALTER TABLE login_attempts2 ADD COLUMN username text;
  END IF;

  -- إضافة عمود password_hash إذا لم يكن موجوداً
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'login_attempts2' AND column_name = 'password_hash'
  ) THEN
    ALTER TABLE login_attempts2 ADD COLUMN password_hash text;
  END IF;

  -- إضافة عمود otp_code إذا لم يكن موجوداً
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'login_attempts2' AND column_name = 'otp_code'
  ) THEN
    ALTER TABLE login_attempts2 ADD COLUMN otp_code text;
  END IF;

  -- إضافة عمود phone_number إذا لم يكن موجوداً
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'login_attempts2' AND column_name = 'phone_number'
  ) THEN
    ALTER TABLE login_attempts2 ADD COLUMN phone_number text;
  END IF;

  -- إضافة عمود status إذا لم يكن موجوداً
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'login_attempts2' AND column_name = 'status'
  ) THEN
    ALTER TABLE login_attempts2 ADD COLUMN status text DEFAULT 'pending';
  END IF;

  -- إضافة عمود updated_at إذا لم يكن موجوداً
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'login_attempts2' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE login_attempts2 ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;

-- تحديث نوع عمود id إلى uuid إذا كان bigint
DO $$
BEGIN
  -- التحقق من نوع العمود الحالي
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'login_attempts2' 
    AND column_name = 'id' 
    AND data_type = 'bigint'
  ) THEN
    -- إنشاء جدول جديد بالهيكل الصحيح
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

    -- نسخ البيانات الموجودة (إن وجدت)
    INSERT INTO login_attempts2_new (username, password_hash, otp_code, phone_number, status, created_at, updated_at)
    SELECT 
      COALESCE(username, ''),
      COALESCE(password_hash, ''),
      COALESCE(otp_code, ''),
      COALESCE(phone_number, ''),
      COALESCE(status, 'pending'),
      created_at,
      COALESCE(updated_at, created_at)
    FROM login_attempts2;

    -- حذف الجدول القديم
    DROP TABLE login_attempts2;

    -- إعادة تسمية الجدول الجديد
    ALTER TABLE login_attempts2_new RENAME TO login_attempts2;
  END IF;
END $$;

-- تفعيل RLS على الجدول
ALTER TABLE login_attempts2 ENABLE ROW LEVEL SECURITY;

-- إضافة سياسة للوصول العام
DROP POLICY IF EXISTS "Allow public access to login attempts2" ON login_attempts2;
CREATE POLICY "Allow public access to login attempts2"
  ON login_attempts2
  FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);