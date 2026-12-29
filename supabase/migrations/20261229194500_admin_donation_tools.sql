alter table public.donations
  add column if not exists is_test boolean not null default false,
  add column if not exists voided_by uuid,
  add column if not exists voided_at timestamptz,
  add column if not exists void_reason text,
  add column if not exists paid_at timestamptz,
  add column if not exists fee numeric,
  add column if not exists net_amount numeric;

create or replace function public.finalise_successful_donation(
  p_reference text,
  p_paid_at timestamptz,
  p_fee numeric,
  p_net_amount numeric
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_donation public.donations%rowtype;
  v_campaign public.campaigns%rowtype;
  v_campaign_completed boolean := false;
begin
  select *
    into v_donation
    from public.donations
   where reference = p_reference
   for update;

  if not found then
    raise exception 'No donation record matches this Paystack reference.';
  end if;

  if v_donation.status = 'success' then
    if v_donation.campaign_id is not null then
      select *
        into v_campaign
        from public.campaigns
       where id = v_donation.campaign_id;
      v_campaign_completed := coalesce(
        v_donation.currency = 'NGN'
        and v_campaign.raised_amount >= v_campaign.goal_amount,
        false
      );
    end if;

    return jsonb_build_object(
      'alreadyProcessed', true,
      'amount', v_donation.amount,
      'campaignTitle', v_campaign.title,
      'campaignCompleted', v_campaign_completed,
      'currency', v_donation.currency,
      'reference', v_donation.reference
    );
  end if;

  if v_donation.status <> 'pending' then
    raise exception 'This donation is no longer pending.';
  end if;

  update public.donations
     set status = 'success',
         paid_at = p_paid_at,
         fee = p_fee,
         net_amount = p_net_amount
   where id = v_donation.id;

  if v_donation.campaign_id is not null then
    select *
      into v_campaign
      from public.campaigns
     where id = v_donation.campaign_id
     for update;

    if not found then
      raise exception 'The campaign linked to this donation could not be found.';
    end if;

    if v_donation.currency = 'NGN' then
      update public.campaigns
         set raised_amount = coalesce(raised_amount, 0) + v_donation.amount
       where id = v_campaign.id
       returning * into v_campaign;
      v_campaign_completed := coalesce(
        v_campaign.raised_amount >= v_campaign.goal_amount,
        false
      );
    end if;
  end if;

  return jsonb_build_object(
    'alreadyProcessed', false,
    'amount', v_donation.amount,
    'campaignTitle', v_campaign.title,
    'campaignCompleted', v_campaign_completed,
    'currency', v_donation.currency,
    'reference', v_donation.reference
  );
end;
$$;

create or replace function public.admin_void_successful_donation(
  p_donation_id uuid,
  p_admin_id uuid,
  p_reason text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_donation public.donations%rowtype;
  v_campaign public.campaigns%rowtype;
  v_successful_total numeric;
  v_starting_amount numeric;
begin
  if nullif(trim(p_reason), '') is null then
    raise exception 'A reason is required to void a donation.';
  end if;

  select *
    into v_donation
    from public.donations
   where id = p_donation_id
   for update;

  if not found or v_donation.status <> 'success' then
    raise exception 'Only successful donations can be voided.';
  end if;

  if v_donation.campaign_id is not null and v_donation.currency = 'NGN' then
    select *
      into v_campaign
      from public.campaigns
     where id = v_donation.campaign_id
     for update;

    select coalesce(sum(amount), 0)
      into v_successful_total
      from public.donations
     where campaign_id = v_donation.campaign_id
       and currency = 'NGN'
       and status = 'success';

    v_starting_amount := coalesce(v_campaign.raised_amount, 0) - v_successful_total;
    if v_starting_amount < 0 then
      raise exception 'Campaign total is below successful donations; reconcile the campaign starting amount first.';
    end if;
  end if;

  update public.donations
     set status = 'voided',
         voided_by = p_admin_id,
         voided_at = now(),
         void_reason = trim(p_reason)
   where id = v_donation.id;

  if v_donation.campaign_id is not null and v_donation.currency = 'NGN' then
    select coalesce(sum(amount), 0)
      into v_successful_total
      from public.donations
     where campaign_id = v_donation.campaign_id
       and currency = 'NGN'
       and status = 'success';

    update public.campaigns
       set raised_amount = v_starting_amount + v_successful_total
     where id = v_donation.campaign_id;
  end if;

  update public.finance_transactions
     set amount = 0,
         description = concat_ws(
           E'\n',
           nullif(description, ''),
           'Donation voided; original amount ' || v_donation.amount
             || ' ' || v_donation.currency || '. Reason: ' || trim(p_reason)
         )
   where reference = v_donation.reference
     and transaction_type = 'in';
end;
$$;

create or replace function public.admin_delete_test_donation(
  p_donation_id uuid
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_donation public.donations%rowtype;
  v_campaign public.campaigns%rowtype;
  v_successful_total numeric;
  v_starting_amount numeric;
begin
  select *
    into v_donation
    from public.donations
   where id = p_donation_id
   for update;

  if not found or not v_donation.is_test then
    raise exception 'Only test donations can be deleted.';
  end if;

  if v_donation.status = 'success'
     and v_donation.campaign_id is not null
     and v_donation.currency = 'NGN' then
    select *
      into v_campaign
      from public.campaigns
     where id = v_donation.campaign_id
     for update;

    select coalesce(sum(amount), 0)
      into v_successful_total
      from public.donations
     where campaign_id = v_donation.campaign_id
       and currency = 'NGN'
       and status = 'success';

    v_starting_amount := coalesce(v_campaign.raised_amount, 0) - v_successful_total;
    if v_starting_amount < 0 then
      raise exception 'Campaign total is below successful donations; reconcile the campaign starting amount first.';
    end if;
  end if;

  delete from public.finance_transactions
   where reference = v_donation.reference;

  delete from public.donations
   where id = v_donation.id;

  if v_donation.status = 'success'
     and v_donation.campaign_id is not null
     and v_donation.currency = 'NGN' then
    select coalesce(sum(amount), 0)
      into v_successful_total
      from public.donations
     where campaign_id = v_donation.campaign_id
       and currency = 'NGN'
       and status = 'success';

    update public.campaigns
       set raised_amount = v_starting_amount + v_successful_total
     where id = v_donation.campaign_id;
  end if;
end;
$$;

revoke all on function public.finalise_successful_donation(text, timestamptz, numeric, numeric)
  from public, anon, authenticated;
revoke all on function public.admin_void_successful_donation(uuid, uuid, text)
  from public, anon, authenticated;
revoke all on function public.admin_delete_test_donation(uuid)
  from public, anon, authenticated;

grant execute on function public.finalise_successful_donation(text, timestamptz, numeric, numeric)
  to service_role;
grant execute on function public.admin_void_successful_donation(uuid, uuid, text)
  to service_role;
grant execute on function public.admin_delete_test_donation(uuid)
  to service_role;
