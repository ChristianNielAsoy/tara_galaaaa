# Patakaran sa Pagkapribado

**Huling na-update: Disyembre 23, 2026**

Personal trip-planning app ang Gala para sa mga barkada. Ginawa namin ito para
_hindi_ katulad ng mga app na nagma-monitor sa'yo — kaya maiksi lang ang
patakarang ito, at nakakalkal sa code mismo ang mga tuntunin.

## 1. Ano ang kinokolekta namin

- **Profile mo:** pangalan sa display, email, wika, at mga payment handle na
  pinili mong idagdag (GCash, Maya, bank number, cash).
- **Trip data:** trips, lugar, itinerary, gastos, settlements, chat messages,
  mga litratong iniupload mo (receipts, docs, memories).
- **Teknikal:** anonymous crash reports (kung nag-opt-in ka — nakapatay by
  default), at cached data sa device mo para sa offline use.

## 2. Ang **hindi** namin kinokolekta

- **Walang payment credentials.** Hindi namin iniimbak ang card numbers, bank
  PIN, password, OTP, o anumang pwedeng magpalipat ng pera. **Ina-record lang
  ng Gala kung sino nagbayad ng ano.** Nasa labas ng app ang mismong transfer
  (GCash, Maya, bank, cash).
- **Walang tracking cookies, walang analytics SDK by default.** Walang Facebook
  Pixel, walang Google Analytics, walang Mixpanel.
- **Walang location history.** Opt-in per trip ang live location, limitado sa
  oras, at automatic na humihinto pag tapos na ang trip. Nasa realtime channel
  lang ang locations — hindi iniimbak sa database.
- **Walang contacts.** Hindi namin binabasa ang address book ng phone mo.

## 3. Sino ang nakakakita ng ano

Pribado ang trip mo sa mga miyembro lang nito. Ipinatutupad ito ng row-level
security sa bawat talahanayan — kahit kami, hindi mabasa ang gastos mo mula sa
admin console. Ang mga guest na in-invite mo sa link ay nakakakita lang ng trip
na sinalihan nila.

## 4. Mga karapatan mo

- **Export kahit kailan.** Buksan ang **Ako → I-export ang data ko** para mag-
  download ng JSON + CSV copy ng lahat ng datos namin tungkol sa'yo.
- **Delete kahit kailan.** Buksan ang **Ako → Burahin ang account**. Hinaharang
  lang ang pagbura kung may bukas kang balanse (para hindi magulo ang math ng
  barkada). Ayusin o patawarin muna ang balanse, bago subukan ulit.
- **"Dating miyembro" pagkatapos burahin.** Natatanggal ang pangalan mo; may
  placeholder na natitira sa mga lumang gastos para hindi tahimik na mabago
  ang balanse ng barkada mo.

## 5. Saan nakatira ang data

Gumagamit ang Gala ng [Supabase](https://supabase.com) (free tier) para sa
storage. Naka-host ang data sa default region ng Supabase. Ang media (receipts,
docs, memories) ay nasa Supabase Storage at ginagamitan ng short-lived signed
URL — hindi pwedeng lumusot ang mga lumang link.

## 6. Mga pagbabago sa patakarang ito

May in-app na paalala kapag may malaking pagbabago. Dinadatehan namin ang
bawat bersyon para makita mo ang nabago at kailan.

## 7. Contact

May tanong, reklamo, o kahilingang hindi pa nabubuksan sa app:
**support@gala.ph**
