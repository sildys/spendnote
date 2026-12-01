-- 077: lock down SECURITY DEFINER functions that trust their arguments.
--
-- Supabase grants EXECUTE on new public functions to anon and authenticated directly, so the
-- earlier "REVOKE ... FROM PUBLIC" (028, 062) left them callable without signing in.

-- Server-side only: delete-account (service role) and DB triggers.
REVOKE EXECUTE ON FUNCTION public.spendnote_reassign_org_data(uuid) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.spendnote_write_audit_log(uuid, uuid, text, text, uuid, jsonb) FROM anon, authenticated;
-- Server-side only: send-invite-email and send-receipt-email (service role).
REVOKE EXECUTE ON FUNCTION public.spendnote_consume_rate_limit(text, integer, integer) FROM anon, authenticated;

-- Called from the app as a fallback. Admins create cash boxes for the org owner, so the owner's id
-- is allowed when the caller is owner or admin of an org that owner owns.
CREATE OR REPLACE FUNCTION public.create_cash_box(
    p_name text,
    p_user_id uuid,
    p_currency text DEFAULT 'USD'::text,
    p_color text DEFAULT '#059669'::text,
    p_icon text DEFAULT 'building'::text,
    p_current_balance numeric DEFAULT 0
)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
    new_id UUID;
    v_uid UUID := auth.uid();
BEGIN
    IF v_uid IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    IF p_user_id IS DISTINCT FROM v_uid AND NOT EXISTS (
        SELECT 1
        FROM public.orgs o
        JOIN public.org_memberships m ON m.org_id = o.id AND m.user_id = v_uid
        WHERE o.owner_user_id = p_user_id
          AND lower(coalesce(m.role, '')) IN ('owner', 'admin')
    ) THEN
        RAISE EXCEPTION 'Not authorized';
    END IF;

    INSERT INTO public.cash_boxes (
        user_id,
        name,
        currency,
        color,
        icon,
        current_balance
    ) VALUES (
        p_user_id,
        p_name,
        p_currency,
        p_color,
        p_icon,
        p_current_balance
    )
    RETURNING id INTO new_id;

    RETURN new_id;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.create_cash_box(text, uuid, text, text, text, numeric) FROM anon;

-- Check (should return 4 rows, all false):
-- select p.proname, has_function_privilege('anon', p.oid, 'EXECUTE') as anon_exec
-- from pg_proc p join pg_namespace n on n.oid = p.pronamespace
-- where n.nspname = 'public'
--   and p.proname in ('spendnote_reassign_org_data','spendnote_write_audit_log','spendnote_consume_rate_limit','create_cash_box');
