import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import * as webpush from 'web-push';

function getServerSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || '';
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    '';
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function configureWebPush(): string | null {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY?.trim();
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  const subject =
    process.env.VAPID_SUBJECT?.trim() || 'mailto:adriorbs@example.com';

  if (!publicKey || !privateKey) {
    return 'VAPID keys are not configured (NEXT_PUBLIC_VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY).';
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);
  return null;
}

interface StoredSub {
  id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
}

async function sendToSubscriptions(
  subs: StoredSub[],
  payload: { title: string; body: string; url: string }
) {
  const sb = getServerSupabase();
  const serialized = JSON.stringify(payload);
  let sent = 0;
  let removed = 0;

  await Promise.all(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          serialized
        );
        sent += 1;
      } catch (err: unknown) {
        const statusCode =
          typeof err === 'object' && err !== null && 'statusCode' in err
            ? Number((err as { statusCode?: number }).statusCode)
            : 0;
        // Clean up expired or unsubscribed push endpoints
        if ((statusCode === 404 || statusCode === 410) && sb) {
          await sb.from('push_subscriptions').delete().eq('id', sub.id);
          removed += 1;
        }
      }
    })
  );

  return { sent, removed, total: subs.length };
}

// Scheduled 6-hour reminder endpoint (called by Vercel Cron or external cron)
export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET?.trim();
  if (cronSecret) {
    const authHeader = request.headers.get('authorization');
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  const vapidErr = configureWebPush();
  if (vapidErr) {
    return NextResponse.json({ error: vapidErr }, { status: 503 });
  }

  const sb = getServerSupabase();
  if (!sb) {
    return NextResponse.json(
      { error: 'Supabase is not configured.' },
      { status: 503 }
    );
  }

  const { data, error } = await sb
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth');

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const subs = (data || []) as StoredSub[];
  if (subs.length === 0) {
    return NextResponse.json({ ok: true, sent: 0, total: 0 });
  }

  const result = await sendToSubscriptions(subs, {
    title: 'AdriOrbs - Condo Expenses',
    body: 'Quick reminder to log your daily expenses!',
    url: '/',
  });

  return NextResponse.json({ ok: true, ...result });
}

// On-demand test notification for the current device
export async function POST(request: Request) {
  const vapidErr = configureWebPush();
  if (vapidErr) {
    return NextResponse.json({ error: vapidErr }, { status: 503 });
  }

  const sb = getServerSupabase();
  if (!sb) {
    return NextResponse.json(
      { error: 'Supabase is not configured.' },
      { status: 503 }
    );
  }

  let body: { endpoint?: string } = {};
  try {
    body = await request.json();
  } catch {
    // Allow empty body only when authorized with CRON_SECRET
  }

  if (body.endpoint) {
    const { data, error } = await sb
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .eq('endpoint', body.endpoint)
      .limit(1);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const subs = (data || []) as StoredSub[];
    if (subs.length === 0) {
      return NextResponse.json(
        { error: 'Subscription not found. Try turning reminders off and on again.' },
        { status: 404 }
      );
    }

    const result = await sendToSubscriptions(subs, {
      title: 'AdriOrbs - Condo Expenses',
      body: 'Reminders are on! You will be nudged every 6 hours to log your expenses.',
      url: '/',
    });

    return NextResponse.json({ ok: true, ...result });
  }

  return GET(request);
}
