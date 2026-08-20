/*
  Migration: Safe profile creation via trigger
  
  Replaces the frontend INSERT on signUp with a server-side trigger.
  The trigger fires after a new row is inserted into auth.users and
  creates the corresponding profile row automatically.
  
  This eliminates the race condition where a second signup attempt
  (before email verification) could produce a duplicate-key error.
  
  The frontend AuthContext.tsx still performs an INSERT as a fallback,
  but "ON CONFLICT DO NOTHING" makes it safe.
*/

-- Function: called by trigger after auth.users INSERT
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'first_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'last_name', '')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger: fires after new user is created
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
