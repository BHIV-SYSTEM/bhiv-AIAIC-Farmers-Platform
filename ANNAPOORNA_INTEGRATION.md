# Annapoorna on AIAIC's sale, payment and transport routes

With the settings below, the **Sell**, **My Listings**, **Orders & Offers** and **Payments** screens use AIAIC's own
farmer routes, from this app's **server** side: listing → buyers' offers → accept → order → the buyer's payment link
state → what reached the farmer → pickup and delivery. The order and offer pages also show AIAIC's transport cost
(a truck-booking style card: From → To with the km, the weight, one vehicle, the fare range and the fare per quintal).

Without the settings, a built server (the Docker image) uses no demo store: each of those pages says, in the page's
language, that this app is not connected to AIAIC's sale service, and a signed-in farmer's sales are still her own in
AIAIC. Where a farmer can sign in here (AIAIC at an https address, or on this machine's private network), that line
carries her Sign in button. Only the development server (`vite dev`) keeps the app's own demo store (`data/transactions.json`), and each of
those pages says so in one line there. The rule is read from how the server was built, never from a setting
(`src/lib/demo-store.server.ts`). One exception: the demo store's order page also shows AIAIC's transport cost card, which reads
AIAIC's public routes (`GET /places/districts`, `GET /transport/nearby-mandis`, `GET /transport/estimate`; no sign-in;
only the district, the mandi and the weight are sent) at `AIAIC_BASE_URL`, or at the app's built-in default
`http://163.128.209.18:8017` when that setting is not set. Every other screen (advice, plant check, voice) is untouched.

With the settings, a new listing gets no automatic demo bid: buyers' offers are made by AIAIC's operators on AIAIC's
dashboard (its Farm to retail page, `/trade`), and appear under Orders & Offers.

## Places in Marathi and Hindi

On a Marathi or Hindi page, the transport card's mandi list, the map's places and the mandis compared on Get my advice
are named in her language from what AIAIC sends beside each place: `names` on `GET /transport/estimate` (`from`, `to`)
and on `GET /transport/nearby-mandis` (`mandis[]`), and `mandi_shown` on `summary.price_compare.rows[]` (AIAIC's
backend contract, section 20). A town with no Marathi or Hindi name held stays in Latin letters inside her words, as
AIAIC sends it. These names are only shown: the mandi sent back to AIAIC is always its own label. An AIAIC server that
does not send them yet is read as before (a mandi by its label). Nothing to set.

## Store or sell now, step by step (`/storage`)

The farmer's own storage page: four steps as big buttons (1 Where, 2 Crop, 3 How much, 4 The answer), each folding to one
line with a Change button. The saved farm (`src/lib/farm-storage.ts`, the profile `/ask` uses) fills them, so a returning
farmer lands on the answer; what is chosen, the taluka and quantity included, is saved in the same profile. The answer is one
call, `GET /storage/plan` (AIAIC's backend contract, section 33; open, no sign-in, no setting), in the same order as AIAIC's
dashboard and the Gov Ops portal: the verdict, the key tiles, the prices by month and by year, the warehouses on the map,
wastage, cold stores, and one Details holding the storage card. Every sentence and figure is AIAIC's; this app adds its frame
words only. Under the verdict stand how sure AIAIC is, with its reasons, and, under a store verdict, that no loan was asked, with one
tap to say a loan falls due (`loan_due_in_days`, for that answer only: never saved, never in the address, not kept by this server).
An AIAIC server without the route, or any refusal, says so, with Try again and a link to `/advice/storage`. Links
in: the home page, the storage tile of the answer at a glance on `/result`, and `/advice/storage`.

## The settings to add (names only; the values come from the AIAIC owner)

| Setting | What it holds |
|---|---|
| `AIAIC_FARMER_USERNAME` | The username of AIAIC's **practice** farmer account (on AIAIC's server it is the value of `AIAIC_DEMO_FARMER_USERNAME`). |
| `AIAIC_FARMER_PASSWORD` | That account's password. A secret: never in the repository, never in a log. |
| `AIAIC_BASE_URL` | Must be AIAIC's **https** address, `https://krishisampada.blackholeinfiverse.com/api`, or an address on the same machine or its private network. The farmer password is never sent to a public `http://` address (the app says so and does nothing). |

Where to put them:

- If you deploy with the `AIAIC_ENV_FILE` secret: add the three lines to it.
- Otherwise: add the repository secrets `AIAIC_FARMER_USERNAME` and `AIAIC_FARMER_PASSWORD` (the workflow now writes
  them into the server's `.env`), and set the `AIAIC_BASE_URL` secret to the https address above.

Nothing else is needed: no database, no new package, no Geoapify or Cashfree key (those stay on AIAIC's server).

## Why only the practice account

This app has no sign-in of its own, so everyone who opens it acts as that one AIAIC account. A real farmer's account
would show her sales to anyone and let anyone accept an offer in her name, so the app refuses one and says so. AIAIC's
practice account sells rehearsal records only: no real money moves (Cashfree's sandbox, its TEST system), nothing counts as a farmer's
income, and every page shows a small **Practice** chip.

## A quick check after the deploy

Open `/orders`: it shows **Offers for you** and **My sales** (and no "Demo store" line). If a setting is missing or
wrong, the page says which one in one line.

## The six pages in every footer, and AIAIC's commission

Every page's footer links six pages: About Us (`/about`), Contact Us (`/contact`), Pricing Details (`/pricing`),
Terms & Conditions (`/terms`), Privacy Policy (`/privacy`) and Cancellation & Refund Policy (`/refund-policy`). Their
texts are `farmer-s-friend-dashboard-main/src/content/policies/*.md`, in English; on a Marathi or Hindi screen one line
above the text says so in that language. The operator's details (legal name, address, support e-mail and phone,
grievance officer, courts' city) are in `src/lib/business.ts`, as the owner gave them on 24 Oct 2026: change them
there, once.

The Pricing Details page says AIAIC's commission from AIAIC's own setting, read from AIAIC's public
`GET /payments/pricing` (no sign-in; nothing of a person is sent; the answer is kept 5 minutes). An AIAIC server
without that route yet answers 404: the page then says the commission could not be read, and when a commission is
fixed and shown. It never guesses a rate.

AIAIC's commission on her sale is shown from AIAIC's own figures for that sale (`from_aiaic`, where AIAIC collects the
buyer's payment and then pays her through Cashfree): her sale's "Your money" card (`FromAiaicCard`) says the agreed
price, AIAIC's commission and the GST on it, each with its rate (`commission_inr`, `commission_percent`, `gst_inr`,
`gst_percent`), and what she receives (`to_her_inr`), and her guided home (`/today`) says the commission and the GST the
same way. An order's `money` holds no commission at AIAIC's D-294 release (the one it held came from the earlier
provider's link record), and this app reads none there. Nothing to set.

## Cashfree, AIAIC's payment processor (since 4 Nov 2026; its one provider since 15 Nov 2026)

**Deploy order (18 Nov 2026): AIAIC's release of its D-294 removal first; this app is merged only once that release is
live (AIAIC's deployed commit checked), in the same sitting.** AIAIC's deploy gate can run longer than this app's, so
two merges made one right after the other can put this app live first, the order to avoid. Each side reads the other's
build as follows:

- **This app's earlier build on AIAIC's release** (between the two deploys): the Payments page shows the earlier
  provider's card with "Paying you through AIAIC is not switched on here" (that build shows the card whenever AIAIC
  sends no `payout_account`), and a payment link being made reads "No payment yet" (that build knows the code
  `payment_route_is_link` by its earlier name only).
- **This app on an AIAIC before that release** (the order to avoid): no card, which is right, and a link being made
  reads "No payment yet". But an order that holds a payout of the earlier provider (from its test-mode time; whether
  AIAIC's live database holds one is not measured) has its money worded by keys this app no longer has words for. Since
  29 Nov 2026 (lane A2b, item 5) no screen prints such a key: her sale's money card then shows its question where her
  word is asked, else no card; the Payments page shows AIAIC's send line or nothing; her group sale's money step says its
  own words; her guided home says only the sentences it has words for. A refusal of her press with the code's earlier
  name shows that name, which holds the earlier provider's, inside "That did not work (...)" (only in a race: her two
  buttons show only where AIAIC takes her word).

AIAIC's payments moved to Cashfree on 4 Nov 2026 (its design C1 to C10): the buyer pays AIAIC through a Cashfree payment
link, and once the link is paid in full and her produce has left her, AIAIC sends the farmer her amount through Cashfree
Payouts. AIAIC's earlier payment provider was removed from AIAIC on 15 Nov 2026 (D-294), and from this app with it: its
card, its form, its server functions, its words and its recorded answers. This app follows what AIAIC's answers say,
field by field; nothing to set:

- **The provider is named only as AIAIC names it.** Her destination names its provider (`x_destination.provider`,
  `cashfree`): the words for removing it say Cashfree, and any other value AIAIC sends is said without a name
  (`providerKey`'s `_any` words). AIAIC holds a destination only at Cashfree since its migration 038 (its phase A), so
  since 29 Nov 2026 (lane A2b, item 6) this app holds no value of the earlier provider and never asks her to give her
  details again for one. Where AIAIC's answer names no provider (an order's own payment state, a refusal), the words
  name none ("the payment company").
- **Her money, step by step, from AIAIC's own steps** (`from_aiaic.steps` and `sending.status`): each of Cashfree's
  states as AIAIC maps them is said in plain words (asked for and not reached yet; waiting for a confirmation, which
  covers a transfer held for an approval; on its way; reached her bank; did not go through or came back, on AIAIC's team's
  list). Only `processed` says it reached her bank. Her sale's step bar and the Payments page's totals count AIAIC's own
  send too.
- **Her payout details, step by step** (on the step kit since 29 Nov 2026, lane A2b, item 2): her kind (a UPI ID or a
  bank account; for a large amount the bank first, with the one-lakh line), her details (the kit's boxes), AIAIC's
  notice with her tick, then the check with ONE Save. On her details' Continue every box's words are read by AIAIC's
  distress scan first, as the registration form does (the platform's rule D-105): a crisis gets the helplines and
  nothing moves, and no refusal stays beside it. Only then does each box say its own refusal beside it
  (`destinationBoxRefusal`: AIAIC's own rules box by box, with AIAIC's codes, such as `account_name_letters_only`); the
  name's rule (Cashfree takes English letters and spaces only) is a plain hint under the box, never a lock. Words typed
  in the account or IFSC box are read with it: each box's words once its digits, spaces and hyphens are taken out, the
  IFSC box's only when it is not in an IFSC's shape; no digit typed in either box, and no well-formed IFSC, ever goes to
  the scan. The check shows what AIAIC will be given, and its Save sends the same body as the one-screen form did
  (recorded in `tests/fixtures/payout_form_bodies.json` before the change, held byte for byte by the sell kit suite's
  KA20P): the account without its spaces, the IFSC in capitals, the name's words joined by single spaces. What she typed
  is kept in memory only while a step is closed (Change, another kind and back, AIAIC's refusal, AIAIC's word that its
  notice changed), never in the address or the phone's storage. Every code AIAIC's Cashfree branch answers her form with
  (`cashfree_*`, `live_keys_no_rehearsal`, ...) has words in English, Marathi and Hindi (drafts for a native reader).
- **The policy pages** (Pricing, Privacy, Refund) name Cashfree as AIAIC's payment processor, the collect-then-pay flow,
  and the refund time as AIAIC's own Refund page states it (Cashfree's 7 to 10 business days).

- **Her money's word from AIAIC** (`money`, AIAIC's `payout_store.money_for_her`): how the order's money moves
  (`route`: none, or direct, paid outside AIAIC), what people said of the payment (`say`: `farmer.money.direct.*`), and
  whether her own word is asked (`can_report`, `why_not_report`). Nothing else of `money` is read. AIAIC also sends
  `settlement_state` there (the order's own: `not_connected`, `direct`, or a history order's earlier value), and this
  app neither reads it nor passes it to the browser. AIAIC's code for a link live, paid or being made,
  `payment_route_is_link`, is said in English, Marathi and Hindi.

The recorded answers the tests replay (`tests/fixtures/aiaic/`) are recorded again from AIAIC's branch by one command;
`trade_recording_manifest.json` beside them names the AIAIC commit they came from and that command. Her trip's answers
have their own recorder and manifest (next section).

## Her transport steps: AIAIC arranges her trip (since 29 Nov 2026, lane A2b)

On her sale's page (an order she delivers: its terms `farmer_delivers`, or a group sale's `collection_point`; an order
the buyer collects is the buyer's to ask), her trip's card and her ask for AIAIC's transport. Every line is said from
AIAIC's answer, field by field (`src/lib/aiaic-her-trip.ts`, `src/components/farm/aiaic/TripSteps.tsx`); this app works
no stage, price, payment or refusal out. Nothing to set.

- **Her trips** come in `GET /farmer/trade`'s `trips`: each trip she asked by her own view (its stage with whom it waits
  on and its sign, its places and day, AIAIC's estimate, the confirmed price and what it covers, the payment as AIAIC
  says it can be made, the transporter once it said yes, the day and place AIAIC's staff agreed, the notes by code, her
  money beside it); a trip the buyer asked on one of her orders comes by the other side's view (its stage and day only)
  and is said only as AIAIC's answer to her ask. Her card: the stage, ONE line of what happens now, the price, what she
  reads before Pay (what the price covers, what AIAIC holds for her on that sale and what would be left, the payment's
  state, the day and place agreed), two warnings, and only explanations behind one closed Why?.
- **Her ask** (route 20, `POST /farmer/trade/trips` `{order_id, wanted_on}`): the day, then a check that says AIAIC's
  estimate is not a quote, the price is for a vehicle of her own and AIAIC does not insure produce, then one press. On
  her sale's page her ways' AIAIC tile draws no shared price (`TransportCostCard`'s `tripAskedHere`).
- **Her Pay** (route 21, `POST /farmer/trade/trips/{trip_id}/pay`), only while AIAIC says she can (`pay_possible`): its
  open link, else her press. A REAL trip asks her phone once, after AIAIC's one sentence in her language, and sends it
  with that sentence's version (`{phone, notice_version, shown_in}`); with no sentence there is no phone box and no
  press. A PRACTICE trip asks no phone and shows no sentence, so her server sends its press once with nothing but the
  press (`{}`: AIAIC's route 21 takes a practice press with no version and no language since its lane D2 of 2 Dec 2026;
  this app's two requests of 29 Nov 2026 went on 3 Dec 2026, lane A3), and only for a press her page says is practice.
  Deploy AIAIC's route first: an AIAIC before it refuses the practice press (said to her as AIAIC's refusal; no link,
  no money moved). The phone is kept nowhere: not in the address, the phone's storage, the page's cache or a log.
- **Her lot's own trip** (lane A3, 3 Dec 2026; AIAIC's lane R7): asked from her open lot's page (route 20 `{listing_id,
  to, wanted_on}`). Where it goes is a mandi from AIAIC's own nearby list (`GET /transport/nearby-mandis`; `to: {kind:
  mandi, name, state, district}`, sent as AIAIC lists it) or a WDRA-registered warehouse of her lot's district from
  AIAIC's WDRA list (`GET /places/wdra-warehouses` in her language; `to: {kind: warehouse, wdra_id}`, the registration
  alone, never a name; each name as WDRA prints it, marked as English and never translated, with AIAIC's caveat before
  she chooses and again at the check). A list AIAIC did not answer is said as that problem with Try again, never as an
  empty list; a list read again that fails keeps AIAIC's last one; the place she chose is kept by its identity, and one
  AIAIC no longer lists holds her press with a line. Then the day, a check that says a practice account's trip is
  practice (or that AIAIC arranges real trips only while its owner has opened them), then one press. After the
  transporter's yes her card offers "It arrived" (route 22 `{word: arrived}`: the delivery once a pickup is recorded;
  else her word kept, said by AIAIC's `why_not_recorded`: no pickup yet, or the delivery recorded already) and "a
  problem on the road" (`{word: problem, kind}`), each with Close. An offer AIAIC holds while her lot's own trip carries
  it (`why_not_accept.code` `lot_on_its_trip`; her yes refused 409 with that code) is said in her words. "Stop selling
  this" on a lot with a live trip says first that stopping calls that trip off unless its produce was picked up, and
  after her press AIAIC's answer (`trip_called_off`; `refund_owed` only where AIAIC says so). A called-off trip's notice
  (`trade_trip`) says why AIAIC called it off (its `reason_code`, from AIAIC's closed list) and, where AIAIC says so,
  that what she paid is owed back (`refund_owed`). Her lot trip's contact (`POST /farmer/trade/trips/{id}/contact`, taken
  by AIAIC only on a real trip under a published trip edition of her contact notice) is not drawn, by design: real trips
  are off (`AIAIC_TRANSPORT_REAL_APPROVED` unset) and the trip edition's words are the owner's step.
- **"I handed it over"** (route 22, `.../word` `{word: handed_over}`) at the pickup, once the trip is paid; **"Call it
  off"** (route 31, `.../call-off` `{reason_code}`) before the pickup (after the transporter's yes AIAIC's team decides
  it, `asked_of_the_team`).
- **Her trip's notices** (`trade_trip`): its price confirmed, the transporter's yes, paid, called off, and on her lot's
  trip its stages from the pickup on, each in her words; a stage with no words is said by a plain line.
- **Real trips** stay off until AIAIC's own setting (`AIAIC_TRANSPORT_REAL_APPROVED`) opens them: no deploy of this app is
  needed then, so her privacy page already says what a real trip's Pay asks (her phone, given to Cashfree through AIAIC
  for that payment, kept by neither app).
- **The recordings** her suites replay (`trip_her_*.json`) are recorded by `tests/tools/record_her_trip_answers.py`
  from a `git archive` of one AIAIC commit, on a `*_test` database, practice records only (its header says how to run
  it); `trip_recording_manifest.json` names that commit and each file's sha256, and the her-trip suite holds every file
  to it. Never edit them by hand: run the recorder again.

## Her plant check: one photo, every check (`mode=one`; since 9 Dec 2026, lane PL-ANN)

On her answer page (`/result`), her plant check asks AIAIC's plant service about one photo and draws her card from
AIAIC's answer, field by field (`src/lib/plant.server.ts`, `src/lib/plant.functions.ts`, `src/lib/plant-answer.ts`,
`src/components/farm/PlantCheck.tsx`; AIAIC's backend contract, section 44, and section 3, "Rating an answer").

- **The setting.** `PLANT_BASE_URL`, optional: the plant service's address (AIAIC's own,
  `https://krishisampada.blackholeinfiverse.com/api/aqiaic/plant`, when it is not set; the deploy passes it through,
  `cicd.yml` and `docker-compose.production.template.yml`). For her rating to carry her account, and for her to take a
  shared photo back, it must be at `AIAIC_BASE_URL`'s own origin, an https address or a private one: her token is sent
  nowhere else. Elsewhere her rating is counted without her account and no photo box is shown.
- **The check** (`POST {PLANT_BASE_URL}/analyze`). Her server pins `mode=one` (her phone names no mode) and sends her
  language and her crop and state boxes whole, so AIAIC's distress scan reads them first; never an `audience`, so crop
  disease never reaches a farmer; `checks` only on photo-first's walk (below). The photo is made smaller on her phone
  first (its long side at most 1,600 px, a JPEG at 0.85, which also leaves on her phone the details a camera writes
  into a photo, such as where it was taken), and goes as `plant.jpg`, at most 12 MB. The headers are this app's usual
  ones to AIAIC, `X-AIAIC-Channel: farmer_app` among them, and never her account, her device's id, the farmer app's key
  or her address. A photo over 12 MB, or one her phone cannot read, is not sent; a box that can hold her words still
  goes to AIAIC's distress scan first.
- **The 422 fallback** (B-11). An AIAIC before its plant deploy answers `mode=one` with a 422 whose `detail` names
  `mode`. Her server then asks once more with `mode=bioclip` (the same photo and boxes) and draws today's card, its check
  named in her words, with nothing to rate. Any other 422, and the second answer whatever it is, are not asked again;
  photo-first never falls back.
- **Her card.** AIAIC's crisis answer comes first and alone: its words in her language (else her own), the helplines to
  tap, named by her words; a crisis answer to her rating or to "Take my photo back" is raised the same way (her plant
  check then holds only the crisis card). Otherwise: the tiles in the answer's order; each check's answer (the crop's
  name with the check that named it, a backup said as one; the wilting and pest cards in amber or grey, never green);
  the uncalibrated sentence; what the check does not do; the call; her rating (below); a quiet link to Help. Every word
  is AIAIC's `farmer_view` in her language or her own dictionaries'; an answer with a line not in her language is never
  drawn in part (one fixed sentence instead). "Not recognised" changes nothing she chose. A check that ends without a
  card is one of her closed codes (`not_set_up`, `too_large`, `wrong_type`, `not_readable`, `too_many`, `unreachable`,
  `refused`, `unread`), said in her words, never AIAIC's detail: none speaks of a server or promises a fix (`unread`
  sends her question to the Help tab), a D-296 word stands only with its reason (D-323: "try again" after a while where
  AIAIC's photo service did not answer), and the plant suite's P19 holds every `plant.*` line to that, with no Latin
  word on Marathi or Hindi but AIAIC's name. Her phone keeps her last card (her review page shows it), read again
  on load: never a crisis, a failure, the rating's check or the photo box; and, apart from it, the record of each photo
  she shared (below).
- **Her rating** (`POST {PLANT_BASE_URL}/feedback`), after her whole answer, ONE ANSWER AT A TIME on her step kit, in
  her card's order (the next slides in once AIAIC has counted one): Right, Wrong or Not sure, only on what AIAIC lists
  for her (`feedback.rateable`) and her card draws, with the check's id, the answer's head, her language and her state;
  on Wrong, which one it is: only that answer's own corrections in her language (`correction_names`), or "I don't know".
  Signed in, the photo question comes once for the check, with the first answer she rates: a separate box, never ticked
  for her, beside AIAIC's own words about it (`consent_notice`); ticked, her server sends `share_photo`, the words'
  version (`notice_version`) and the same photo; then Send. When AIAIC says its words changed (`notice_changed`), the
  new words are shown, the box is unticked and the photo question is asked again. AIAIC's `expired` and
  `another_account` end the check's rating; after any other refusal her answer can be sent again. Each refusal is one
  closed group in her words, or AIAIC's own sentence when it is in her language. Today's card (B-11) is rated nowhere.
- **Taking a shared photo back** (`POST {PLANT_BASE_URL}/feedback/withdraw`, signed in, as the account that shared
  it). Once AIAIC says her photo is kept (`photo_kept`), her server adds to its answer the mark of the signed-in
  account (`keptFor`: `accountMark`, a one-way digest of the username, never the username), and her phone keeps a
  record of that photo: the check's id, the answer's head and India's day, with that mark, never the photo
  (`aiaic.plant.shared`, `src/lib/farm-storage.ts`; AIAIC lists no one's shared photos, so a client keeps the check's
  id). **Take my photo back** is offered under her rating, and at the first step of her plant check under "Photos you
  shared", for the account signed in on that phone (its own records only), until AIAIC answers `withdrawn` or
  `no_photo_kept`, either of which forgets the record. Her phone sends the mark back; her server asks AIAIC only when it
  is the signed-in account's, and otherwise says `sign_in_back` in her words without asking (so another account's
  `no_photo_kept` never forgets her record). The records are forgotten when she erases her account here, and stay when
  she signs out (she can still take the photo back); clearing the site's data loses them, and erasing her account still
  removes the photo on AIAIC (its contract, section 3).
- **Her privacy page** (`src/content/policies/privacy.md`, its date with it) says only what AIAIC's contract says: the
  checked photo is not kept, a line of fixed words of each check is kept that cannot be found as hers, a rating is
  counted (under her account when signed in), and a photo is kept only when she ticks the box, signed in, until she
  takes it back (under her rating, or under "Photos you shared" on the phone she shared it from) or erases her account;
  its device list names the record her phone keeps of a shared photo.
- **AIAIC's limits** (its defaults, read at AIAIC `7c1e5191`): 30 photos a minute from one address
  (`AIAIC_PLANT_RATE_LIMIT`) and 30 ratings a minute (`AIAIC_PLANT_FEEDBACK_RATE_LIMIT`). This app reaches AIAIC from
  its one server address, so all its farmers share those; past them each is told, in her words, to wait a minute.
- **Her photo's bound is a copy of AIAIC's settings, not read from them** (AIAIC's status does not report them): her
  12 MB (`MAX_PHOTO_BYTES`, `src/lib/photo-shrink.ts`, as MB of 1,024 x 1,024 bytes) is AIAIC's
  `AIAIC_PLANT_MAX_IMAGE_MB` (12), and her line "Photo up to 12 MB and 40 megapixels" (`plant.limits`, in each
  language) says it with AIAIC's `AIAIC_PLANT_MAX_IMAGE_MPX` (40), both AIAIC's defaults at `7c1e5191`. When either
  changes on AIAIC's server, change her bound and her line with it; the plant suite's P20 holds the three together.

### Photo-first: her crop named from a photo, behind AIAIC's switch (OFF)

- **The switch.** Her landing and her ask form ask AIAIC on each visit, through her server
  (`GET {PLANT_BASE_URL}/status?only=photo_first`), and draw nothing of photo-first unless AIAIC answers
  `photo_first.enabled: true` (anything else, or no answer, is off). The switch is AIAIC's own
  (`AIAIC_PLANT_PHOTO_FIRST` on AIAIC's server), off, and turned on only on the owner's word: this app has no switch of
  its own and needs no deploy for it.
- **On**, her landing shows one card after its own actions, which opens `/ask#photo-first`; her ask form shows
  photo-first just above the crop list, open at once when she came by that link. Her photo goes with `mode=one`,
  `checks=crop`, no audience and no crop, and `crops_listed`: the crop list's own labels as a JSON list (a label over 64
  characters is left out, and a list over 8,000 characters is not sent, so AIAIC only says the name).
- **What Correct may do is AIAIC's** (`photo_first.correct`): `fill` fills that label only when she presses Correct,
  through the crop list's own setter; `ask` offers only AIAIC's `choices` that her list holds; `suggest`, `leave`, and
  an answer with no `photo_first` block, fill nothing and say so ("not on your crop list" only when AIAIC read her list,
  `list_sent`). A label her list does not hold is never filled. **A crop is named only in her language**: by AIAIC's
  own name for it (a member of its `ask_which`), else her crop list's name in her language (AIAIC's, from her
  district's list; on English, the list's own title); never by the key, and never by a name with a Latin letter on a
  Marathi or Hindi screen (Correct then says "the crop named above", AIAIC's headline naming it, and an unnamed choice
  is not offered). Her answer is drawn whole, in her card's order: the headline, the check that named it, its lines,
  what Correct may do, what to do next, the uncalibrated sentence, what the check does not do, and the next step with
  its call. **Choose myself** closes it with her lists as they were; a check that failed says so in her words and
  changes nothing; AIAIC's crisis answer is its crisis card alone. `/ask?crop=` pre-fills as before.

### Its tests

`tests/aiaic_plant_suite.ts` (P1 to P20) replays AIAIC's plant answers, `tests/fixtures/aiaic/plant_one_*.sample.json`:
SYNTHETIC samples, made by AIAIC's real app with the plant service stood in, never shown to a farmer and never a
measurement. `plant_recording_manifest.sample.json` names the AIAIC commit they came from and each file's sha256, and
the storage suite's S45 holds every file to it. The suite's server half answers from a stand-in on this machine, and
nothing leaves it. The today suite's TD39 walks photo-first on the real landing and ask form. Never run
`tests/verify_live_api.ts`: it posts a photo to AIAIC's live server.

### Checking this branch on the owner's laptop

The worktree `D:/aiaic_wt/ann_2b2` has no install of its own: its `farmer-s-friend-dashboard-main/node_modules` is a
junction into `D:/aiaic_wt/ann_sync06/farmer-s-friend-dashboard-main/node_modules` (leaflet among its packages). Check
that the junction resolves before a run, and never install into it (no `npm install`, no `npm ci`). The suites run with
the tsx already in the npm cache (never `npx` fetching one); then `tsc --noEmit`, ESLint, and
`node node_modules/vite/bin/vite.js build` (`bun` is not installed there). The build keeps its caches in
`node_modules/.nitro/` and `node_modules/.vite-temp/`, so through the junction each build here writes into
`ann_sync06`'s install: whether that is accepted, or this worktree gets its own install first, is the owner's decision.

## Her location: the button on her ask form, her kept place, her trips, her searches and a dropped photo (since 14 Dec 2026, push 3, lane LOC-ANN)

Her location is asked only when she presses for it, after AIAIC's own notice, and goes to AIAIC only through her
server, in a request's body: never in an address, a log line, her saved farm or a search (`src/lib/aiaic-location.ts`,
`src/lib/my-location.ts`, `src/lib/location-status.ts`, `src/components/farm/location/`; AIAIC's backend contract,
sections 45 and 46). Each step is the one AIAIC's own website's button takes. Nothing in this app switches it on or
off: the switches are AIAIC's, read through her server on each visit.

- **AIAIC's calls** (her server functions in `src/lib/aiaic-trade.functions.ts` and `src/lib/plant.functions.ts`, the
  calls in `src/lib/aiaic-trade.server.ts` and `src/lib/plant.server.ts`). Every server function that can carry her
  point or a start is a POST with it in its body; the location suite's L4 fails if a GET server function takes a
  `lat`, a `lon` or a `start`.
  - `GET /places/locate/status` (`getLocateStatus`): AIAIC's switch (`AIAIC_LIVE_LOCATION` on AIAIC's server) with its
    rounding, its days and its notice's version, asked again by each page that draws a location button (and at every
    start of the app, for the sweep below) and kept in no store of her phone. Nothing of her location is drawn unless
    AIAIC says `enabled: true` and names its notice's version; off, unread or unreachable, every page is as before.
  - `GET /places/locate/notice?lang=` (`getLocateNotice`): AIAIC's notice in her language, shown as served.
  - `POST /places/locate` (`locateMe`): her point, rounded on her phone to the status's `decimals` (3 when it names
    none: about 100 m), its accuracy in whole metres, the notice's version, the language shown at her press and the
    purpose `use_once`; AIAIC answers her district and taluka, each with where it came from, for her to check.
  - `POST /places/locate/consent` (`keepPlaceOnPhone`, `endPlaceOnPhone`): a guest's yes to keeping her place only on
    this phone, recorded before her phone writes it, and its end (`withdraw: true`).
  - `PUT`, `GET` and `DELETE /farmer/me/location` (`keepMyLocation`, `readMyLocation`, `forgetMyLocation`; signed in,
    as her): her place kept with her account, read with her location agreements (her point is not carried to the
    page), and forgotten.
  - `POST /transport/estimate` with a `start` (`getTransportEstimate`): her trip measured from her location; with no
    start her server asks AIAIC's `GET /transport/estimate` as before. `getStorageVerdict` (`POST /storage/verdict`) and
    `getNearbyMandis` (`POST /transport/nearby-mandis`) take a start in their body the same way, and with none ask
    AIAIC's GET as before; no page of hers sends them a start.
  - On the plant service, the button's crop step: `GET {PLANT_BASE_URL}/status?only=button_crop` (`getButtonCrop`; the
    switch is AIAIC's `AIAIC_PLANT_BUTTON_CROP`) and `POST {PLANT_BASE_URL}/analyze` with `mode=one`, `checks=crop`,
    `from_button=true` and `crops_listed` (`checkButtonCrop`).
- **What an http address means (RC-32).** Her server sends a call that carries her point or a start, or reads her kept
  place (`POST /places/locate`, each POST with a `start`, `PUT` and `GET /farmer/me/location`), only while it may send
  her sign-in to `AIAIC_BASE_URL` (`signInAllowed`: https anywhere; plain http only to this machine or a private
  address). Otherwise nothing is sent: her server says the status is off by itself (`why_not:
  aiaic_location_needs_https`), so no location button is drawn and every form is as before, and a call that would carry
  her location is refused by name, `aiaic_location_needs_https` ("Your location was not sent: this app reaches AIAIC
  over an address that is not protected. Choose your place from the lists."). Under the deploy files' default address
  (`http://163.128.209.18:8017`, in `cicd.yml` and `docker-compose.production.template.yml`) her server sends none of
  them, and no location button is drawn. A browser also gives a location only to a secure page: on an http page of
  Annapoorna the button is not drawn.
  **The owner's items:** Annapoorna served at an https address; `AIAIC_BASE_URL` set to an https (or a private)
  address of AIAIC; and `AIAIC_FARMER_APP_KEY` set to the same value on both servers (it travels only to an https or a
  private address). While AIAIC's server holds that key, it believes this server's `X-AIAIC-Guest` only from a call
  that carries the same key: if this server does not send it, a guest's press is refused by AIAIC (`device_id_needed`:
  her place's row then says the place service is not available now, and the form is as before); a signed-in farmer's
  press is named by her sign-in.
- **The button**, "Start from a photo and my location" (`StartFromPhoto.tsx`), first among her ask form's fields
  (`/ask`), drawn only while AIAIC's status says on and the page is secure. On every press, one step at a time:
  1. **the photo** (camera, gallery, or one dropped on the box), asked only while AIAIC's plant status says
     `button_crop` is on (read at her press); or "Go on without a photo";
  2. **her place**: AIAIC's notice (`LocationNotice.tsx`), layer 1 with layer 2 behind its link "What happens to my
     location, your rights and how to complain", in AIAIC's words with only the slots it names for this app filled
     (the operator and the grievance officer from `src/lib/business.ts`, the privacy page as a link: a notice naming
     any other slot is treated as one that did not load, so `{{` is never shown); in Marathi and Hindi the translation
     line under each title with "Read it in English"; the notice's version shown small. "Use my location" is drawn only
     once the notice and its version have loaded, and only it asks the browser: once, for its mildest reading
     (`enableHighAccuracy: false`, within 15 s, a reading up to 5 minutes old), never again by itself. Then
     `POST /places/locate` and the confirm step: each reading said for what it is (AIAIC's notes in her language, where
     each choice came from), nothing used until she presses "Use this place", and there layer 3's box "Keep my
     location", unticked (her account's words signed in, this phone's for a guest), drawn only while AIAIC's status
     says `keep_enabled: true` (AIAIC's `AIAIC_LOCATION_KEEP`);
  3. **the crop**, checked against her confirmed district's crop list (with no list when her place was not found, so
     AIAIC fills nothing), "Correct" doing only what AIAIC's `photo_first.correct` says; or another crop from the list;
     or "I will choose myself". AIAIC's produce line (`photo_first.produce_line`: the check was measured on photos of
     growing plants, not of harvested produce) is drawn on its answer whenever AIAIC sends it, so beside every crop
     the button names (with fill, ask and suggest; AIAIC sends none with leave);
  4. **the indicator**: Crop and Place, each found, not found (its reason, in words that never blame her) or skipped,
     each with a mark and a word;
  5. **the form**, filled through its own setters with what she confirmed; a part not found is left empty, with one
     line at its field and the focus on the first empty field.

  "Back to the form" closes it at any step with the form as it was; nothing is tried again by itself; AIAIC's crisis
  answer to her photo is its card, first and alone. A refusal of `POST /places/locate` is said by her place's row in
  her words (her location not sent, under RC-32; a point her phone could not tell; otherwise the place service not
  available now); a `notice_changed` answer shows AIAIC's new notice for her next press. The point she confirmed is
  held in that tab's memory only (never on her phone without her yes to keep it), for the trips of the advice it was
  found for: her form gives it to the advice it asks when that advice is for the place she confirmed, and only that
  advice's pages (`/result` and `/advice/<service>`, for the same state, district and crop) start their trips from
  it. It is let go when she leaves those pages (another advice, her form again, her sale, any other page), when she
  leaves her form without asking, when her form asks for a place she chose by hand, and at "Back to the form", "Try
  again" and each new press (`my-location.ts`; the app's root watches the page: `HeldPointScope` in
  `routes/__root.tsx`). Her sale's and her orders' trips never start from it.
- **Her kept place** (`KeptPlace.tsx`). Signed in: kept with her account (`PUT /farmer/me/location`) only when she ticks
  the box and confirms, and shown under her name at the top (the account menu, `AccountChip.tsx`) with the day it was
  kept, "Forget my location" and every location agreement AIAIC recorded for her (RC-15). With none kept, or one whose
  notice changed, the menu tells her to press the button and tick the keep box only while both can be drawn there
  (AIAIC's status on, its keep on, a secure page); otherwise it says only that none is kept, or that the kept place is
  not used until she agrees again (with Forget). A guest: kept only on this
  phone (`aiaic.location` in its storage: her point as AIAIC rounded it, her state, district and taluka, the notice's
  version, and India's days it was kept and last used), written only after AIAIC recorded her yes, never sent to be
  stored (each use sends it as her point, with the purpose `keep_phone`), and shown on the Help tab with "Forget my
  location". A copy unused for longer than AIAIC's `kept_days` (365 when AIAIC names none), counted from its last use,
  goes at every start of the app whoever is signed in (`SweepPhonePlace`, in `routes/__root.tsx`); with nobody signed
  in, her phone's agreement is ended at AIAIC too. "Forget my location" stands beside every use of her kept place (the
  account menu, Help, and her trip's card when its trip starts from it): signed in, `DELETE /farmer/me/location`; a
  guest's, the copy goes from the phone and her phone's agreement is ended at AIAIC. Signing out and erasing her
  account forget the phone's copy (ending its agreement) and her searches; Help's "Forget this phone's questions"
  forgets the copy (a guest keeps no searches: see below; AIAIC then ends the phone's location agreements itself, so no withdrawal is
  sent).
- **Her trips from her location** (`TransportCostCard.tsx`, `TripStart.tsx`). Her trip's estimate starts from the point
  she confirmed with the button, on a card of the advice it was given to (held in that tab only: see the button
  above), else from her kept place (signed in, her
  account's, sent as `{kind: "kept"}`; a guest, this phone's copy, sent as her point with the purpose `keep_phone` and
  the notice's version she agreed to), each only for the district (and the taluka, when the card names one) it was
  matched to; none while AIAIC's status says off, and never a kept place whose notice changed. The card then says
  "From this phone's location (...)" or "From your kept place (...)" with Change (which gives the district box back)
  in place of the district box; AIAIC's note says what the trip was measured from (each note code has its words in
  English, Marathi and Hindi, and the trade suite's A10 holds every recorded note to them); "Forget my location" stands
  beside a start from her kept place. A start AIAIC refuses is let go and the trip measured from her district as
  before, said in one line (a trip too short to measure is said as that); a phone's copy refused under a changed notice
  goes from her phone (no withdrawal sent), and AIAIC's new notice and the keep box are shown on the card. Every other
  start is worded as before.
- **Her searches into her sale** (`aiaic.searches` in `src/lib/farm-storage.ts`, `routes/result.tsx`,
  `AiaicSellForm.tsx`). When her answer page (`/result`) shows an advice for a crop and district, her phone keeps it as
  the lists hold it: whose (her account's mark, never her username; a guest's is never kept), the crop, district, taluka
  and state, and India's day; never a moment, never her point, never on a crisis; her last 10 within 30 days, read
  again on every load. Her answer page offers "Sell this crop" (to `/listing/new` with the crop and district the lists
  hold; never on a crisis). Her sale's page, opened with nothing named in its address and no unfinished sale of hers
  kept, offers "From your searches" (hers only, newest first, each named by AIAIC's names in her language) above
  "Start from scratch" (the form as it opens today) and "Forget my searches"; a search chosen fills the state, district
  and crop through the form's own rules (`startDistrict`; the crop taken once her district's list holds it) and goes on
  to the first step still to answer. A guest's searches are kept nowhere (the owner's default of 14 Dec 2026, data
  minimisation; push 3's audit, AUD-12): none while nobody is signed in, as her sale's page needs her account, and one a
  guest's phone kept before goes at its next read; her privacy page says so.
- **A dropped photo** (`PhotoPick.tsx`, her only photo input: the plant check, photo-first and the button's photo
  step). Her camera and gallery buttons stand in one drop zone ("Or drop a photo here" on a wider screen). It takes the
  first file dropped, only when it is a JPEG, PNG or WebP (the same list as the file boxes' `accept`), and refuses any
  other by its name, never sent. Every photo is made smaller on her phone as before (`src/lib/photo-shrink.ts`).
- **Her privacy page** (`src/content/policies/privacy.md`): AIAIC's location notice v2, part C, word for word (the
  section "Your location" before "Help questions", the Maps line, and its lines in the storage and transport item, the
  device list, the sharing list and her rights); then how to ask (the username she signs in with, or the app's own
  presses on a phone without an account), the grievance officer's answer within one month, and naming a person to use
  her rights; and, in the device list, the searches her phone keeps. Its day, `PAGE_UPDATED.privacy` in
  `src/lib/business.ts`, is 14 December 2026, the Indian day of the change; the suites pin it (the contact suite's C13,
  the her-trip suite's P1 and P2, the plant suite's P16, the trade suite's A77), so a push on another day moves it and
  its pins together. The location suite's L21 holds the page to those words.
- **Its tests.** `tests/aiaic_location_suite.ts` (L1 to L21) replays AIAIC's location answers,
  `tests/fixtures/aiaic/location_*.sample.json`: SYNTHETIC samples made by AIAIC's real app in process with no live
  call (AIAIC's `engine/tests/location_samples_kit.py`), never shown to a farmer and never a measurement.
  `location_recording_manifest.sample.json` names the AIAIC commit they came from and each file's sha256, and the
  storage suite's S45 holds every file to it. The suite's server half answers from a stand-in on this machine, and
  the browser's location is a stand-in too: nothing leaves the machine (no maps service, no AIAIC). The step kit,
  today, sell kit, trade and her-trip suites hold the rest (every key in each language, the real ask page, her sale's
  searches, every new note code in English, Marathi and Hindi). Never run `tests/verify_live_api.ts`: it posts to
  AIAIC's live server.
