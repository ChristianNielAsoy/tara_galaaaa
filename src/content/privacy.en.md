# Privacy Policy

**Last updated: December 23, 2026**

Gala is a personal trip-planning app for Filipino friend groups (barkada). We built
it to be the opposite of surveillance software — so this policy is short, and the
rules behind it are enforced in code.

## 1. What we collect

- **Your profile:** display name, email, language preference, payment handles you
  choose to add (GCash, Maya, bank number, cash).
- **Trip data:** trips, places, itineraries, expenses, settlements, chat messages,
  photos you upload (receipts, docs, memories).
- **Technical:** anonymous crash reports (if you have opted in — off by default),
  cached data on your own device for offline use.

## 2. What we do **not** collect

- **No payment credentials.** We never store card numbers, bank PINs, passwords,
  OTPs, or anything that could move money. Gala only records *who paid what*.
  All actual transfers happen outside the app (GCash, Maya, bank, cash).
- **No tracking cookies, no analytics SDKs by default.** No Facebook Pixel,
  no Google Analytics, no Mixpanel.
- **No location history.** Live location is opt-in per trip, time-limited, and
  stops automatically when the trip ends. Positions are broadcast to your barkada
  in real time but are never persisted to our database.
- **No contacts.** We never read your phone's address book.

## 3. Who sees what

Your trip is private to its members. We enforce this with row-level security on
every table — even we cannot read your expense list from the admin console.
Guests you invite via link see only the trip they joined.

## 4. Your rights

- **Export anytime.** Open **Ako → Export my data** to download a JSON + CSV copy
  of everything we have about you.
- **Delete anytime.** Open **Ako → Delete account**. Deletion is blocked only while
  you have an open balance (so your barkada's math stays correct). Resolve or
  write off the balance, then try again.
- **"Former member" after deletion.** Your name is scrubbed; a placeholder stays
  on past expenses so your friends' balances don't silently change.

## 5. Where data lives

Gala uses [Supabase](https://supabase.com) (free tier) for storage. Data is hosted
in Supabase's default region. Media (receipts, docs, memories) lives in Supabase
Storage with short-lived signed URLs — stale links cannot leak.

## 6. Changes to this policy

Material changes trigger an in-app notice. We date every version so you can see
what changed and when.

## 7. Contact

Questions, reports, or a request we haven't already enabled in-app:
**support@gala.ph**
