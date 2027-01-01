/**
 * The words of the screens that read AIAIC's sale, payment and transport routes, in English, Marathi and Hindi.
 *
 * Merged into the app's dictionaries (`i18n.tsx`). The Marathi and Hindi carry no English word: names (AIAIC,
 * Cashfree, Geoapify, OpenStreetMap, MSRTC), short codes people read on their bank's messages (IFSC, UPI) and numbers
 * excepted. Many lines are AIAIC's own app's words for the same thing; every Marathi and Hindi line still needs a native
 * reader before a real farmer reads it.
 *
 * THE PAYMENTS PROVIDER IS NAMED ONLY AS AIAIC NAMES IT (Cashfree, AIAIC's one provider since 15 Nov 2026, D-294): a
 * `{provider}` line is filled from AIAIC's own name for it (`providerKey`); its `_any` twin says the same without a name,
 * for any other value AIAIC sends (this app holds no value of the earlier provider since 29 Nov 2026: lane A2b, item 6);
 * and a line about a fact AIAIC names no provider for names none.
 *
 * `aiaic.farmer.money.direct.*` word AIAIC's own keys for people's word of a payment made outside AIAIC (`say.key` in its
 * answers): said as people's word, never as a fact AIAIC saw. Her money AIAIC collects and then sends (`aiaic.money.*`,
 * `aiaic.dest.*`) is said by its own steps: "sent" is never "received", and nothing asks her to pay anything back.
 */

type Dict = Record<string, string>;

export const AIAIC_EN: Dict = {
  "aiaic.kit.why": "Why?",
  "aiaic.face.sure": "How sure: {band}",
  "aiaic.face.other_warnings": "Read {n} warnings of the other answers before you act",
  "aiaic.face.other_warnings.one": "Read {n} warning of the other answers before you act",
  // 28 Oct 2026: talukas, ways, the offer weighed, her money from AIAIC, her own sign-in to sell
  "aiaic.taluka.label": "Your taluka (for distance)",
  "aiaic.taluka.whole_district": "Whole district",
  "aiaic.taluka.help":
    "Distance and transport start from your taluka's main town; the advice stays for your district.",
  "aiaic.ways.title": "Your ways to move it",
  "aiaic.ways.cheapest": "Cheapest",
  "aiaic.ways.per_q": "{range} a quintal",
  "aiaic.ways.alone": "Hire a vehicle alone",
  "aiaic.ways.alone_tip": "Your load fills {pct}% of it.",
  "aiaic.ways.shared": "Share a vehicle",
  "aiaic.ways.shared_tip":
    "Your share by weight when other farmers' produce fills the vehicle: join a group sale, or ask AIAIC to put your lot with others.",
  "aiaic.ways.when_half": "If half full: {range}",
  "aiaic.ways.buyer_collects": "The buyer collects",
  "aiaic.ways.buyer_collects_tip":
    "The buyer's vehicle collects at your farm or village: no trip for you to pay.",
  "aiaic.ways.aiaic": "AIAIC arranges it (on request)",
  "aiaic.ways.aiaic_tip":
    "Ask AIAIC on your sale's page when its order says you deliver: a transporter AIAIC works with, at a price AIAIC confirms before you pay. The shared price holds only when other lots go the same way on the same day.",
  "aiaic.ways.aiaic_tip_sale":
    "A vehicle of your own, with a transporter AIAIC works with, at a price AIAIC confirms before you pay.",
  "aiaic.compare.button": "Compare with the mandi",
  "aiaic.compare.hide": "Hide the comparison",
  "aiaic.compare.reading": "Working it out…",
  "aiaic.compare.verdict.offer_more":
    "After your trip, this offer gives you {low} – {high} a quintal MORE than the best mandi near you.",
  "aiaic.compare.verdict.mandi_more":
    "After your trip, the best mandi near you gives {low} – {high} a quintal more than this offer.",
  "aiaic.compare.verdict.about_the_same":
    "After your trip, about the same as the best mandi near you.",
  "aiaic.compare.verdict.trip_not_measured":
    "Your trip for this offer is not measured: compare knowing that.",
  "aiaic.compare.verdict.no_mandi_price":
    "No mandi near you reported this crop recently: nothing to compare with.",
  "aiaic.compare.verdict.prices_too_old":
    "The newest mandi prices near you are {days} days old: too old to compare. Ask the mandi for its current rate.",
  "aiaic.compare.offer": "This offer, in your hand",
  "aiaic.compare.mandi": "The best mandi near you",
  "aiaic.compare.per_q": "a quintal, after your trip",
  "aiaic.compare.modal": "Mandi price {rs} ({day})",
  "aiaic.compare.trip.buyer_collects": "The buyer collects: no trip for you.",
  "aiaic.compare.trip.she_delivers": "You deliver: {km} km.",
  "aiaic.compare.trip.not_measured": "Your trip for this offer is not measured.",
  "aiaic.compare.saved": "The buyer collecting saves you a {km} km trip.",
  "aiaic.compare.saved_least":
    "The buyer collecting saves you a trip from your farm (not measured).",
  "aiaic.compare.mandi_least":
    "Your trip there from your farm is not known: only the least a trip costs is counted.",
  "aiaic.compare.commission": "AIAIC's commission you pay: {rs} a quintal",
  "aiaic.compare.commission_gst": "AIAIC's commission and GST on it you pay: {rs} a quintal",
  "aiaic.compare.verdict.depends_on_sharing":
    "It depends on sharing a vehicle: hiring one alone and sharing one give different answers for your load. Both are below.",
  "aiaic.compare.alone.offer_more":
    "Hiring a vehicle alone: this offer leaves you {low} – {high} a quintal more.",
  "aiaic.compare.alone.mandi_more":
    "Hiring a vehicle alone: the best mandi leaves you {low} – {high} a quintal more.",
  "aiaic.compare.alone.about_the_same": "Hiring a vehicle alone: about the same.",
  "aiaic.compare.shared.offer_more":
    "Sharing a vehicle: this offer leaves you {low} – {high} a quintal more.",
  "aiaic.compare.shared.mandi_more":
    "Sharing a vehicle: the best mandi leaves you {low} – {high} a quintal more.",
  "aiaic.compare.shared.about_the_same": "Sharing a vehicle: about the same.",
  "aiaic.compare.assumes_alone": "Worked out as if you hire a vehicle alone.",
  "aiaic.compare.if_shared": "If your lot goes with others: {v} a quintal",
  "aiaic.compare.trip.least_fare_only":
    "Your trip from your farm is not known (start and end are one place): only the least a trip costs is counted.",
  "aiaic.compare.for_her.offer": "For your {q} quintals, the offer leaves you {v} more.",
  "aiaic.compare.for_her.mandi": "For your {q} quintals, the best mandi leaves you {v} more.",
  "aiaic.ways.aiaic_shared": "If other lots go the same way that day: {range}",
  "aiaic.compare.notes":
    "Mandi charges and loading are not counted; a mandi's price is the day's reported price, not a promise.",
  "aiaic.money.fixed": "Fixed for this sale once the buyer pays the link.",
  "aiaic.money.now": "As AIAIC's charges stand today; the buyer's link fixes it.",
  "aiaic.money.price": "Your agreed price",
  "aiaic.money.commission": "AIAIC's commission ({pct}%)",
  "aiaic.money.gst": "GST on the commission ({pct}%)",
  "aiaic.money.to_you": "To you",
  "aiaic.money.step.buyer_paid": "The buyer pays",
  "aiaic.money.step.sending": "AIAIC sends your money",
  "aiaic.money.step.reached": "It reaches your bank",
  "aiaic.money.status.requesting": "Sending {rs}…",
  "aiaic.money.status.queued":
    "AIAIC has asked for {rs} to be sent to you: it has not reached you yet.",
  "aiaic.money.status.pending": "{rs} is waiting for a confirmation: it has not reached you yet.",
  "aiaic.money.status.processing": "{rs} is on its way to you.",
  "aiaic.money.status.processed": "{rs} reached your bank.",
  "aiaic.money.status.reversed":
    "{rs} came back to AIAIC: it is not in your bank. This is on the AIAIC team's list.",
  "aiaic.money.status.failed": "Sending {rs} did not go through. This is on the AIAIC team's list.",
  "aiaic.money.status.rejected":
    "Sending {rs} did not go through. This is on the AIAIC team's list.",
  "aiaic.money.status.cancelled": "Sending {rs} was stopped.",
  "aiaic.money.status.no_answer": "AIAIC is checking whether {rs} was sent.",
  "aiaic.money.status.recorded": "AIAIC's team says it sent {rs} by bank transfer.",
  "aiaic.money.status.other": "There is news about the money for your sale: open it to see.",
  "aiaic.dest.title": "Where should AIAIC send your money?",
  "aiaic.dest.kind.upi_id": "UPI ID",
  "aiaic.dest.kind.bank_account": "Bank account",
  "aiaic.dest.upi": "Your UPI ID (like name@bank)",
  "aiaic.dest.upi_one_lakh":
    "Your amount is ₹1,00,000 or more: a UPI ID cannot receive it in one payment. Give a bank account instead.",
  "aiaic.dest.name": "Name as in the bank",
  "aiaic.dest.name_rule": "English letters (A-Z) and spaces only, as printed on your passbook.",
  "aiaic.dest.account": "Account number",
  "aiaic.dest.ifsc": "IFSC (11 letters and numbers)",
  "aiaic.dest.agree": "I have read the notice above and I agree.",
  "aiaic.dest.save": "Save where my money goes",
  "aiaic.dest.step.details": "Your UPI ID or bank account",
  "aiaic.dest.step.notice": "AIAIC's notice",
  "aiaic.dest.step.check": "Check, then save",
  "aiaic.dest.no_notice":
    "AIAIC's notice did not reach this page, so nothing can be saved here. Open this page again.",
  "aiaic.dest.change": "Change",
  "aiaic.dest.remove": "Remove",
  "aiaic.dest.remove_ask":
    "Remove your UPI ID or bank account from AIAIC and {provider}? AIAIC sends nothing new to it after this.",
  "aiaic.dest.remove_ask_any":
    "Remove your UPI ID or bank account from AIAIC? AIAIC sends nothing new to it after this.",
  "aiaic.dest.remove_yes": "Yes, remove them",
  "aiaic.dest.keep": "Keep them",
  "aiaic.dest.removed": "Removed. {provider} has deleted them.",
  "aiaic.dest.removed_any": "Removed. The payment company has deleted them.",
  "aiaic.dest.removed_pending":
    "Removed here. A person from AIAIC will finish deleting them at {provider}.",
  "aiaic.dest.removed_pending_any":
    "Removed here. A person from AIAIC will finish removing them at the payment company.",
  "aiaic.money.test": "Test only: no real money moved.",
  "aiaic.problem.sign_in_to_sell":
    "Sign in to sell: your sale and your money are yours, so selling needs your own account. Once you sign in, news of your offers and sales (a new offer, more time to answer, each step) shows at the top of every page.",
  "aiaic.sign_in_to_sell.go": "Sign in",
  "aiaic.refused.upi_id_not_valid": "A UPI ID looks like name@bank.",
  "aiaic.refused.account_name_not_valid": "Write the name as the bank holds it.",
  "aiaic.refused.account_name_letters_only":
    "Write the name in English letters and spaces only, as on your bank account.",
  "aiaic.refused.ifsc_not_valid": "An IFSC has 11 letters and numbers.",
  "aiaic.refused.account_number_not_valid": "Check the account number.",
  "aiaic.refused.destination_kind_not_valid": "Choose a UPI ID or a bank account.",
  "aiaic.refused.destination_exists":
    "Your details are already given: press Change to replace them.",
  "aiaic.refused.test_keys_rehearsal_farmers_only":
    "This system is in test mode: real payment details are not taken here.",
  "aiaic.refused.live_keys_no_rehearsal":
    "This is a practice account: real payment details are not taken for it.",
  "aiaic.refused.cashfree_payouts_not_configured":
    "AIAIC cannot take payment details here yet: the team will ask you when it can.",
  "aiaic.refused.cashfree_live_not_approved":
    "AIAIC cannot take payment details here yet: the team will ask you when it can.",
  "aiaic.refused.cashfree_refused":
    "Cashfree did not accept these details: check them and try again.",
  "aiaic.refused.cashfree_no_answer": "Cashfree did not answer: try again in a little while.",
  "aiaic.refused.cashfree_ip_not_allowlisted":
    "Cashfree did not accept AIAIC's server just now (a setting AIAIC's team must change): your details were not taken. Try again later.",
  "aiaic.refused.cashfree_details_already_registered":
    "Cashfree already holds these details under another AIAIC record: nothing new was made. Ask a person from AIAIC to check it.",
  "aiaic.refused.destination_being_made":
    "Your details are being given right now: try again in a minute.",
  "aiaic.refused.destination_ended_while_asked":
    "Your details were removed while they were being given: they stay removed.",
  "aiaic.refused.no_destination": "No UPI ID or bank account of yours is held.",
  "aiaic.refused.taluka_not_known": "Choose your taluka from the list.",
  // a group sale and her sale's journey (AIAIC sections 25 and 27, 27 Oct 2026)
  "aiaic.refused.pool_full":
    "The buyer now needs less than this offer: it can no longer be accepted. AIAIC's team may ask you for a smaller quantity.",
  "aiaic.refused.pool_closed": "The group sale was closed: this offer can no longer be accepted.",
  "aiaic.refused.pool_filled":
    "Other farmers filled the buyer's request first: this offer can no longer be accepted.",
  "aiaic.refused.pool_resized": "The group sale asked you for another quantity: see its new offer.",
  "aiaic.group.chip": "Group sale",
  "aiaic.group.status.closed": "Finalized",
  "aiaic.group.status.cancelled": "Called off",
  "aiaic.group.title": "A buyer wants {qty} of {crop}, from many farmers together",
  "aiaic.group.joined": "Joined so far: {joined} from {farmers} farmers · still wanted: {left}",
  "aiaic.group.where": "Hand over at: {place}, {district}",
  "aiaic.group.when": "Collection day: {day}",
  "aiaic.group.pay_not_said": "The buyer has not said how fast it pays.",
  "aiaic.group.pay_same_day": "The buyer says it pays the same day.",
  "aiaic.group.pay_within": "The buyer says it pays within {days} days of delivery.",
  "aiaic.group.buyer_price": "The buyer's price",
  "aiaic.group.yours": "Your lot: {qty}, {amount} in all",
  "aiaic.group.mandi_title": "Your district's mandi price",
  "aiaic.group.mandi_line": "{low} to {high} on {day} ({source})",
  "aiaic.group.mandi_none":
    "No mandi of your district reported this crop recently enough to show here.",
  "aiaic.group.mandi_middle": "the middle of {n} mandis that reported",
  "aiaic.group.note":
    "You decide for your own lot: say yes or no. Joining makes your own sale, paid to you. Your cost to bring the lot to the collection point is not in the buyer's price.",
  "aiaic.group.near_title": "Group sales near you",
  "aiaic.group.near_how":
    "To join, list your produce of that crop: AIAIC's team can then invite your lot, and you say yes or no to its offer.",
  "aiaic.group.near_line": "Still wanted: {left} of {target} · hand over at {place}, {district}",
  "aiaic.group.km": "about {km} km away",
  "aiaic.group.near_list": "List my {crop}",
  "aiaic.journey.title": "Your sale, step by step",
  "aiaic.journey.agreed": "Sale agreed",
  "aiaic.journey.stage.aggregation": "Collected",
  "aiaic.journey.stage.quality_grading": "Graded",
  "aiaic.journey.stage.storage": "Stored",
  "aiaic.journey.stage.processing": "Processed",
  "aiaic.journey.stage.pickup": "Picked up",
  "aiaic.journey.stage.in_transit": "On the road",
  "aiaic.journey.stage.delivered": "Delivered",
  "aiaic.journey.stage.delivery_exception": "A problem on delivery",
  "aiaic.journey.stage.reconciliation": "Quantities settled",
  "aiaic.journey.status.pending": "waiting",
  "aiaic.journey.status.failed": "not done",
  // the Crowe round's T2B-09 (lane A3, 3 Dec 2026): a step AIAIC's team marked as recorded in error, and why
  "aiaic.journey.status.corrected": "recorded in error: AIAIC's team corrected it",
  "aiaic.journey.status.other": "as AIAIC recorded it",
  "aiaic.step.correction.wrong_order": "it was recorded on the wrong sale",
  "aiaic.step.correction.did_not_happen": "it did not happen",
  "aiaic.step.correction.wrong_stage": "another step was meant",
  "aiaic.journey.practice": "practice",
  "aiaic.journey.none_yet": "No step after the agreement is recorded yet.",
  "aiaic.journey.f.collection_point": "at {v}",
  "aiaic.journey.f.quantity_q": "{v}",
  "aiaic.journey.f.grade": "grade {v}",
  "aiaic.journey.f.weight_q": "{v} weighed",
  "aiaic.journey.f.rejected_q": "{v} not taken",
  "aiaic.journey.f.sampled": "a sample was tested",
  "aiaic.journey.f.tested_on": "tested on {v}",
  "aiaic.journey.f.tested_at_apmc": "tested at {v}",
  "aiaic.journey.f.facility": "at {v}",
  "aiaic.journey.f.stored_from": "from {v}",
  "aiaic.journey.f.stored_to": "until {v}",
  "aiaic.journey.f.process": "{v}",
  "aiaic.journey.f.input_q": "{v} went in",
  "aiaic.journey.f.output_q": "{v} came out",
  "aiaic.journey.f.expected_on": "expected on {v}",
  "aiaic.journey.f.received_q": "{v} received",
  "aiaic.journey.f.delivered_q": "{v} delivered",
  "aiaic.journey.f.accepted_q": "{v} accepted",
  "aiaic.journey.f.loss": "{v} lost in processing ({pct}%)",
  "aiaic.journey.facility_kind.warehouse": "a warehouse",
  "aiaic.journey.facility_kind.cold_storage": "a cold store",
  "aiaic.journey.facility_kind.farm_store": "a farm store",
  "aiaic.journey.facility_kind.other": "another store",
  "aiaic.journey.kind.delay": "a delay",
  "aiaic.journey.kind.damage": "damage",
  "aiaic.journey.kind.shortage": "a shortage",
  "aiaic.journey.kind.quality_rejection": "rejected for quality",
  "aiaic.journey.kind.dispute": "a dispute",
  "aiaic.journey.kind.other": "another problem",
  "aiaic.chip.practice": "Practice",
  "aiaic.chip.test": "TEST",
  "aiaic.chip.local": "Demo store",
  "aiaic.local.line": "Sales here are kept in this app's own demo store, not in AIAIC.",
  "aiaic.practice.tip": "A practice account: no real money, no real produce.",
  "aiaic.loading": "Reading from AIAIC…",
  "aiaic.retry": "Try again",
  "aiaic.refresh": "Check for new offers",
  "aiaic.not_refreshed": "Could not refresh just now: this is what AIAIC said last.",
  "aiaic.back": "Back",
  "aiaic.choose": "Choose…",
  // AIAIC's analysis on Get my advice (its farmer app's words: kit/CropSignals, kit/PriceBrief, kit/ActionCard)
  "aiaic.signals.title": "{crop} in {district}: what we hold about this crop here",
  "aiaic.signals.more": "More about this crop ({n})",
  "aiaic.signals.less": "Show less",
  "aiaic.signals.caution": "Caution:",
  "aiaic.signals.none_held": "Nothing more is held about this crop here.",
  "aiaic.signals.not_offered":
    "This crop is not on this district's list, so nothing is held about it here.",
  "aiaic.read.failed": "Could not load. {why}",
  "aiaic.read.part": "This part is not available just now. The rest of the app still works.",
  "aiaic.read.timeout": "The answer did not come in time. Please try again.",
  "aiaic.price.title": "{crop}: this district's price, last {days} days",
  "aiaic.price.key_line": "The district's price (the middle of its mandis' prices)",
  "aiaic.price.key_band": "Usual range for the month, {years}",
  "aiaic.price.gaps": "A break in the line is a day with no price.",
  "aiaic.price.days": "{n} of {of} days with a price",
  "aiaic.price.newest": "newest {day} ({n} days old)",
  "aiaic.price.newest.one": "newest {day} ({n} day old)",
  "aiaic.price.failed": "This district's stored prices could not be read. {why}",
  "aiaic.compare.source": "Source: {name}, {date}",
  "aiaic.compare.source_text": "Source: {text}",
  "aiaic.src.agmarknet_daily_prices": "Agmarknet mandi prices",

  // lane AN, item 1 (27 Nov 2026): a built server without AIAIC's farmer settings, where the demo store was
  "aiaic.problem.aiaic_not_connected": "This app is not connected to AIAIC's sale service.",
  "aiaic.problem.aiaic_setting_missing":
    "AIAIC is not fully set up on this server: {setting} is missing.",
  "aiaic.problem.aiaic_sign_in_needs_https":
    "AIAIC's address must start with https before this app signs in ({setting}).",
  "aiaic.problem.aiaic_sign_in_refused": "AIAIC did not accept this server's sign-in ({setting}).",
  "aiaic.problem.aiaic_sign_in_locked":
    "AIAIC paused sign-ins after failed tries. Try again in a few minutes.",
  "aiaic.problem.aiaic_account_not_a_farmer":
    "The AIAIC account set on this server is not a farmer's account.",
  "aiaic.problem.aiaic_account_not_practice":
    "The AIAIC account set on this server is a real farmer's. A guest's selling screens use only AIAIC's practice account.",
  "aiaic.problem.aiaic_unavailable": "AIAIC is not answering right now. Nothing was changed.",
  // lane A4 (A4-UNAVAILABLE): a press whose answer did not come back: AIAIC may have taken it, so nothing is claimed
  "aiaic.problem.aiaic_answer_lost":
    "AIAIC's answer did not come back, so it is not known whether this reached AIAIC. Look at this page again before you press again.",
  // the Crowe round's T2-ANN-02 and T1-12 D6 (lane A3, 3 Dec 2026): a press this phone could not send, what stays on the
  // page, and a person to call
  "aiaic.problem.phone_offline":
    "This phone has no network right now. Press again when the network is back.",
  "aiaic.problem.kept": "Your answers on this page are kept.",
  "aiaic.problem.person": "Need a person? Call our support: {phone}",
  // lane AN, item 4 (27 Nov 2026): a call past its time limit (AIAIC may have taken a write it did not answer)
  "aiaic.problem.aiaic_timed_out": "AIAIC took too long to answer. Try again in a moment.",
  "aiaic.problem.aiaic_answer_unreadable": "AIAIC's answer could not be read. Try again.",
  "aiaic.problem.aiaic_busy": "Too many requests from here just now. Wait a minute and try again.",
  "aiaic.problem.aiaic_server_busy":
    "The server is busy with other people’s requests just now, so this one was not started. Try again in a moment.",
  // push 4b (25 Oct 2026): her account, the Help tab, and the refusals they meet
  "nav.help": "Help",
  "aiaic.problem.aiaic_signed_out": "You were signed out. Sign in again to see your own sales.",
  "aiaic.account.sign_in": "Sign in",
  "aiaic.account.sign_out": "Sign out",
  "aiaic.account.guest": "Guest",
  "aiaic.account.signed_in_as": "Signed in as {name}",
  "aiaic.account.signed_out_note":
    "You were signed out on this phone. Sign in again to use your account.",
  "aiaic.account.title_signin": "Sign in",
  "aiaic.account.intro_signin": "You can also go on as a guest: the advice is the same.",
  "aiaic.account.title_register": "Register",
  "aiaic.account.intro_register": "AIAIC's team approves each registration.",
  "aiaic.account.username": "Username",
  "aiaic.account.username_hint": "3 to 64 letters or numbers, no spaces (. _ - allowed)",
  "aiaic.account.password": "Password",
  "aiaic.account.password_hint": "At least 8 characters",
  "aiaic.account.password_again": "Password again",
  "aiaic.account.show_password": "Show the password",
  "aiaic.account.hide_password": "Hide the password",
  "aiaic.account.name": "Your name (if you want)",
  "aiaic.account.state": "Your state",
  "aiaic.account.district": "Your district",
  "aiaic.account.choose_district": "Choose your district",
  "aiaic.account.notice_title": "What registering keeps",
  "aiaic.account.notice":
    "AIAIC keeps your username, your password (only in a scrambled form), your name if you give it, your state, district and language. Under your account it also keeps what you ask in this app, the storage and transport cards you look at, your help questions and your sales. AIAIC's team (its admins and reviewers) sees these together in one record, approves registrations, answers your questions and may check advice for you from its dashboard. They are kept until you erase your account: in the app (your name at the top, then Erase my account) or by writing to the grievance officer named on the Contact page, who also hears complaints. Where AIAIC has set a retention period, its team may also remove records older than that. You may also complain to the Data Protection Board of India.",
  "aiaic.account.agree": "I have read this and I agree",
  "aiaic.account.submit_register": "Register",
  "aiaic.account.submit_signin": "Sign in",
  "aiaic.account.no_account": "No account yet?",
  "aiaic.account.have_account": "Already registered?",
  "aiaic.account.as_guest": "Go on as a guest",
  "aiaic.account.busy": "Please wait…",
  "aiaic.account.kept":
    "What you typed here is kept until you close this page. Your password is never kept: type it again.",
  "aiaic.account.registered_title": "Registration sent",
  "aiaic.account.registered":
    "Your registration is waiting for AIAIC's team to approve it. You can sign in once it is approved.",
  "aiaic.account.awaiting_title": "Waiting for approval",
  "aiaic.account.awaiting":
    "Your registration is still waiting for AIAIC's team. Please try again later.",
  "aiaic.account.rejected_title": "Registration not approved",
  "aiaic.account.rejected": "Your registration was not approved.",
  "aiaic.account.rejected_reason": "The reason given: {reason}",
  "aiaic.account.register_again": "Register again",
  "aiaic.account.approved_notice": "Your registration is approved. Welcome!",
  "aiaic.account.reply_notice": "AIAIC's team answered your question.",
  "aiaic.account.open": "Open",
  "aiaic.account.dismiss": "OK",
  "aiaic.account.code.wrong_credentials": "The username or the password is not right.",
  "aiaic.account.code.too_many_tries": "Too many tries. Please wait a few minutes and try again.",
  "aiaic.account.code.not_a_farmer": "This app is for farmers: this account is not a farmer's.",
  "aiaic.account.code.invalid_username":
    "The username must be 3 to 64 letters or numbers, with no spaces (. _ - allowed).",
  "aiaic.account.code.password_too_short": "The password must have at least 8 characters.",
  "aiaic.account.code.password_too_long": "The password is too long.",
  "aiaic.account.code.password_mismatch": "The two passwords are not the same.",
  "aiaic.account.code.name_too_long": "The name is too long (at most 80 letters).",
  "aiaic.account.code.place_not_held": "Choose your district from the list.",
  "aiaic.account.code.username_taken": "This username is taken. Please choose another.",
  "aiaic.account.code.consent_required": "Please read the notice and agree to it.",
  "aiaic.account.code.notice_changed":
    "The notice has changed. Please open the app again and agree to it.",
  "aiaic.account.code.registrations_paused":
    "Registrations are paused for now. Please try again later.",
  "aiaic.account.code.aiaic_unavailable": "AIAIC is not answering right now. Please try again.",
  "aiaic.account.code.phone_offline":
    "This phone has no network right now. What you typed is still here: press again when the network is back.",
  "aiaic.account.code.aiaic_sign_in_needs_https": "Signing in is not available on this server yet.",
  "aiaic.account.code.aiaic_answer_unreadable":
    "AIAIC's answer could not be read. Please try again.",
  "aiaic.account.code.session_not_kept":
    "Your sign-in could not be kept on this phone. Please try again.",
  "aiaic.account.code.not_accepted": "That was not accepted. Please check what you typed.",
  "aiaic.account.code.other": "That did not work. Please try again.",
  "nav.help.title": "Help",
  "aiaic.help.title": "Help",
  "aiaic.help.intro": "Ask AIAIC's team. The team answers here.",
  "aiaic.help.ask": "Ask a question",
  "aiaic.help.topic": "What is it about?",
  "aiaic.help.topic.price": "Price",
  "aiaic.help.topic.storage": "Storage",
  "aiaic.help.topic.transport": "Transport",
  "aiaic.help.topic.sale": "Selling",
  "aiaic.help.topic.payment": "Payment",
  "aiaic.help.topic.crop": "Crop",
  "aiaic.help.topic.app": "The app",
  "aiaic.help.topic.other": "Other",
  "aiaic.help.text": "Your question",
  "aiaic.help.text_hint":
    "In your own words (at most 2000 letters). Please do not write a bank account, Aadhaar or PAN number.",
  "aiaic.help.send": "Send",
  "aiaic.help.sent": "Sent. AIAIC's team will answer here.",
  "aiaic.help.mine": "Your questions",
  "aiaic.help.none": "You have not asked anything yet.",
  "aiaic.help.status.open": "Waiting for an answer",
  "aiaic.help.status.answered": "Answered",
  "aiaic.help.status.closed": "Closed",
  "aiaic.help.team": "AIAIC team",
  "aiaic.help.you": "You",
  "aiaic.help.write_again": "Write again",
  "aiaic.help.back": "All your questions",
  "aiaic.help.guest_note":
    "You are using the app as a guest: AIAIC keeps your questions under this phone's id, not your name, and shows the answers on this phone. AIAIC's team reads them, with what was asked from this phone. Questions you ask after signing in are kept with your account.",
  "aiaic.help.code.sign_in_or_device":
    "This phone could not be recognised. Please open the app again.",
  "aiaic.help.code.farmers_only": "Questions are for farmers' accounts.",
  "aiaic.help.code.query_not_found": "This question was not found.",
  "aiaic.help.crisis_note":
    "Your message was not sent to AIAIC's team and was not kept, so that it stays private. Tele-MANAS (14416) is free, answers at any hour, and its counsellors are trained to help. You can still ask the team about your farm or your sale here.",
  "aiaic.help.back_to_form": "Back to Help",
  "aiaic.help.loading": "Reading your questions…",
  "aiaic.help.code.aiaic_unavailable":
    "The team's service could not be reached just now. Please check your connection and try again.",
  "aiaic.help.code.unavailable":
    "The team's service could not be reached just now. Please check your connection and try again.",
  "aiaic.help.code.busy":
    "Many messages were sent from here in the last hour, so sending is paused for a while. Please try again later.",
  "aiaic.help.code.aiaic_signed_out":
    "You were signed out, so your message was not sent. Please sign in again and send it.",
  "aiaic.help.code.signed_in":
    "You are signed in: your questions are your account's. To remove them, erase your account.",
  "aiaic.help.forget_title": "This phone's questions",
  "aiaic.help.forget_text":
    "Your questions and the team's answers are kept under this phone's id, not your name. You can have them removed.",
  "aiaic.help.forget": "Forget this phone's questions",
  "aiaic.help.forget_confirm":
    "Remove your questions and the team's answers from AIAIC? This cannot be undone.",
  "aiaic.help.forget_yes": "Yes, remove them",
  "aiaic.help.forget_no": "Keep them",
  "aiaic.help.forgotten": "Done. This phone's questions are removed, and the phone has a new id.",
  "aiaic.account.code.busy":
    "Too many tries were made from here in a short time, so this is paused for a while. Please wait (up to an hour) and try again.",
  "aiaic.account.code.password_required": "Please type your password.",
  "aiaic.account.code.not_signed_in": "You are not signed in.",
  "aiaic.account.code.aiaic_signed_out": "You were signed out. Please sign in again.",
  "aiaic.account.notice_privacy": "Read the full Privacy Policy",
  "aiaic.account.rejected_next":
    "You can still use all the advice as a guest. To register again, choose a new username. To ask why, write to AIAIC's team on the Help tab.",
  "aiaic.account.ask_help": "Ask on the Help tab",
  "aiaic.account.erase": "Erase my account",
  "aiaic.account.erase_confirm":
    "Erase your account? Your account, your help questions and the cards you looked at are removed. AIAIC's past answers are kept with no link to you, and your sales stay as records of the sale without your name. This cannot be undone.",
  "aiaic.account.erase_yes": "Yes, erase it",
  "aiaic.account.erase_no": "Cancel",
  "aiaic.account.erased": "Your account is erased.",
  // PUSH 8 (27 Dec 2026): her trading history deleted by herself (AIAIC's `/farmer/trade/history`, contract 17ae): what
  // goes, what stays and why, her money said first; said before she confirms and after
  "aiaic.account.history": "Delete my trading history",
  "aiaic.account.history.confirm": "Delete your trading history?",
  // PUSH 8'S FIX ROUND (P8-7): what happens to her money, said first and in each case (the question is asked only when
  // nothing waits: AIAIC holds none of her money and none is to come); the question shortened, its counts and reason kept
  "aiaic.account.history.money_none":
    "Your money: AIAIC holds none of it and no buyer's payment is still to come, so nothing of it changes.",
  "aiaic.account.history.goes":
    "Will be deleted: your lots for sale: {listings}; the offers on them: {offers}; your name, phone number and taluka.",
  "aiaic.account.history.goes_wpay": "Practice payments to warehouses erased whole: {n}.",
  "aiaic.account.history.stays":
    "Will be kept without your name: your sales: {orders}; your lots still needed for a sale, transport or buyer: {lots}. The law and the buyer need a record of each sale.",
  // a practice account's history (P8-4): erased whole, no law claimed for a rehearsal
  "aiaic.account.history.rehearsal":
    "This is a practice account: your practice sales ({orders}) will be deleted whole, and none is kept.",
  // nothing of a sale of hers is kept (no order, no lot another's record needs): said so, never a kept count of 0
  "aiaic.account.history.stays_none": "No sale of yours needs keeping.",
  "aiaic.account.history.account_stays": "Your account stays: you can still sign in.",
  "aiaic.account.history.yes": "Yes, delete it",
  // HER MONEY FIRST in every wait (builder 2): what happens to her money, then what the wait is for, then nothing deleted
  "aiaic.account.history.waits":
    "Your money is not touched: everything goes on as before. A sale of yours, its money or its transport is not done yet: your history can be deleted once it is done. Nothing was deleted.",
  "aiaic.account.history.nothing": "AIAIC holds no trading history for you.",
  "aiaic.account.history.waits_money":
    "Your money for a sale has not reached you yet: it still comes to you as before.",
  "aiaic.account.history.waits_goes_on": "Your money is not touched: everything goes on as before.",
  "aiaic.account.history.waits_sale": "A sale of yours is not finished yet.",
  // what the wait is for (push 8's fix round, P8-2): a buyer's money still to come; AIAIC holding or sending it
  "aiaic.account.history.waits_paid": "A buyer has not yet paid all of it.",
  "aiaic.account.history.waits_sending": "AIAIC still holds it or is sending it.",
  "aiaic.account.history.waits_trip": "Transport for your lot is still on its way.",
  "aiaic.account.history.waits_then":
    "Your trading history can be deleted once this is done. Nothing was deleted.",
  // THE ANSWER AFTER (builder 2; its money line since push 8's fix round, P8-7: `done_money`): deleted, what happened to
  // her money, what went, what is kept and why, her account staying (`account_stays`): the question's own parts, with
  // AIAIC's counts of what it did
  "aiaic.account.history.done": "Your trading history is deleted.",
  "aiaic.account.history.done_money":
    "Nothing of your money changed: AIAIC held none of it and no buyer's payment was still to come.",
  "aiaic.account.history.done_goes":
    "Deleted: your lots for sale: {listings}; the offers on them: {offers}; your name, phone number and taluka.",
  "aiaic.account.history.done_wpay": "Practice payments to warehouses erased: {n}.",
  "aiaic.account.history.done_kept":
    "Kept without your name: your sales: {orders}; your lots still needed for a sale, transport or buyer: {lots}. The law and the buyer need a record of each sale.",
  "aiaic.account.history.done_rehearsal":
    "This is a practice account: your practice sales ({orders}) were deleted whole; none is kept.",
  "aiaic.refused.history_waits_for_a_sale":
    "Your money is not touched: everything goes on as before. A sale of yours, its money or its transport is not done yet: your history can be deleted once it is done. Nothing was deleted.",
  "aiaic.help.code.topic_not_known": "Choose what it is about.",
  "aiaic.help.code.text_required": "Please write your question.",
  "aiaic.help.code.text_too_long": "Please write at most 2000 letters.",
  "aiaic.help.code.place_not_held": "Choose your district from the list.",
  "aiaic.help.code.too_many_open":
    "You have many questions waiting for answers. Please wait for the answers first.",
  "aiaic.help.code.too_many_messages": "This conversation is long: please ask a new question.",
  "aiaic.problem.other": "That did not work ({code}).",

  "aiaic.refused.offer_not_open":
    "This offer is no longer open: it was accepted, refused or withdrawn.",
  "aiaic.refused.offer_expired": "This offer's last day has passed: it can no longer be accepted.",
  "aiaic.refused.listing_not_open": "You are no longer selling this: it was sold or withdrawn.",
  "aiaic.refused.lot_on_its_trip":
    "Part of this lot is on its own trip to a mandi or a warehouse: it is not sold through AIAIC while that trip stands. Call the trip off first (before its pickup), or sell only what is left beyond it.",
  "aiaic.refused.consent_withdrawn":
    "You withdrew your consent for this sale: nothing more is done with it.",
  "aiaic.refused.district_required": "Choose the district first.",
  "aiaic.refused.offer_not_found": "This offer is no longer here.",
  "aiaic.refused.listing_not_found": "This sale is no longer here.",
  "aiaic.refused.order_not_found": "This sale is no longer here.",
  // her "It reached me" after AIAIC's team's hand transfer (Q37; lane A3, 3 Dec 2026): her own word, never AIAIC's check
  "aiaic.reached.ask":
    "AIAIC's team sent your money by a bank transfer made by hand. Once it is in your bank, you can say so here.",
  "aiaic.reached.note":
    "This is your own word: AIAIC does not check it with your bank, and it moves no money.",
  "aiaic.reached.press": "It reached me",
  "aiaic.reached.said":
    "You said the money reached you ({day}): your own word, not checked by AIAIC.",
  "aiaic.reached.off":
    "AIAIC's team has turned off saying it here: your sale reads \"sent\", as AIAIC's team recorded the bank transfer.",
  "aiaic.refused.no_hand_transfer":
    "Only a bank transfer AIAIC's team made by hand waits for your word: this sale's newest payment is not one.",
  "aiaic.refused.her_word_off": "AIAIC's team has turned off saying it here.",
  "aiaic.refused.not_found": "That is not held in AIAIC.",
  "aiaic.refused.made_before_consent_withdrawn":
    "This was asked before you withdrew your consent, so it is not done now.",
  "aiaic.refused.quantity_above_what_is_left": "The offer is for more than you have left to sell.",
  "aiaic.refused.quantity_below_minimum_lot":
    "The offer is for less than the least you said you would sell.",
  "aiaic.refused.amount_below_one_paisa": "This offer's amount is too small to keep.",
  "aiaic.refused.idempotency_key_reused": "Please try again.",
  "aiaic.refused.invalid":
    "A number you entered is not accepted: check the quantity and the price.",
  "aiaic.refused.price_far_from_market":
    "Your price is far from what mandis in your district reported: check it, and say so if it is right.",
  "aiaic.refused.lot_sold": "Your lot was sold: this offer can no longer be taken.",
  "aiaic.refused.practice_and_real_mixed":
    "This account and its sale record do not match (one practice, one real): nothing was listed.",
  "aiaic.refused.crop_not_recognised":
    "AIAIC does not recognise this crop: choose one from the list.",
  "aiaic.refused.account_not_found": "The AIAIC account was not found. Nothing was written.",
  "aiaic.refused.farmers_only":
    "This is a farmer's page: the AIAIC account set here is not a farmer's.",
  "aiaic.refused.payout_consent_required": "Tick that you have read and agree first.",
  "aiaic.refused.payment_not_configured": "No payment service is connected on this server.",
  "aiaic.refused.unknown_notice_version":
    "The notice changed while you read it: read the new one, then agree again.",
  "aiaic.refused.no_sale_record":
    "List your produce first: then you can give where your money goes.",
  "aiaic.refused.live_payments_not_approved": "Real payments are not approved on this server.",
  "aiaic.refused.answer_not_kept":
    "The payment company answered, but AIAIC could not keep the answer: try again.",
  "aiaic.refused.direct_payment_not_approved":
    "What you say of a payment is not taken on this server.",
  "aiaic.refused.payment_route_is_link":
    "This sale's money moves through its payment link: AIAIC says what reached you.",
  "aiaic.refused.link_still_possible":
    "AIAIC can still make the buyer's payment link for this sale: nothing was recorded.",
  "aiaic.refused.not_handed_over_yet":
    "You are asked about the payment once your produce is handed over.",
  "aiaic.refused.order_closed": "This sale was called off.",
  "aiaic.refused.mandi_not_held": "AIAIC holds no such mandi: choose one from the list.",
  "aiaic.refused.mandi_not_placed": "This mandi's place is not known: choose another.",
  "aiaic.refused.too_near_to_measure": "This mandi is too near to measure a trip.",
  "aiaic.refused.mandi_ambiguous": "Two mandis have this name: choose one from the list.",
  "aiaic.refused.district_not_held": "AIAIC does not hold this district.",
  "aiaic.refused.no_rate_for_state": "No transport rates are held for this state.",
  "aiaic.refused.state_not_held": "AIAIC covers Maharashtra and Madhya Pradesh.",
  "aiaic.refused.refused": "AIAIC did not accept this.",

  "aiaic.field.account_number": "Account number",
  "aiaic.field.ifsc": "IFSC",
  "aiaic.field.upi_id": "UPI ID",
  "aiaic.field.destination": "Bank account or UPI ID",

  "aiaic.crisis.title": "Please talk to someone today",
  "aiaic.crisis.lead": "Help is free and confidential. You can call at any hour.",

  "aiaic.sell.title": "Sell my produce",
  "aiaic.sell.state": "State",
  "aiaic.sell.state.mh": "Maharashtra",
  "aiaic.sell.state.mp": "Madhya Pradesh",
  "aiaic.sell.district": "Sale district",
  "aiaic.sell.crop": "Crop",
  "aiaic.sell.quantity": "How much",
  "aiaic.sell.quantity.other": "Another quantity",
  "aiaic.sell.quintals": "{n} quintals",
  "aiaic.sell.quintals.one": "1 quintal",
  "aiaic.sell.grade": "Grade",
  "aiaic.sell.grade.none": "Not graded",
  "aiaic.sell.price": "Your price, a quintal (₹)",
  "aiaic.sell.price.reading": "Reading the district's mandi prices…",
  "aiaic.sell.price.low": "lowest",
  "aiaic.sell.price.middle": "middle",
  "aiaic.sell.price.high": "highest",
  "aiaic.sell.price.yours": "yours",
  "aiaic.sell.price.source": "{n} mandis · {source} · {day}",
  "aiaic.sell.price.none":
    "No mandi in this district reported this crop lately: enter your own price.",
  "aiaic.sell.total": "In all",
  "aiaic.sell.consent":
    "Listing keeps this sale's record in AIAIC (district, crop, quantity, price; never your phone number).",
  "aiaic.sell.submit": "List it for sale",
  // AIAIC's sell sentence by its version (E-DR11; lane A3, 3 Dec 2026): what her check step shows, and why a press waits
  "aiaic.sell.notice.sell-1":
    "By listing, you agree that AIAIC keeps this sale's record (your district, the crop, the quantity and the price; never your phone number). You can withdraw that at any time.",
  "aiaic.sell.notice.sell-2":
    "By listing, you agree that AIAIC keeps this sale's record (your district, the crop, the quantity and the price; never your phone number). Buyers registered with AIAIC see your lot's crop, quantity, days and district, never your phone number; AIAIC's team may also show them its taluka, its grade or your asking price, and the partners AIAIC assigns see its district and taluka. You can withdraw that at any time.",
  "aiaic.sell.notice.changed":
    "AIAIC's words for listing changed. Read them again below, then press to list.",
  "aiaic.sell.notice.unknown":
    "AIAIC asks you to read words before listing that this app does not hold, so listing is closed here. Your answers are kept.",
  "aiaic.sell.saving": "Listing…",
  "aiaic.sell.done": "Listed. Buyers' offers will show under Orders.",
  "aiaic.sell.kept": "Your answers from before were kept on this phone. Check each one.",
  "aiaic.sell.far.ask":
    "{price} a quintal is far from what mandis reported on {day}: {low} to {high}. Is your price right?",
  "aiaic.sell.far.yes": "Yes, list it at {price}",
  "aiaic.sell.far.change": "No, change my price",
  "aiaic.sell.see_offers": "See offers",
  "aiaic.sell.another": "List another lot",
  "aiaic.sell.step.list": "The steps of your sale",
  "aiaic.sell.step.where": "Where is your produce?",
  "aiaic.sell.step.crop": "Which crop?",
  "aiaic.sell.step.quantity": "How much will you sell?",
  "aiaic.sell.step.grade": "Its grade, if you know it",
  "aiaic.sell.step.price": "Your price, a quintal",
  "aiaic.sell.step.check": "Check and list",
  "aiaic.sell.list_named": "List {qty} of {crop} at {price} a quintal",
  "aiaic.sell.price.use": "Use this price",
  "aiaic.sell.price.hint":
    "Filled in from the middle of this district's mandi prices. You can change it.",
  "aiaic.sell.price.range": "Give your price as a number above 0, up to ₹10,00,000 a quintal.",
  "aiaic.sell.price.source_no_n": "{source} · {day}",
  "aiaic.sell.price.failed":
    "The district's mandi prices could not be read: enter your own price, or try again.",
  "aiaic.sell.far.held": "Answer the question about your price above first.",

  "aiaic.lots.title": "What I am selling",
  "aiaic.lots.empty": "Nothing listed yet.",
  "aiaic.lots.left": "{left} of {qty} quintals left",
  "aiaic.lots.offers": "Open offers: {n}",
  "aiaic.lots.status.open": "open for offers",
  "aiaic.lots.status.sold": "sold",
  "aiaic.lots.status.withdrawn": "withdrawn",
  "aiaic.lots.price": "{price} a quintal",
  "aiaic.lots.stop": "Stop selling this",
  "aiaic.lots.stop.confirm": "Stop selling this lot? Its open offers close too.",
  "aiaic.lots.stop.yes": "Yes, stop",
  "aiaic.lots.stop.trip":
    "This lot has a trip asked for it: stopping its sale calls that trip off, unless its produce has been picked up.",
  "aiaic.lots.stop.trip_called_off": "Its trip was called off with it.",
  "aiaic.lots.stop.trip_refund_owed":
    "You paid for that trip: AIAIC's team has been told that what you paid is owed back to you, and makes the refund in Cashfree's dashboard.",
  "aiaic.lots.details": "See details",
  "aiaic.lot.listed_on": "Listed on {day}",
  "aiaic.problem.listing_not_found": "This listing is not among yours.",

  "aiaic.offers.title": "Offers for you",
  "aiaic.offers.empty":
    "No offer yet. List your produce (Sell my produce): buyers' offers on it are shown here.",
  "aiaic.offer.from": "A {kind} from {district}",
  "aiaic.demand.title": "Buyers looking for produce",
  "aiaic.demand.intro":
    "Buyers AIAIC's team shared for {district}. Put your produce up for sale on AIAIC and they can make you an offer.",
  "aiaic.demand.any_crop": "Any crop",
  "aiaic.demand.up_to": "Pays up to {price} a quintal",
  "aiaic.demand.qty_range": "{min} to {max} quintals",
  "aiaic.demand.qty_up_to": "Up to {max} quintals",
  "aiaic.demand.qty_from": "At least {min} quintals",
  "aiaic.demand.needed_by": "Needed by {day}",
  "aiaic.demand.needed_from": "Needed from {day}",
  "aiaic.demand.sell": "Sell {crop}",
  "aiaic.demand.sell_any": "Sell my produce",
  "aiaic.demand.not_offer":
    "This is what the buyer told AIAIC, not an offer. A price is agreed only when you accept an offer, and the buyer is named in its offer.",
  "aiaic.pooled.at": "Gathered at {place}",
  "aiaic.pooled.at_with_one": "Gathered at {place} with produce from 1 other farmer",
  "aiaic.pooled.at_with": "Gathered at {place} with produce from {n} other farmers",
  "aiaic.pooled.only": "Gathered for this sale",
  "aiaic.pooled.with_one": "Gathered with produce from 1 other farmer",
  "aiaic.pooled.with": "Gathered with produce from {n} other farmers",
  "aiaic.pooled.total": "{q} quintals in all",
  "aiaic.gplan.title": "Group sale plan",
  "aiaic.gplan.intro":
    "AIAIC's team plans to sell your produce ({crop}) together with produce from {n} other farmers (prices of {day}).",
  "aiaic.gplan.intro_alone":
    "AIAIC's team plans where to sell your produce ({crop}) (prices of {day}).",
  "aiaic.gplan.goes": "{q} quintals to {mandi}, at {price} a quintal",
  "aiaic.gplan.keep": "Your {q} quintals would keep about {kept} after the trips and fees.",
  "aiaic.gplan.not_sent": "{q} quintals of yours are not in the plan's trucks.",
  "aiaic.gplan.note": "A plan, not an offer: no price is agreed and nothing is sold by it.",
  "aiaic.gplan.join": "Join this group sale",
  "aiaic.gplan.decline": "Not this time",
  "aiaic.gplan.you_joined": "You said you join. You can change your answer.",
  "aiaic.gplan.you_declined": "You said not this time. You can change your answer.",
  "aiaic.gplan.closed": "This listing is closed: there is nothing to answer.",
  "aiaic.offer.chip.open": "open",
  "aiaic.offer.chip.expired": "expired",
  "aiaic.offer.chip.accepted": "accepted",
  "aiaic.offer.chip.rejected": "you said no",
  "aiaic.offer.chip.withdrawn": "closed",
  "aiaic.offer.your_price": "Your price: {price}",
  "aiaic.offer.open_until": "Open until {day}",
  "aiaic.offer.accept": "Accept this offer",
  "aiaic.offer.reject": "Say no",
  "aiaic.offer.see": "See the offer",
  "aiaic.offer.confirm.title": "Accept this offer?",
  "aiaic.offer.confirm.final":
    "Once you say yes, the sale is agreed and cannot be undone in this app.",
  "aiaic.offer.confirm.yes": "Yes, accept",
  "aiaic.offer.reject.confirm": "Say no to this offer?",
  "aiaic.offer.reject.yes": "Yes, say no",
  "aiaic.offer.became_sale": "See the sale",

  "aiaic.sales.title": "My sales",
  "aiaic.sales.empty": "No sale agreed yet. A sale is shown here once you accept a buyer's offer.",
  "aiaic.sale.agreed": "{amount} agreed",
  "aiaic.sale.ref": "Order {ref}",
  "aiaic.sale.open": "See the sale",
  "aiaic.sale.cancelled": "This sale was called off.",
  "aiaic.sale.cancel_reason.buyer_called_off": "The buyer called it off.",
  "aiaic.sale.cancel_reason.sold_elsewhere": "You sold it elsewhere.",
  "aiaic.sale.cancel_reason.no_transport": "No transport was available.",
  "aiaic.sale.cancel_reason.quality_did_not_match": "The quality did not match.",
  "aiaic.sale.next.buyer_collects": "Next: the buyer collects it from your farm.",
  "aiaic.sale.next.farmer_delivers": "Next: you take it to the buyer's yard.",
  "aiaic.sale.next.collection_point": "Next: you hand it over at the collection point.",
  "aiaic.sale.next.as_written": "Next: the handover, as the buyer's own words say.",
  "aiaic.sale.next.delivered": "Next: the delivery to the buyer.",
  "aiaic.sale.next.reconciliation": "Next: the quantities are checked with the buyer.",

  "aiaic.buyer.processor": "processor",
  "aiaic.buyer.wholesaler": "wholesaler",
  "aiaic.buyer.distributor": "distributor",
  "aiaic.buyer.reseller": "trader",
  "aiaic.buyer.retailer": "shop",
  "aiaic.buyer.consumer": "buyer",
  "aiaic.buyer.named": "Buyer: {name}",

  "aiaic.terms.buyer_collects": "The buyer collects from your farm within 3 days",
  "aiaic.terms.farmer_delivers": "You deliver to the buyer's yard",
  "aiaic.terms.collection_point": "Handed over at the collection point",
  "aiaic.terms.as_written": "The buyer's own terms",

  "aiaic.step.agreed": "Agreed",
  "aiaic.step.paid": "Buyer paid",
  "aiaic.step.handover": "Handed over",
  "aiaic.step.delivered": "Delivered",
  "aiaic.step.money": "Money to you",
  "aiaic.step.state.done": "done",
  "aiaic.step.state.now": "now",
  "aiaic.step.state.todo": "to come",
  "aiaic.step.state.stopped": "stopped",
  "aiaic.step.state.told": "people's word, not seen by AIAIC",
  "aiaic.step.state.unseen": "outside AIAIC, not seen by AIAIC",
  "aiaic.step.together": "At the same time: {a} and {b}.",

  "aiaic.pay.title": "Payment",
  "aiaic.pay.no_link":
    "No payment link yet: agree the payment with the buyer before you hand over.",
  // WF-05 (the walk of 13 Nov 2026): no link yet, as AIAIC says it now: being made, or AIAIC's to make
  "aiaic.pay.link_being_made":
    "AIAIC is making the buyer's payment link now. This page shows it in a moment.",
  "aiaic.pay.link_by_aiaic":
    "No payment link yet: AIAIC makes it for the buyer, and this page shows it once it is made.",
  "aiaic.pay.state.not_connected": "No payment yet",
  "aiaic.pay.state.link_created": "Link sent to the buyer: not paid yet",
  "aiaic.pay.state.partially_paid": "The buyer paid part",
  "aiaic.pay.state.paid": "The buyer paid (the payment company's word)",
  "aiaic.pay.state.link_expired": "The link expired unpaid",
  "aiaic.pay.state.link_cancelled": "The link was cancelled",
  "aiaic.pay.not_onward":
    "This link pays AIAIC's payment account, not you: it does not send your money on.",
  "aiaic.pay.refund_owed":
    "{amount} is owed back to the buyer, from AIAIC's payment account, not from you.",
  // lane D1's refund line (lane A3, 3 Dec 2026): the team's record of the buyer's refund, part or all, with its day
  "aiaic.pay.refund_part_recorded":
    "AIAIC's team recorded a refund of part of it to the buyer, made in the payment company's dashboard on {day} (the team's record). The rest is owed back to the buyer.",
  "aiaic.pay.refund_recorded":
    "AIAIC's team recorded the buyer's refund, all of it, made in the payment company's dashboard on {day} (the team's record). Nothing more is owed back to the buyer.",

  "aiaic.money.title": "Your money",
  "aiaic.money.got": "I got the money",
  "aiaic.money.not_yet": "Not yet",
  "aiaic.farmer.money.direct.ask":
    "Did the buyer pay you? First check your own bank's message or UPI app.",
  "aiaic.farmer.money.direct.said_got":
    "You told us you got {amount} on {day}. AIAIC did not see this payment itself.",
  "aiaic.farmer.money.direct.said_got_any":
    "You told us you got the money. AIAIC did not see this payment itself.",
  "aiaic.farmer.money.direct.said_not_yet":
    "You told us the money has not come. This is on the AIAIC team's list.",
  "aiaic.farmer.money.direct.buyer_says":
    "The buyer says they paid {amount}. Check your own bank's message or UPI app.",
  "aiaic.farmer.money.direct.buyer_says_any":
    "The buyer says they paid. Check your own bank's message or UPI app.",

  "aiaic.payments.title": "Payments",
  "aiaic.payments.agreed": "Agreed",
  "aiaic.payments.paid": "Paid by buyers",
  "aiaic.payments.sent": "Sent to you",
  "aiaic.payments.settled": "In your bank",
  "aiaic.payments.each": "Each sale",
  "aiaic.payments.empty":
    "No sale yet. Once you accept a buyer's offer, the money of that sale is shown here.",
  "aiaic.payments.source":
    "Paid and in your bank: only on the payment company's word. Sent: AIAIC's send to you, or a bank transfer AIAIC's team recorded.",

  "aiaic.storage.title": "Store or sell now: the nearest warehouses",
  "aiaic.storage.km": "{km} km",
  "aiaic.storage.net": "After storage, loss and the trip",
  "aiaic.storage.details": "Every warehouse, how this one was chosen, the sources",
  "aiaic.storage.map": "The warehouses on a map",
  "aiaic.glance.title": "Your answer at a glance",
  "aiaic.glance.sell_at": "Sell at",
  "aiaic.glance.store_at": "Storage at",
  "aiaic.glance.trip": "Transport {range} a quintal ({q} quintals)",
  "aiaic.glance.no_sell": "No mandi was chosen in this answer",
  "aiaic.glance.no_store": "No storage answer from AIAIC yet",
  "aiaic.taluka.failed": "The list of talukas could not be read: the whole district is used.",
  "aiaic.refused.crop_required": "Choose the crop first.",
  "aiaic.refused.quantity_out_of_range": "Give a number above 0, up to 100,000 quintals.",
  "aiaic.store.title": "Store or sell now",
  "aiaic.store.home": "Store or sell now?",
  "aiaic.store.home_tip": "Prices by month, warehouses near you, wastage and cold stores",

  // HER GUIDED HOME, `/today` (Crowe EOD, 16 Nov 2026, work package 1): the lane and waiting words mirror AIAIC's website
  // (`trade.lane.*`), "you" for the farmer
  "aiaic.today.title": "What would you like to do today?",
  "aiaic.today.entry_tip": "Sell, your sales, your money and help",
  "aiaic.today.guest":
    "Sign in to see your own sales here. As a guest, selling in this app is practice only.",
  "aiaic.today.mine.title": "Your sales and lots now",
  "aiaic.today.mine.empty": "Nothing is waiting for you now.",
  "aiaic.today.mine.more": "See everything in Orders & Offers",
  "aiaic.today.problem.kept": "The choices below still open, and a person can help.",
  "aiaic.today.problem.person": "Ask a person",
  "aiaic.today.needs_you": "Needs you",
  "aiaic.today.offer.title": "A buyer made an offer",
  "aiaic.today.offer.line": "{qty} of {crop} at {price} a quintal: {total} in all",
  "aiaic.today.offer.answer": "Answer the offer",
  "aiaic.today.lot.title": "Listed: waiting for buyers",
  "aiaic.today.lot.line": "{qty} of {crop}, your price {price} a quintal",
  "aiaic.today.lot.line_no_price": "{qty} of {crop}",
  "aiaic.today.lot.see": "See the lot",
  "aiaic.today.sale.title": "Sale: {qty} of {crop}",
  "aiaic.today.sale.group": "Part of a group sale: its own steps are on the sale's page.",
  "aiaic.today.progress.now": "Step {n} of {total}: {step}",
  "aiaic.today.progress.beside": "Step {n} of {total}: {step}. At the same time, step {m}: {also}.",
  "aiaic.today.progress.all_done": "All {total} steps done",
  "aiaic.today.progress.step.agreed": "agreeing the sale",
  "aiaic.today.progress.step.paid": "the buyer's payment",
  "aiaic.today.progress.step.handover": "handing over your produce",
  "aiaic.today.progress.step.delivered": "the delivery to the buyer",
  "aiaic.today.progress.step.money": "your money",
  "aiaic.today.state.order": "Order",
  "aiaic.today.state.payment": "Buyer's payment",
  "aiaic.today.state.delivery": "Delivery",
  "aiaic.today.state.money": "Your money",
  "aiaic.today.lane.called_off": "Called off",
  "aiaic.today.lane.disputed": "A problem reported",
  "aiaic.today.lane.reconciled": "Quantities checked",
  "aiaic.today.lane.delivered": "Delivered",
  "aiaic.today.lane.on_the_way": "On the way",
  "aiaic.today.lane.being_readied": "Being readied",
  "aiaic.today.lane.agreed": "Agreed",
  "aiaic.today.lane.since": "since {day}",
  "aiaic.today.waiting.farmer": "Waits on you",
  "aiaic.today.waiting.buyer": "Waits on the buyer",
  "aiaic.today.waiting.team": "Waits on AIAIC's team",
  "aiaic.today.waiting.partner_aggregator": "Waits on the aggregator",
  "aiaic.today.waiting.partner_processor": "Waits on the processor",
  "aiaic.today.waiting.partner_warehouse": "Waits on the warehouse",
  "aiaic.today.waiting.partner_transporter": "Waits on the transporter",
  "aiaic.today.waiting.partner_adhtiya": "Waits on the adhtiya",
  "aiaic.today.delivery.none": "No step recorded",
  "aiaic.today.stage.aggregation": "Gathered at the collection point",
  "aiaic.today.stage.quality_grading": "Tested and graded",
  "aiaic.today.stage.storage": "In a warehouse",
  "aiaic.today.stage.processing": "Processed",
  "aiaic.today.stage.pickup": "Picked up",
  "aiaic.today.stage.in_transit": "On the road",
  "aiaic.today.stage.delivered": "Delivered",
  "aiaic.today.stage.delivery_exception": "A problem reported",
  "aiaic.today.stage.reconciliation": "Quantities checked",
  "aiaic.today.stage.other": "Another step",
  "aiaic.today.step.done": "done",
  "aiaic.today.step.pending": "under way",
  "aiaic.today.step.failed": "did not go through",
  "aiaic.today.step.corrected": "recorded in error, corrected by AIAIC's team",
  "aiaic.today.step.other": "as AIAIC recorded it",
  "aiaic.today.step.practice": "practice step",
  "aiaic.today.known.provider_reference": "by a service's reference number",
  "aiaic.today.known.document_reference": "by a document's number",
  "aiaic.today.known.operator_observed": "seen by AIAIC's team",
  "aiaic.today.known.partner_observed": "recorded by the partner",
  "aiaic.today.known.buyer_confirmed": "the buyer's own word",
  "aiaic.today.money.reached": "In your bank (the payment company's word)",
  "aiaic.today.money.sent": "Sent to you: on its way to your bank",
  "aiaic.today.money.held": "AIAIC holds your money",
  "aiaic.today.money.buyer_paid": "The buyer paid",
  "aiaic.today.money.not_paid": "The buyer has not paid",
  "aiaic.today.money.stopped": "No money moves on this sale",
  // the Crowe round's AUD-ANN-F10 (lane A3, 3 Dec 2026): a sale called off after its buyer paid
  "aiaic.today.money.refund_owed":
    "Called off after the buyer paid: {amount} goes back to the buyer, from AIAIC's payment account, not from you",
  "aiaic.today.money.refund_recorded":
    "Called off after the buyer paid: AIAIC's team recorded the buyer's refund on {day}",
  "aiaic.today.money.smaller_send": "Sent to you, by AIAIC's team's record: {rs} on {day}",
  "aiaic.today.money.gross": "Agreed price: {amount}",
  "aiaic.today.money.transport": "Transport: no part of AIAIC's figures for this sale",
  "aiaic.today.money.none_due": "Nothing is due to you on this sale: it was called off.",
  "aiaic.today.money.to_her_estimate": "To you: {amount} (an estimate until it reaches your bank)",
  "aiaic.today.money.to_her_confirmed": "Reached your bank: {amount}",
  "aiaic.today.money.more": "Money details",
  "aiaic.today.choose.title": "Choose what to do",
  "aiaic.today.card.sell_tip": "List your crop for buyers",
  "aiaic.today.card.sell_crop_tip": "Start with {crop}: you can change it",
  "aiaic.today.card.orders": "Offers and my sales",
  "aiaic.today.card.orders_tip": "Answer a buyer, and see each sale's steps",
  "aiaic.today.card.price": "Today's price and where to sell",
  "aiaic.today.card.price_tip": "AIAIC's suggestion from real mandi prices",
  "aiaic.today.card.price_kept": "For your saved crop and district",
  "aiaic.today.card.price_note":
    "A demonstration, not checked by farm scientists: a suggestion to discuss, never an instruction.",
  "aiaic.today.card.money": "My money",
  "aiaic.today.card.money_tip":
    "What buyers paid, what AIAIC holds for you, what reached your bank",
  "aiaic.today.card.help": "Help and a person",
  "aiaic.today.card.help_tip": "Ask AIAIC's team your question",
  "aiaic.today.person.title": "Talk to a person",
  "aiaic.today.person.team": "Ask AIAIC's team",
  "aiaic.today.person.contact": "AIAIC's phone and e-mail",
  "aiaic.today.resume.sell_crop": "You started selling {crop} here.",
  "aiaic.today.resume.sell": "You started a sale here.",
  "aiaic.today.resume.go": "Continue",
  "aiaic.today.resume.drop": "Not now",
  "aiaic.today.sale.ref": "Sale of {day}, reference",
  "aiaic.today.resume.kept": "Kept on this phone: {answers}.",
  "aiaic.store.open": "See the full storage answer",
  "aiaic.store.step.list": "The steps of this page",
  "aiaic.store.step.of": "Step {n} of {total}:",
  "aiaic.store.step.where": "Where",
  "aiaic.store.step.crop": "Crop",
  "aiaic.store.step.how_much": "How much",
  "aiaic.store.step.answer": "The answer",
  "aiaic.store.step.change": "Change",
  "aiaic.store.step.change_named": "Change: {step}",
  "aiaic.store.step.next": "Next",
  "aiaic.store.step.settling": "Reading your place and crop…",
  "aiaic.store.where.other": "Another district",
  "aiaic.store.where.chosen": "Chosen district:",
  "aiaic.store.where.reading": "Reading the districts…",
  "aiaic.store.where.failed": "The list of districts could not be read.",
  "aiaic.store.where.empty": "No districts are held for this state.",
  "aiaic.store.crop.hint": "The next step opens as soon as you choose.",
  "aiaic.store.crop.reading": "Reading this district's crops…",
  "aiaic.store.crop.failed": "The list of crops could not be read.",
  "aiaic.store.crop.empty": "No crops are held for this district.",
  "aiaic.store.crop.not_grown":
    "No crop has a record of being grown in this district: these are the crops held for it.",
  "aiaic.store.crop.more": "More crops ({n})",
  "aiaic.store.crop.less": "Fewer crops",
  "aiaic.store.qty.label": "How many quintals?",
  "aiaic.store.qty.other": "Other",
  "aiaic.store.qty.other_label": "Quintals",
  "aiaic.store.qty.use": "Use this quantity",
  "aiaic.store.qty.range": "Give a number above 0, up to 100,000 quintals.",
  "aiaic.store.qty.skip": "Skip: use an example",
  "aiaic.store.qty.example": "{q}, an example",
  "aiaic.store.qty.example_plain": "An example quantity",
  // WHERE TO SELL (push 5, 24 Dec 2026): `routes/sell-where.tsx` and `components/farm/aiaic/sell/`; every sentence of the
  // answer is AIAIC's, these are the frame's words. The mr and hi lines are machine drafts for a native reader (D10).
  "aiaic.sellwhere.title": "Where to sell",
  "aiaic.sellwhere.purpose":
    "The mandi that leaves you the most after the trip, with the day's prices around it and the reasons.",
  "aiaic.sellwhere.home_tip": "Which mandi leaves you the most after the trip",
  "aiaic.sellwhere.link": "Where to sell? Compare the mandis",
  "aiaic.sellwhere.steps": "The steps of where to sell",
  "aiaic.sellwhere.loading": "Asking AIAIC where to sell…",
  "aiaic.sellwhere.failed": "The answer on where to sell could not be had.",
  "aiaic.sellwhere.empty": "AIAIC sent nothing to show for this crop and district.",
  "aiaic.sellwhere.no_list":
    "AIAIC could not make the list of mandis this time; its answer above stands.",
  "aiaic.sellwhere.board.title": "{crop}: where to sell today",
  "aiaic.sellwhere.board.title_plain": "Where to sell today",
  "aiaic.sellwhere.board.price": "{price} a quintal there, before your costs",
  "aiaic.sellwhere.board.keep": "About {keep} a quintal left after the trip, by our estimate",
  "aiaic.sellwhere.board.keep_none": "Nothing left after the trip, by our estimate",
  "aiaic.sellwhere.board.list": "List my crop for sale",
  "aiaic.sellwhere.board.store": "Store instead? See the storage answer",
  "aiaic.sellwhere.chart.title": "Prices on {day}",
  "aiaic.sellwhere.chart.axis": "Price a quintal, from ₹0",
  "aiaic.sellwhere.chart.role.highest": "Highest price",
  "aiaic.sellwhere.chart.role.nearby": "Nearby",
  "aiaic.sellwhere.chart.role.best": "Leaves you the most",
  "aiaic.sellwhere.chart.role.lowest": "Lowest price",
  "aiaic.sellwhere.chart.beyond": "beyond your {km} km limit",
  "aiaic.sellwhere.chart.km": "{km} km",
  "aiaic.sellwhere.chart.key.best": "Leaves you the most after the trip",
  "aiaic.sellwhere.chart.key.other": "Other prices that day",
  "aiaic.sellwhere.chart.key.beyond": "Beyond your limit",
  "aiaic.sellwhere.chart.table": "Every figure as a table",
  "aiaic.sellwhere.chart.col.mandi": "Mandi",
  "aiaic.sellwhere.chart.col.price": "Price a quintal",
  "aiaic.sellwhere.chart.col.day": "Day",
  "aiaic.sellwhere.list.title": "Mandis worth your trip",
  "aiaic.sellwhere.row.price": "Price",
  "aiaic.sellwhere.row.trip": "Trip",
  "aiaic.sellwhere.row.keep": "You keep",
  "aiaic.sellwhere.row.keep_nothing": "Nothing",
  "aiaic.sellwhere.row.keep_nothing_line": "nothing left after the trip",
  "aiaic.sellwhere.row.no_trip": "Not estimated",
  "aiaic.sellwhere.row.no_trip.mandi_not_placed": "Its place is not known",
  "aiaic.sellwhere.row.no_trip.too_near_to_measure": "Too near to measure",
  "aiaic.sellwhere.km.districts": "{km} km between district centres",
  "aiaic.sellwhere.km.own_district": "in your district",
  "aiaic.sellwhere.row.tag.nearest": "Nearest",
  "aiaic.sellwhere.row.tag.choice": "AIAIC's answer",
  "aiaic.sellwhere.row.tag.best": "Leaves you the most",
  "aiaic.sellwhere.held.below_cut_off": "Leaves you less",
  "aiaic.sellwhere.held.beyond_limit": "Beyond your limit",
  "aiaic.sellwhere.held.other_day": "No price that day",
  "aiaic.sellwhere.held.other_variety": "Another variety that day",
  "aiaic.sellwhere.trade.title": "Is the longer trip worth it?",
  "aiaic.sellwhere.trip_note":
    "The list above says where it measures from; this card measures the trip from the taluka or the place you give, so their figures can differ.",
  "aiaic.sellwhere.details": "Details: AIAIC's reasons, sources and limits",
  "aiaic.sellwhere.none.title": "No mandi to compare within your limit",
  "aiaic.sellwhere.none.nearest_title": "The nearest mandis that reported a price",
  "aiaic.sellwhere.none.price_day": "{price} a quintal on {day}, before your costs",
  "aiaic.sellwhere.none.wider": "Compare the mandis up to {km} km away",
  "aiaic.sellwhere.none.wider_note":
    "A longer trip costs more: the answer says what you keep after it.",
  "aiaic.sellwhere.limit.chosen":
    "Mandis up to {km} km away compared, as you chose; the usual limit is {usual} km.",
  "aiaic.sellwhere.limit.back": "Back to {km} km",
  // THE STEP KIT'S OWN WORDS (R2-3 lane A, 12 Nov 2026; DESIGN_UPDATE C.11): `kit/StepFlow.tsx`. The hidden ones
  // too (Error:, done, now, not yet). Marathi and Hindi: drafts for a native reader, as the website's kit words are.
  "aiaic.kit.restarted":
    "The earlier answers were not kept here, so this starts at the first step that needs one.",
  "aiaic.kit.step_of": "Step {n} of {total}:",
  "aiaic.kit.n_of": "{n} of {total}",
  "aiaic.kit.state.open": "now",
  "aiaic.kit.state.done": "done",
  "aiaic.kit.state.todo": "not yet",
  "aiaic.kit.state.again": "check again",
  "aiaic.kit.change": "Change",
  "aiaic.kit.change_named": "Change: {step}",
  "aiaic.kit.check_again": "An answer before this one changed: check this step again.",
  "aiaic.kit.continue": "Continue",
  "aiaic.kit.choose": "Choose…",
  "aiaic.kit.choose_one": "Choose one from the list to go on.",
  "aiaic.kit.error_prefix": "Error:",
  "aiaic.kit.sending": "Sending…",
  "aiaic.kit.try_again_named": "Try again: {action}",
  "aiaic.kit.done_on": "Done: recorded on {day}",
  "aiaic.kit.done": "Done",
  "aiaic.kit.next_title": "What happens next:",
  "aiaic.kit.title.fixed": "{question} ({n} of {total}) - {flow} - {app}",
  "aiaic.kit.title.open": "{question} - {flow} - {app}",
  "aiaic.store.tone.good": "Good sign",
  "aiaic.store.tone.warn": "Take care",
  "aiaic.store.plan_loading": "Reading the answer…",
  "aiaic.store.plan_failed": "The storage answer could not be read.",
  "aiaic.store.plan_empty": "AIAIC sent nothing to show for this place and crop.",
  "aiaic.store.advice_link": "See my storage advice instead",
  "aiaic.store.review_note": "This translation has not yet been checked by a native speaker.",
  "aiaic.store.details": "Details: every warehouse, how this one was chosen, the sources",
  "aiaic.store.map_chosen": "The chosen warehouse",
  "aiaic.store.map_none": "None of these warehouses has a place on the map.",
  "aiaic.store.wastage.title": "Wastage and spoilage",
  "aiaic.store.wastage.published": "What institutes have published",
  "aiaic.store.cold.title": "Cold stores nearby",
  "aiaic.store.chart.title": "Prices, month by month and year by year",
  "aiaic.store.chart.view": "Show the prices by",
  "aiaic.store.chart.tap": "Tap a month to see its figures",
  "aiaic.store.chart.months": "Months",
  "aiaic.store.chart.years": "Years",
  "aiaic.store.chart.usual": "Usual price",
  "aiaic.store.chart.band": "Middle half of the daily prices",
  "aiaic.store.chart.best": "Usually highest",
  "aiaic.store.chart.lowest": "Usually lowest",
  "aiaic.store.chart.now": "Latest price, {day}",
  "aiaic.store.chart.average": "The year's average",
  "aiaic.store.chart.range": "Lowest month to highest month",
  "aiaic.store.chart.partial": "* Part of a year: the archives stop before its end",
  "aiaic.store.chart.partial_row": "part of the year",
  "aiaic.store.chart.alt_months": "Chart: the usual price of each month, with its middle range.",
  "aiaic.store.chart.alt_years":
    "Chart: each year's average price, with its lowest and highest month.",
  "aiaic.store.chart.table": "The figures as a table",
  "aiaic.store.chart.month": "Month",
  "aiaic.store.chart.year": "Year",
  "aiaic.store.chart.low": "Low",
  "aiaic.store.chart.high": "High",
  "aiaic.store.chart.highest_month": "Highest month",
  "aiaic.store.chart.lowest_month": "Lowest month",
  "aiaic.store.chart.none": "No past prices are held for this crop here.",
  "aiaic.store.chart.none_months": "No month-by-month prices are held for this crop here.",
  "aiaic.store.chart.none_years": "No year-by-year prices are held for this crop here.",
  "aiaic.transport.title": "Transport cost",
  "aiaic.transport.from": "From",
  "aiaic.transport.to": "To mandi",
  "aiaic.transport.weight": "Weight",
  "aiaic.transport.goods": "Goods",
  "aiaic.transport.km": "{km} km",
  "aiaic.transport.road": "road",
  "aiaic.transport.estimate": "estimate",
  "aiaic.transport.fare": "Estimated fare",
  "aiaic.transport.per_q": "{range} a quintal",
  "aiaic.transport.trips": "{n} trips",
  "aiaic.transport.capacity": "up to {q} quintals",
  "aiaic.transport.sources": "Rates: {sources}",
  "aiaic.transport.undated": "undated",
  "aiaic.transport.route_type": "Route {route}: ×{factor}, an assumption",
  "aiaic.transport.route_type.unknown": "Route type not known: ×{low} to ×{high}, an assumption",
  "aiaic.transport.route.urban_urban": "town to town",
  "aiaic.transport.route.rural_urban": "village to town",
  "aiaic.transport.route.rural_rural": "village to village",
  "aiaic.transport.more": "How this was worked out",
  "aiaic.transport.info_only": "Information only: not a quote, not a booking.",
  "aiaic.transport.loading": "Working out the cost…",
  "aiaic.transport.choose_mandi": "Choose a mandi",
  "aiaic.transport.choose_district": "Choose your district",
  "aiaic.transport.mandi_in_district": "{mandi} ({district} district)",
  "aiaic.transport.source.official": "MSRTC's chart ({day})",
  "aiaic.transport.map": "Map of the trip",
  "aiaic.routemap.title": "Map of the places",
  "aiaic.routemap.loading": "Loading the map…",
  "aiaic.routemap.unavailable": "The map did not load. The places:",
  "aiaic.routemap.km_road": "{km} km by road",
  "aiaic.routemap.km_estimate": "about {km} km (estimate)",
  "aiaic.transport.note.from_district_centre":
    "Measured from your district's centre, not from your farm.",
  "aiaic.transport.note.to_mandi_town": "Measured to the mandi's town.",
  "aiaic.transport.note.from_taluka_town":
    "Measured from {taluka}'s main town, not from your farm.",
  "aiaic.transport.note.from_taluka_area":
    "Measured from the centre of {taluka} taluka, not from your farm.",
  "aiaic.transport.note.taluka_not_placed":
    "{taluka}'s town could not be placed: measured from your district's centre.",
  "aiaic.transport.note.near_taluka_town":
    "The mandi is near your taluka's start point: your trip from your farm may be longer.",
  "aiaic.transport.note.near_taluka_town_warehouse":
    "The warehouse is near your taluka's start point: your trip from your farm may be longer.",
  "aiaic.transport.note.loading_not_counted":
    "Loading and unloading are not in these figures (the page named below puts them at Rs 500-2,000 a truck).",
  "aiaic.transport.note.season_not_counted":
    "In the monsoon and festival weeks trips can cost 20-30% more (the page named below); not counted.",
  "aiaic.transport.note.shared_needs_others":
    "A shared vehicle costs this only when other lots go with yours: a group sale or AIAIC's collection makes that happen.",
  "aiaic.transport.note.source": "Source:",
  "aiaic.transport.note.to_mandi_area":
    "Measured to the centre of the area the mandi is named after.",
  "aiaic.transport.note.to_district_centre":
    "This mandi's own place is not held: measured to its district's centre.",
  "aiaic.transport.note.distance_road": "Road distance by Geoapify.",
  "aiaic.transport.note.distance_estimate": "Straight line ×1.3: an estimate.",
  "aiaic.transport.note.near_district_centre":
    "The mandi is near your district's centre: your trip from your farm may be longer.",
  "aiaic.transport.note.approximate_centre": "A district centre used here is approximate.",
  "aiaic.transport.note.rates_averaged":
    "Per km: the middle of {n} published rate cards (long trips), not a quote.",
  "aiaic.transport.note.short_trip_band": "Trips up to {up_to_km} km cost more per km: ×{factor}.",
  "aiaic.transport.note.route_type_assumption": "Route type: ×{factor}, an assumption.",
  "aiaic.transport.note.route_type_unknown_end":
    "Place type not known at one end: ×{low} to ×{high}.",
  "aiaic.transport.note.route_type_not_applied": "MSRTC's chart is the same on every road.",
  "aiaic.transport.note.official_rate_dated": "MSRTC's official chart, not confirmed as current.",
  "aiaic.transport.note.rate_beyond_printed_band":
    "No rate printed beyond {up_to} km: ₹{rate} a km used there.",
  "aiaic.transport.note.return_in_high": "High end: the return trip paid too.",
  "aiaic.transport.note.minimum_per_trip_applied": "The least a trip costs applies.",
  "aiaic.transport.note.several_trips": "{trips} trips for this quantity.",
  "aiaic.transport.note.tolls_mixed": "Tolls are inside some sources' rates, not others'.",

  // 30 Oct 2026: her group sale step by step, why an offer closed, her sale's news
  "aiaic.gs.title": "Your group sale, step by step",
  "aiaic.gs.now": "Now",
  "aiaic.gs.all_done": "All steps done",
  "aiaic.gs.said_no_end": "Nothing more to do",
  "aiaic.gs.state.none": "not part of your sale",
  "aiaic.gs.step.invited": "Invitation",
  "aiaic.gs.step.answered": "Your answer",
  "aiaic.gs.step.finalized": "Group decision",
  "aiaic.gs.step.collection": "Collection",
  "aiaic.gs.step.paid": "Your money",
  "aiaic.gs.price": "The buyer's price",
  "aiaic.gs.amount": "{amount} for your lot",
  "aiaic.gs.mandi_short": "Your district's mandi price: {price} ({day}, {source})",
  "aiaic.gs.mandi_age": "{n} days old",
  "aiaic.gs.mandi_age.one": "1 day old",
  "aiaic.gs.trip_not_in_price":
    "Your cost to bring the lot to the collection point is not in the buyer's price.",
  "aiaic.gs.gathered": "{joined} of {target} ({pct}%)",
  "aiaic.gs.farmers": "From {n} farmers · still wanted: {left}",
  "aiaic.gs.farmers.one": "From 1 farmer · still wanted: {left}",
  "aiaic.gs.joined_title": "Joined for the buyer",
  "aiaic.gs.left_short": "still wanted: {left}",
  "aiaic.gs.invited.until": "Invited: answer by {day}.",
  "aiaic.gs.invited.more_time": "More time given: answer by {day}.",
  "aiaic.gs.invited.done": "The buyer's offer for your lot.",
  "aiaic.gs.answered.yes": "You said yes: {qty} in the group.",
  "aiaic.gs.answered.no": "You said no. Nothing was sold; your lot is still yours.",
  "aiaic.gs.answered.expired":
    "The last day to answer, {day}, has passed. AIAIC's team may give more time.",
  "aiaic.gs.answered.waiting_until": "Accept or decline by {day}.",
  "aiaic.gs.answered.waiting": "Accept or decline.",
  "aiaic.gs.answered.more_time": "More time given: accept or decline by {day}.",
  "aiaic.gs.finalized.done":
    "The group is finalized: {joined} joined of the {target} the buyer wanted · farmers: {farmers}.",
  "aiaic.gs.finalized.called_off": "The group sale was called off. Nothing was sold from your lot.",
  "aiaic.gs.finalized.called_off_yours":
    "The group sale was called off. Your own sale stays as agreed, with its steps and its payment.",
  "aiaic.gs.called_off": "Your sale was called off. {reason}",
  "aiaic.gs.called_off_plain": "Your sale was called off.",
  "aiaic.gs.called_off_group": "The group sale was called off, and your sale too. {reason}",
  "aiaic.gs.called_off_group_plain": "The group sale was called off, and your sale too.",
  "aiaic.gs.finalized.waiting":
    "Farmers are still joining: {joined} of {target} so far. Once the answers are in, AIAIC's team decides: finalize, more time, more farmers or call off. Your own sale stays either way.",
  "aiaic.gs.finalized.todo":
    "{joined} of {target} joined so far. Once the answers are in, AIAIC's team decides: finalize, more time, more farmers or call off.",
  "aiaic.gs.collection.plan": "Hand over at {place}, {district} on {day}.",
  "aiaic.gs.collection.plan_no_day": "Hand over at {place}, {district}; the day is not set yet.",
  "aiaic.gs.collection.bring": "Bring your lot to {place}, {district} on {day}.",
  "aiaic.gs.collection.bring_no_day":
    "Bring your lot to {place}, {district}: AIAIC's team will tell you the day.",
  "aiaic.gs.collection.done": "Collected at {place}.",
  "aiaic.gs.collection.done_qty": "Collected at {place}: {qty} weighed.",
  "aiaic.gs.collection.handed_over": "Handed over.",
  "aiaic.gs.collection.not_now": "No collection: this sale was called off.",
  "aiaic.gs.collection.not_done":
    "The collection is recorded as not done: ask AIAIC's team on the Help page.",
  "aiaic.gs.paid.reached": "Your money reached your bank.",
  "aiaic.gs.paid.cancelled": "No payment: this sale was called off.",
  "aiaic.gs.paid.sent": "AIAIC is sending your money.",
  "aiaic.gs.paid.buyer_paid": "The buyer paid.",
  "aiaic.gs.paid.waiting": "The buyer's payment is awaited.",
  "aiaic.gs.accept": "Yes, join with {qty}",
  "aiaic.gs.accept_next":
    "Your lot joins the group sale. Once AIAIC's team finalizes it, you bring it to {place} on {day}.",
  "aiaic.gs.accept_next_no_day":
    "Your lot joins the group sale. Once AIAIC's team finalizes it, you bring it to {place}.",
  "aiaic.gs.accept_next_plain": "Your lot joins the group sale: that makes your sale.",
  "aiaic.gs.decline": "No, not this time",
  "aiaic.gs.decline_next": "Nothing is sold. Your lot stays yours, open for other buyers.",
  "aiaic.gs.confirm_accept": "Join the group sale with {qty}?",
  "aiaic.gs.confirm_accept_yes": "Yes, join",
  "aiaic.gs.confirm_decline": "Say no to this group sale?",
  "aiaic.gs.decline_final": "After a no, this invitation cannot be answered again in this app.",
  "aiaic.gs.wait": "Nothing to do now. This page updates by itself.",
  "aiaic.gs.give_destination": "Give your UPI ID or bank account",
  "aiaic.gs.no_facts":
    "This offer is part of a group sale, but AIAIC's answer does not hold the group's details. The offer can still be answered.",
  "aiaic.gs.record": "Every step recorded on your sale ({n})",
  "aiaic.offers.closed_title": "Closed offers",
  "aiaic.offer.closed.lot_sold": "Your lot was sold to another offer, so this one closed.",
  "aiaic.offer.closed.listing_withdrawn": "Your lot was taken off sale, so this offer closed.",
  "aiaic.offer.closed.pool_filled":
    "Other farmers filled the buyer's request first, so this invitation closed. Nothing was sold from your lot.",
  "aiaic.offer.closed.pool_closed":
    "The group sale closed before you answered, so this invitation closed. Nothing was sold from your lot.",
  "aiaic.offer.closed.pool_finalized":
    "The group sale was finalized before you answered, so this invitation closed. Nothing was sold from your lot.",
  "aiaic.offer.closed.pool_called_off":
    "The group sale was called off, so this invitation closed. Nothing was sold from your lot.",
  "aiaic.offer.closed.pool_resized":
    "The group sale asked you for another quantity: this invitation closed, and its new one is in your offers.",
  "aiaic.offer.closed.other": "This offer is closed.",
  "aiaic.offer.why_not.other": "This offer cannot be accepted now.",
  "aiaic.notice.offer": "a new offer, {qty} at {price} a quintal.",
  "aiaic.notice.more_time":
    "more time to answer the offer of {qty} at {price} a quintal: you can answer until {day}.",
  "aiaic.notice.more_time_no_day": "more time to answer the offer of {qty} at {price} a quintal.",
  "aiaic.notice.step.done": "{stage}: done.",
  "aiaic.notice.step.pending": "{stage}: waiting.",
  "aiaic.notice.step.failed": "{stage}: not done.",
  "aiaic.notice.step.other": "{stage}: there is news.",
  "aiaic.notice.step_other": "a step of your sale",
  "aiaic.notice.step_corrected": "{stage}: recorded in error, corrected by AIAIC's team",
  "aiaic.notice.problem": "a problem on delivery: {kind}.",
  "aiaic.notice.practice": "(practice)",
  // the Crowe round's AUD-ANN-F6 (lane A3, 3 Dec 2026): a sale's notice names the sale by its short reference
  "aiaic.notice.sale_ref": "Sale reference",
  "aiaic.notice.cancelled": "your sale of {qty} was called off.",
  "aiaic.notice.cancelled_no_qty": "your sale was called off.",
  "aiaic.notice.lot_open_again": "Your lot takes offers again.",
  "aiaic.share.title": "What buyers see about you",
  "aiaic.share.name_on": "Your name: shown to buyers",
  "aiaic.share.name_off": "Your name: not shown to buyers",
  "aiaic.share.never_phone": "AIAIC never shows buyers your phone number.",
  "aiaic.share.sees.toggle": "What buyers see now ({n})",
  "aiaic.share.sees.offer_and_order_terms":
    "The buyer of each offer and order to you: its crop, quantity, grade, price and handover",
  "aiaic.share.sees.district": "Your district",
  "aiaic.share.sees.state": "Your state (not your district)",
  "aiaic.share.sees.lot_crop": "Your lots' crop",
  "aiaic.share.sees.lot_quantity_left": "How much of each lot is left",
  "aiaic.share.sees.lot_min_lot": "The least each lot sells",
  "aiaic.share.sees.lot_days": "The days each lot is ready",
  "aiaic.share.sees.lot_taluka": "Your lots' taluka",
  "aiaic.share.sees.lot_grade": "The grade you gave each lot",
  "aiaic.share.sees.lot_asking_price": "Your asking price for each lot",
  "aiaic.share.sees.other": "One more fact this app has no name for",
  "aiaic.share.not_held.phone":
    "Your phone number: AIAIC holds none for buyers, so it is never shown.",
  "aiaic.share.not_held.village": "Your village: AIAIC holds none, so it is never shown.",
  "aiaic.share.q": "Show your name to buyers?",
  "aiaic.share.again":
    "AIAIC changed these words after you said yes. Your name is not shown until you say yes again.",
  "aiaic.share.changed_now":
    "AIAIC changed these words just now. Read them, then choose again. Nothing was changed.",
  "aiaic.share.see": "Buyers see",
  "aiaic.share.would_see": "Buyers would see",
  "aiaic.share.practice_name": "A practice name, never your own",
  "aiaic.share.farmer_of_district": "“A farmer of” your district",
  "aiaic.share.farmer_of_state": "“A farmer of” your state",
  "aiaic.share.yes": "Show my name to buyers",
  "aiaic.share.no": "No, keep it hidden",
  "aiaic.share.no_done": "Your name stays hidden. Nothing was sent.",
  "aiaic.share.stop": "Stop showing my name",
  "aiaic.share.on_since": "Shown since {day}.",
  "aiaic.share.done_on": "Buyers who look at your lots now see your name.",
  "aiaic.share.done_off":
    "Buyers no longer see your name. A buyer who saw it before may remember it.",
  "aiaic.share.on_held": "You said yes, but buyers do not see your name now:",
  "aiaic.share.why.field_not_held":
    "AIAIC holds no such fact of yours, so it is never shown to buyers.",
  "aiaic.share.why.no_name_held": "Your AIAIC account holds no name, so there is no name to show.",
  "aiaic.share.why.name_holds_a_number":
    "Your account's name holds a number, so AIAIC never shows it to buyers.",
  "aiaic.share.why.switched_off": "AIAIC's team has switched farmers' names off for buyers.",
  "aiaic.share.why.not_open_yet":
    "Showing a farmer's name to buyers is not open yet: AIAIC opens it once its words have been read by a lawyer and by native readers of Marathi and Hindi.",
  "aiaic.share.why.grievance_contact_not_set":
    "AIAIC has not yet named whom you can ask about this choice: it opens once it has.",
  "aiaic.share.why.no_notice":
    "AIAIC sent no words to read for this choice, so it cannot be given now.",
  "aiaic.share.why.other": "AIAIC does not offer this choice now.",
  "aiaic.share.reading": "Reading what buyers see...",
  "aiaic.share.sign_in": "Sign in to see what buyers see about you, and to choose.",
  "aiaic.notice.buyer_paid":
    "the buyer has paid in full. AIAIC has received {rs} for you. It is not in your account yet.",
  "aiaic.notice.buyer_paid_no_rs":
    "the buyer has paid in full. AIAIC has received your money. It is not in your account yet.",
  "aiaic.notice.buyer_said_arrived": "the buyer said it arrived.",
  "aiaic.journey.buyer_said_arrived": "The buyer said it arrived",
  "aiaic.money.step.holds": "AIAIC holds your money",
  "aiaic.money.holds.line":
    "The buyer has paid. AIAIC has received {rs} for you and holds it. It is not in your account yet.",
  // lane D1's WI-A11 (lane A3, 3 Dec 2026): the team's record of a smaller send to her, made in the payment company's
  // dashboard
  "aiaic.money.smaller_send":
    "AIAIC's team recorded a send of {rs} to you, made in the payment company's dashboard on {day}. This is the team's record: check your bank's message.",
  "aiaic.money.smaller_send_ref": "Its reference, to give your bank:",
  "aiaic.money.utr": "UTR",
  "aiaic.money.holds.line_no_rs":
    "The buyer has paid. AIAIC has received your money and holds it. It is not in your account yet.",
  "aiaic.money.holds.since": "With AIAIC since {day}.",
  "aiaic.money.holds.waits_for.pickup": "AIAIC's team sends it once the pickup is recorded.",
  "aiaic.money.holds.waits_for.your_details":
    "Give your UPI ID or bank account below; AIAIC's team sends it then.",
  "aiaic.money.holds.waits_for.aiaic_team": "AIAIC's team will send it to you.",
  "aiaic.money.holds.waits_for.problem":
    "A problem was reported about the delivery. AIAIC's team is looking; your money stays with AIAIC until it is settled.",
  "aiaic.money.holds.waits_for.aiaic_team_again":
    "The last send did not reach you. AIAIC's team will send it again.",
  "aiaic.money.holds.waits_for.provider": "AIAIC's payments provider is getting it ready to send.",
  "aiaic.money.holds.waits_for.not_known":
    "AIAIC's team is checking; your money stays with AIAIC until then.",
  // 29 Nov 2026, lane A2b: her trip (item 1) and the UTR refusal (item 4); the mr and hi lines are drafts
  "aiaic.trip.title": "Transport for this sale",
  "aiaic.trip.stage.requested": "You asked AIAIC",
  "aiaic.trip.stage.confirmed": "Price confirmed",
  "aiaic.trip.stage.assigned": "The transporter said yes",
  "aiaic.trip.stage.picked_up": "Picked up",
  "aiaic.trip.stage.in_transit": "On the way",
  "aiaic.trip.stage.delivered": "Delivered",
  "aiaic.trip.stage.problem": "A problem is reported",
  "aiaic.trip.stage.called_off": "Called off",
  "aiaic.trip.stage.other": "AIAIC changed this trip",
  "aiaic.trip.do.team_price": "AIAIC's team confirms the price next; you pay only after that.",
  "aiaic.trip.do.team_transporter": "AIAIC's team asks a transporter next.",
  "aiaic.trip.do.transporter_yes": "The transporter says yes or no next.",
  "aiaic.trip.do.pay": "Pay for the trip now.",
  "aiaic.trip.do.hand_over": "Paid. Hand your produce to the transporter on the day agreed.",
  "aiaic.trip.do.team_after_yes": "The transporter said yes; AIAIC's team arranges the rest.",
  "aiaic.trip.do.paid_next": "Paid. AIAIC's team agrees the day and the place of the pickup next.",
  "aiaic.trip.do.part_paid": "Part paid: AIAIC's team looks at this trip's payment with you.",
  "aiaic.trip.do.stopped":
    "The transporter said yes, but this trip cannot be paid now, so it stops here.",
  "aiaic.trip.do.on_the_way": "Your produce is on its way.",
  "aiaic.trip.do.delivered": "Your produce reached the buyer.",
  "aiaic.trip.do.problem": "AIAIC's team looks at the problem with you.",
  "aiaic.trip.do.called_off": "This trip is called off.",
  "aiaic.trip.do.called_off_paid":
    "This trip is called off after you paid: AIAIC owes you what you paid, and its team makes the refund in Cashfree's dashboard.",
  "aiaic.trip.do.other": "AIAIC changed this trip: its team tells you what comes next.",
  "aiaic.trip.route": "{from} to {to}, for {day}",
  "aiaic.trip.price": "AIAIC's confirmed price: {price}",
  "aiaic.trip.estimate": "AIAIC's estimate: {low} to {high}. Not a quote.",
  "aiaic.trip.no_estimate.not_placed":
    "AIAIC does not hold where one end of the trip is: it gives no estimate.",
  "aiaic.trip.no_estimate.same_place": "Both ends of the trip are one place: no estimate.",
  "aiaic.trip.no_estimate.other": "AIAIC gives no estimate for this trip.",
  "aiaic.trip.covers.loading.in": "loading included",
  "aiaic.trip.covers.loading.out": "loading not included",
  "aiaic.trip.covers.tolls.in": "tolls included",
  "aiaic.trip.covers.tolls.out": "tolls not included",
  "aiaic.trip.covers.other": "what it covers: ask AIAIC's team",
  "aiaic.trip.covers.from": "from {point}",
  "aiaic.trip.point.her_farm": "your farm",
  "aiaic.trip.point.her_village": "your village",
  "aiaic.trip.point.collection_point": "the collection point",
  "aiaic.trip.point.mandi": "the mandi",
  "aiaic.trip.point.other": "another place agreed",
  "aiaic.trip.transporter": "Transporter:",
  "aiaic.trip.arranged": "Agreed: {day}, at {point}",
  "aiaic.trip.arranged_practice": "Agreed on paper (practice): {day}, at {point}",
  "aiaic.trip.money.holds": "AIAIC holds {rs} for you on this sale.",
  "aiaic.trip.money.left": "After this trip's price, {rs} would be left.",
  "aiaic.trip.note.trip_price_confirmed_before_pay": "AIAIC confirms the price before you pay.",
  "aiaic.trip.note.trip_is_a_vehicle_of_its_own":
    "This price is for a vehicle of your own: each trip AIAIC arranges is one vehicle.",
  "aiaic.trip.note.aiaic_does_not_insure_produce":
    "AIAIC does not insure produce; if something goes wrong on the way, AIAIC's team looks at it with you.",
  "aiaic.trip.note.transporter_takes_no_money_from_you":
    "The transporter must not ask you for money. If it does, tell AIAIC.",
  "aiaic.trip.note.trip_price_above_share_of_sale":
    "This trip's price is more than {pct}% of what this sale brings you.",
  "aiaic.trip.note.other": "AIAIC adds a note to this trip that this app has no words for.",
  "aiaic.trip.payment.no_link": "Nothing paid for this trip.",
  "aiaic.trip.payment.link_being_made": "Your link is being made.",
  "aiaic.trip.payment.link_created": "Your link is made: not paid.",
  "aiaic.trip.payment.partially_paid": "Part paid.",
  "aiaic.trip.payment.paid": "Paid.",
  "aiaic.trip.payment.link_expired": "Your link ran out.",
  "aiaic.trip.payment.link_cancelled": "Your link was cancelled.",
  "aiaic.trip.payment.link_refused": "Cashfree did not make your link.",
  "aiaic.trip.payment.link_not_known": "AIAIC's team checks whether your link was made.",
  "aiaic.trip.payment.other": "AIAIC's team reads this trip's payment.",
  "aiaic.trip.why_not.price_not_confirmed": "AIAIC confirms the price before you pay.",
  "aiaic.trip.why_not.trip_not_assigned": "You pay once the transporter says yes.",
  "aiaic.trip.why_not.transport_real_not_approved":
    "Real trips wait for the owner's approvals; practice trips run now.",
  "aiaic.trip.why_not.live_keys_no_rehearsal": "Practice trips have no payment on this server.",
  "aiaic.trip.why_not.fee_rule_not_set":
    "This server has no payment fee rule: AIAIC's team sets it.",
  "aiaic.trip.why_not.payment_not_configured":
    "This server takes no payments: AIAIC's team connects Cashfree.",
  "aiaic.trip.why_not.live_payments_not_approved":
    "Real payments on this server wait for the owner's approval.",
  "aiaic.trip.why_not.test_keys_rehearsal_orders_only":
    "This server takes test payments for practice trips only.",
  "aiaic.trip.why_not.trip_link_being_made": "Your link is being made: look again in a minute.",
  "aiaic.trip.why_not.other": "AIAIC says this trip cannot be paid now.",
  "aiaic.trip.pay.title": "Pay for the trip",
  "aiaic.trip.pay.press": "Pay {amount} for the trip",
  "aiaic.trip.pay.link": "Pay {amount} at Cashfree",
  "aiaic.trip.pay.until": "The link is open until {day}.",
  "aiaic.trip.pay.amount": "Amount",
  "aiaic.trip.pay.phone": "Your 10-digit mobile number",
  "aiaic.trip.pay.phone_title": "Your mobile number",
  "aiaic.trip.pay.phone_missing": "Type your 10-digit mobile number.",
  "aiaic.trip.pay.ended": "The trip ended while its link was being made: there is nothing to pay.",
  "aiaic.trip.pay.refused_link":
    "Cashfree did not make the link: open this page again to try once more.",
  "aiaic.trip.pay.no_answer":
    "Cashfree did not answer: AIAIC's team checks whether the link was made.",
  "aiaic.trip.check_title": "Check, then press once",
  "aiaic.trip.handed.open": "I handed it over",
  "aiaic.trip.handed.ask": "Did this transporter take your produce?",
  "aiaic.trip.handed.action": "Yes, I handed it over",
  "aiaic.trip.handed.next": "AIAIC keeps your word: it confirms the pickup.",
  "aiaic.trip.handed.again": "You said this already: AIAIC keeps your first word.",
  "aiaic.trip.off.open": "Call it off",
  "aiaic.trip.off.title": "Call this trip off",
  "aiaic.trip.off.reason": "Why are you calling it off?",
  "aiaic.trip.off.r.not_needed_now": "I do not need it now",
  "aiaic.trip.off.r.found_my_own": "I found my own transport",
  "aiaic.trip.off.r.price_too_high": "The price is too high",
  "aiaic.trip.off.r.other": "Another reason",
  "aiaic.trip.off.keep": "Keep the trip",
  "aiaic.trip.off.action": "Call this trip off",
  "aiaic.trip.off.after_yes":
    "The transporter has said yes: AIAIC's team decides the call-off and tells you.",
  "aiaic.trip.off.done": "The trip is called off.",
  "aiaic.trip.off.asked": "AIAIC's team has your call-off and decides it; you are told.",
  "aiaic.trip.ask.open": "Ask AIAIC for transport",
  "aiaic.trip.ask.title": "Ask AIAIC for transport",
  "aiaic.trip.ask.day": "Which day do you want the trip?",
  "aiaic.trip.ask.day.tomorrow": "Tomorrow",
  "aiaic.trip.ask.day.in_three": "In three days",
  "aiaic.trip.ask.day.in_a_week": "In a week",
  "aiaic.trip.ask.day.other": "Another day",
  "aiaic.trip.ask.day_list": "Choose the day",
  "aiaic.trip.ask.day_range": "Choose a day from {from} to {to}.",
  "aiaic.trip.ask.close": "Close",
  "aiaic.trip.ask.order": "For your sale",
  "aiaic.trip.ask.said":
    "AIAIC's estimate is not a quote: AIAIC confirms the price before you pay.",
  "aiaic.trip.ask.own_vehicle":
    "The price AIAIC confirms is for a vehicle of your own: each trip AIAIC arranges is one vehicle.",
  "aiaic.trip.ask.action": "Ask AIAIC for this trip",
  "aiaic.trip.ask.next":
    "AIAIC's team confirms the price next; you pay once a transporter has said yes.",
  "aiaic.trip.ask.already": "You asked AIAIC for this trip already.",
  "aiaic.trip.ask.other_side": "The buyer asked AIAIC for this order's trip: {stage}, for {day}.",
  "aiaic.trip.refused.the_buyer_collects":
    "Your order says the buyer collects: you pay nothing for transport. If the buyer does not come, tell AIAIC.",
  "aiaic.trip.refused.order_called_off": "This sale was called off: it takes no trip.",
  "aiaic.trip.refused.order_delivered": "This sale is delivered: it takes no trip.",
  "aiaic.trip.refused.order_past_pickup":
    "Your produce has left on this sale: a trip is asked before the pickup.",
  "aiaic.trip.refused.collection_point_not_held":
    "This sale names a collection point AIAIC holds no place for: AIAIC's team arranges the handover.",
  "aiaic.trip.refused.order_has_a_transporter":
    "AIAIC's team has already given this sale a transporter: ask AIAIC's team about its trip.",
  "aiaic.trip.refused.transport_real_not_approved":
    "Real trips wait for the owner's approvals; practice trips run now.",
  "aiaic.trip.refused.transport_paused":
    "AIAIC's team has paused new transport requests here: ask AIAIC's team.",
  "aiaic.trip.refused.wanted_on_invalid": "Choose a day from today within the days AIAIC allows.",
  // route 21 since AIAIC's lane D2 (3 Dec 2026, lane A3): a real trip's press without its language
  "aiaic.trip.refused.shown_in_required":
    "AIAIC needs to know the language you read its sentence in: open this page again and pay from it.",
  // her lot's own trip (3 Dec 2026, lane A3; AIAIC's lane R7)
  "aiaic.trip.lot.title": "A vehicle for this lot",
  "aiaic.trip.lot.ask_open": "Ask AIAIC for a vehicle to take this lot to a mandi or a warehouse",
  "aiaic.trip.lot.place": "Where should it go?",
  "aiaic.trip.lot.place_reading": "Reading AIAIC's list of mandis…",
  "aiaic.trip.lot.place_none": "AIAIC lists no mandi near this lot's district.",
  "aiaic.trip.lot.place_again":
    "The place you chose is no longer in AIAIC's list: choose where it goes again.",
  "aiaic.trip.lot.place_mandis": "A mandi near your lot",
  "aiaic.trip.lot.place_warehouses":
    "A registered warehouse in your lot's district (WDRA's list; each name as WDRA prints it)",
  "aiaic.trip.lot.practice":
    "Your account is a practice account: this trip is practice, no vehicle comes and no money moves.",
  "aiaic.trip.lot.real":
    "AIAIC arranges a real trip only while its owner has opened real trips: if they are closed, AIAIC says so when you ask.",
  "aiaic.trip.lot.action": "Ask for this trip",
  "aiaic.trip.lot.arrived.open": "It arrived",
  "aiaic.trip.lot.arrived.ask": "Your lot reached the place it was going to",
  "aiaic.trip.lot.arrived.action": "Yes, it arrived",
  "aiaic.trip.lot.arrived.done": "AIAIC recorded your lot as delivered.",
  "aiaic.trip.lot.arrived.word_only":
    "AIAIC keeps your word. The delivery is recorded once the transporter's pickup is.",
  "aiaic.trip.lot.arrived.already_delivered":
    "AIAIC keeps your word. Your lot's delivery was recorded already.",
  "aiaic.trip.lot.arrived.kept": "AIAIC keeps your word.",
  "aiaic.trip.lot.arrived.again": "You said this before: AIAIC kept your word then.",
  "aiaic.trip.lot.problem.open": "A problem on the road",
  "aiaic.trip.lot.problem.kind": "What went wrong?",
  "aiaic.trip.lot.problem.action": "Tell AIAIC's team",
  "aiaic.trip.lot.problem.done": "AIAIC's team is told of the problem on your lot's trip.",
  "aiaic.trip.refused.lot_trips_off": "AIAIC's team has turned off trips for a lot here.",
  "aiaic.trip.refused.lot_not_open":
    "This lot is not open for sale, so no trip can be asked for it.",
  "aiaic.trip.refused.place_not_held":
    "AIAIC does not hold that place: choose a mandi from AIAIC's list.",
  "aiaic.trip.refused.mandi_not_held":
    "AIAIC's list holds no mandi of that name: choose one from the list.",
  "aiaic.trip.refused.mandi_ambiguous":
    "Two mandis in AIAIC's list share that name: choose the one in your district.",
  "aiaic.trip.refused.warehouse_not_held": "AIAIC's list holds no such warehouse.",
  "aiaic.trip.refused.lot_not_found": "This lot is no longer here.",
  "aiaic.trip.refused.trip_not_accepted":
    "No transporter has said yes to this trip: your lot can arrive only after one carries it.",
  "aiaic.trip.refused.lot_on_its_trip":
    "This lot is on its own trip, so it cannot be sold through AIAIC now.",
  "aiaic.trip.refused.price_not_confirmed": "AIAIC confirms the price before you pay.",
  "aiaic.trip.refused.trip_not_assigned": "You pay once the transporter says yes.",
  "aiaic.trip.refused.trip_called_off": "This trip was called off.",
  "aiaic.trip.refused.already_paid": "This trip is paid already: no other link is made.",
  "aiaic.trip.refused.fee_rule_not_set":
    "This server has no payment fee rule: AIAIC's team sets it.",
  "aiaic.trip.refused.payment_not_configured":
    "This server takes no payments: AIAIC's team connects Cashfree.",
  "aiaic.trip.refused.live_payments_not_approved":
    "Real payments on this server wait for the owner's approval.",
  "aiaic.trip.refused.test_keys_rehearsal_orders_only":
    "This server takes test payments for practice trips only.",
  "aiaic.trip.refused.live_keys_no_rehearsal": "Practice trips have no payment on this server.",
  "aiaic.trip.refused.unknown_notice_version":
    "AIAIC's sentence about your phone changed: read it again, then press Pay.",
  "aiaic.trip.refused.payer_phone_invalid":
    "Type the 10-digit mobile number Cashfree's page will show.",
  "aiaic.trip.refused.phone_not_needed_for_practice": "A practice trip asks for no phone number.",
  "aiaic.trip.refused.phone_notice_missing":
    "AIAIC's sentence about your phone did not reach this page, so nothing can be paid here. Open this page again.",
  "aiaic.trip.refused.trip_link_being_made": "Your link is being made: look again in a minute.",
  "aiaic.trip.refused.trip_not_found": "AIAIC finds no trip of yours here: open your sale again.",
  "aiaic.trip.refused.the_buyer_confirms":
    "On your sale's trip the buyer says it arrived: tell AIAIC's team of a problem.",
  "aiaic.trip.refused.trip_picked_up":
    "Your produce has been picked up: tell AIAIC's team of any problem.",
  "aiaic.notice.trip.confirmed": "AIAIC confirmed your trip's price.",
  "aiaic.notice.trip.assigned": "The transporter said yes to your trip.",
  "aiaic.notice.trip.called_off": "Your trip was called off.",
  "aiaic.notice.trip.why.requester_called_off": "It was called off at your request.",
  "aiaic.notice.trip.why.no_transporter": "No transporter could take it.",
  "aiaic.notice.trip.why.order_called_off": "Its sale was called off.",
  "aiaic.notice.trip.why.consent_withdrawn": "You withdrew your consent to sell through AIAIC.",
  "aiaic.notice.trip.why.transporter_declined": "The transporter said no.",
  "aiaic.notice.trip.why.listing_withdrawn": "Its lot was taken off sale.",
  "aiaic.notice.trip.refund_owed":
    "What you paid for it is owed back to you: AIAIC's team makes the refund in Cashfree's dashboard.",
  "aiaic.notice.trip.picked_up": "Your produce was picked up.",
  "aiaic.notice.trip.in_transit": "Your produce is on its way.",
  "aiaic.notice.trip.delivered": "Your trip reached its end.",
  "aiaic.notice.trip.problem": "A problem is reported on your trip.",
  "aiaic.notice.trip.paid": "Your trip is paid.",
  "aiaic.notice.trip.other": "Your trip changed: open your sale to see it.",
  // what AIAIC's team did on her contact path (3 Dec 2026, lane A3; AIAIC's E-CONTACT-NOTICE)
  "aiaic.notice.contact.farmer_reached": "AIAIC's team spoke with you about this sale.",
  "aiaic.notice.contact.farmer_no_answer":
    "AIAIC's team tried to call you about this sale and could not reach you.",
  "aiaic.notice.contact.farmer_wrong_number":
    "AIAIC's team could not call you about this sale: the number given did not reach you.",
  "aiaic.notice.contact.buyer_reached": "AIAIC's team spoke with the buyer about this sale.",
  "aiaic.notice.contact.buyer_no_answer":
    "AIAIC's team called the buyer about this sale; nobody answered.",
  "aiaic.notice.contact.arranged": "AIAIC's team arranged the pickup with the buyer.",
  "aiaic.notice.contact.arranged_day": "AIAIC's team arranged the pickup with the buyer for {day}.",
  "aiaic.notice.contact.could_not_reach":
    "AIAIC's team could not reach you about this sale. Check the number you gave for it.",
  "aiaic.notice.contact.report_looked_into":
    "AIAIC's team looked into your report about the buyer.",
  "aiaic.notice.contact.outcome.buyer_spoken_to": "AIAIC's team spoke to the buyer.",
  "aiaic.notice.contact.outcome.buyer_number_removed":
    "The buyer's number was taken off this sale.",
  "aiaic.notice.contact.outcome.kept_only": "Your report is kept.",
  "aiaic.notice.contact.outcome.nothing_found": "Nothing was found.",
  "aiaic.notice.contact.other":
    "AIAIC's team did something about calls on this sale: open your sale to see it.",
  // Listen: read aloud by the phone's own voice (3 Dec 2026, lane A3, A-LISTEN); each language names itself
  "aiaic.listen.play": "Listen",
  "aiaic.listen.stop": "Stop",
  "aiaic.listen.no_voice": "This phone has no voice to read this aloud in English.",
  "aiaic.refused.utr_already_recorded":
    "This bank reference (UTR) is already recorded for another transfer: AIAIC's team checks it.",
  // HER CONTACT CHOICE AFTER A SALE (lane A4, 3 Dec 2026; AIAIC's contract 17e): her card's words
  "aiaic.contact.title": "How you are reached about this sale",
  "aiaic.contact.ask": "How should the pickup and the payment be arranged? Choose one.",
  "aiaic.contact.open": "Choose how you are reached",
  "aiaic.contact.change": "Change how I am reached",
  "aiaic.contact.not_now": "Not now",
  "aiaic.contact.notice": "AIAIC's words about your number (version {version})",
  "aiaic.contact.no_notice":
    "AIAIC sent no words about your number for this sale, so no choice can be made here now.",
  "aiaic.contact.opt.with_buyer": "Call the buyer yourself",
  "aiaic.contact.opt.with_buyer.what":
    "AIAIC shows you the buyer's business number on this sale, and keeps no number of yours. When you call, the buyer sees your number and can keep it: AIAIC cannot take it back, or stop the buyer from ever calling you again.",
  "aiaic.contact.opt.with_buyer.go": "Show me the buyer's number",
  "aiaic.contact.opt.aiaic": "An AIAIC person calls you and helps arrange it",
  "aiaic.contact.opt.aiaic.what":
    "Only the AIAIC staff named for these calls see your number. They call you, call the buyer, and help you agree the pickup and the payment. They never give your number to the buyer: they tell the buyer only the place and the day you agree.",
  "aiaic.contact.opt.aiaic.start": "Type my mobile number",
  "aiaic.contact.opt.aiaic.practice":
    "This is a practice sale: AIAIC keeps no number for it, and nobody calls.",
  "aiaic.contact.opt.aiaic.go_practice": "Choose an AIAIC person (practice: no number)",
  "aiaic.contact.number": "Your mobile number (10 digits)",
  "aiaic.contact.number_bad":
    "This does not look like a 10-digit mobile number. Check it and type it again.",
  "aiaic.contact.next": "Next",
  "aiaic.contact.read_back": "Is this your number?",
  "aiaic.contact.give": "Yes, give this number to AIAIC",
  "aiaic.contact.change_it": "No, change it",
  "aiaic.contact.never_asked":
    "No one from AIAIC will ask you for an OTP, a PIN or a password, or for your bank or UPI details on a phone call, or ask you to send money or to approve a payment request in your UPI app.",
  "aiaic.contact.saved": "Your choice reached AIAIC.",
  "aiaic.contact.line": "AIAIC's line: {line} ({days}, {hours}).",
  "aiaic.contact.help_line":
    "To stop sharing your number or to report the buyer, you can also call {line} ({days}, {hours}).",
  "aiaic.contact.why_not.path_off_here": "AIAIC does not offer this for this sale.",
  "aiaic.contact.why_not.buyer_is_a_person":
    "This buyer is a person buying for themselves: AIAIC keeps no way to reach them, so nobody can arrange the pickup or the payment with you through AIAIC.",
  "aiaic.contact.why_not.buyer_has_no_business_phone":
    "This buyer has no business number that AIAIC has checked and may show you.",
  "aiaic.contact.why_not.buyer_shown_to_enough_farmers_today":
    "AIAIC shows one buyer's number to only a few farmers each day, and has reached that today. Choose an AIAIC person, or look again tomorrow.",
  "aiaic.contact.why_not.other": "This is not offered for this sale.",
  "aiaic.contact.why_not_choose.order_closed":
    "This sale is over or was called off: there is nothing to choose for it.",
  "aiaic.contact.why_not_choose.contact_path_off":
    "AIAIC does not offer a way to reach you about this sale.",
  "aiaic.contact.why_not_choose.contact_not_configured":
    "AIAIC does not offer a way to reach you about this sale.",
  "aiaic.contact.why_not_choose.aiaic_not_offered": "Neither way is offered for this sale.",
  "aiaic.contact.why_not_choose.other": "No choice can be made for this sale now.",
  "aiaic.contact.state.off":
    "Nobody can reach you about this sale through AIAIC: AIAIC gives no one your phone number or address.",
  "aiaic.contact.state.none":
    "You have not chosen how the pickup and the payment are arranged. Until you do, nobody can reach you about this sale through AIAIC.",
  "aiaic.contact.state.with_buyer":
    "You chose to call the buyer yourself. The buyer's business number: {phone}. Call the buyer to agree the pickup and the payment.",
  "aiaic.contact.state.with_buyer_practice":
    "You chose to call the buyer yourself. This is a practice sale: AIAIC shows no buyer's number for it.",
  "aiaic.contact.state.with_buyer_no_number":
    "You chose to call the buyer yourself. AIAIC shows no buyer's number for this sale right now.",
  "aiaic.contact.buyer_keeps_it":
    "If you have called this buyer, the buyer has your number: AIAIC cannot take it back. If they trouble you, report it below.",
  "aiaic.contact.state.aiaic_waiting":
    "An AIAIC person will call you on your number ending {hint}.",
  "aiaic.contact.state.aiaic_tried":
    "An AIAIC person tried to call you on {day} and could not reach you. Your number ends {hint}: if it is wrong, change it.",
  "aiaic.contact.state.aiaic_talking": "An AIAIC person spoke with you on {day}.",
  "aiaic.contact.state.aiaic_arranged": "Arranged with AIAIC's help: the pickup is on {day}.",
  "aiaic.contact.state.aiaic_arranged_no_day": "Arranged with AIAIC's help.",
  "aiaic.contact.state.aiaic_gave_up":
    "AIAIC could not reach you on your number ending {hint}. Check the number, or choose again.",
  "aiaic.contact.state.aiaic_practice":
    "You chose an AIAIC person to help. This is a practice sale: AIAIC keeps no number for it, and nobody calls.",
  "aiaic.contact.call_code":
    "A real AIAIC caller first tells you these four digits: {code}. If a caller does not say them, it is not AIAIC: end the call.",
  "aiaic.contact.seen.none": "AIAIC's staff have not looked at your number.",
  "aiaic.contact.seen.one": "AIAIC's staff looked at your number once, on {day}.",
  "aiaic.contact.seen.many": "AIAIC's staff looked at your number {n} times, last on {day}.",
  "aiaic.contact.state.number_unreadable.aiaic_arranges":
    "Your number for this sale could not be read. Type it again to be reached.",
  "aiaic.contact.state.number_unreadable.with_buyer":
    "AIAIC cannot show this buyer's number right now. Choose again how the pickup and the payment are arranged.",
  "aiaic.contact.state.other":
    "AIAIC holds how you are reached about this sale in a way this app has no words for.",
  "aiaic.contact.ended.stopped":
    "You stopped sharing your number for this sale on {day}. AIAIC keeps no number of yours for it.",
  "aiaic.contact.ended.order_called_off":
    "This sale was called off, so AIAIC keeps no number of yours for it.",
  "aiaic.contact.ended.sale_over":
    "This sale is over: AIAIC no longer shows your number to anyone, and deletes it from its records.",
  "aiaic.contact.ended.buyer_number_removed":
    "AIAIC stopped showing this buyer's number. Choose again how the pickup and the payment are arranged.",
  "aiaic.contact.ended.number_unreadable":
    "Your number for this sale could not be read, so this ended. Choose again to be reached.",
  "aiaic.contact.ended.other": "How you were reached about this sale has ended.",
  "aiaic.contact.ended.practice":
    "How you were reached about this practice sale has ended. AIAIC kept no number for it.",
  "aiaic.contact.stop": "Stop sharing my number",
  "aiaic.contact.stopped":
    "You stopped sharing your number. AIAIC has deleted it from its records.",
  "aiaic.contact.stopped_practice":
    "You stopped it. This is a practice sale: AIAIC kept no number for it.",
  "aiaic.contact.not_sharing": "You are not sharing your number for this sale.",
  "aiaic.contact.report": "Report the buyer",
  "aiaic.contact.report.title": "Report a problem with this buyer",
  "aiaic.contact.report.why": "What happened?",
  "aiaic.contact.report.reason.calls_too_often": "Calls me too often",
  "aiaic.contact.report.reason.calls_about_other_things":
    "Calls or messages me about things that are not this sale",
  "aiaic.contact.report.reason.pressure_on_the_sale":
    "Pressures me to change the price or the sale",
  "aiaic.contact.report.reason.abuse_or_threat": "Speaks badly to me or threatens me",
  "aiaic.contact.report.reason.asked_for_otp_or_money": "Asked me for an OTP, a PIN or money",
  "aiaic.contact.report.reason.buyer_not_answering": "The buyer's number does not answer",
  "aiaic.contact.report.reason.other": "Something else",
  "aiaic.contact.report.speak_q": "May AIAIC speak to this buyer about your report?",
  "aiaic.contact.report.keep_only": "No: only keep my report",
  "aiaic.contact.report.may_speak": "Yes: AIAIC may speak to this buyer",
  "aiaic.contact.report.speak_note":
    "If AIAIC speaks to the buyer, the buyer may guess that the report is yours. AIAIC never gives the buyer your name, your village or your number.",
  "aiaic.contact.report.stop_too": "Also stop sharing my number",
  "aiaic.contact.report.send": "Send the report",
  "aiaic.contact.report.close": "Close",
  "aiaic.contact.report.danger": "If you are in danger now, call {emergency}.",
  "aiaic.contact.report.done": "AIAIC has your report. A person from AIAIC will look at it.",
  "aiaic.contact.report.done_keep_only": "AIAIC will not speak to this buyer about it.",
  "aiaic.contact.report.not_kept":
    "AIAIC already has your reports about this sale from the last day, so this one was not kept.",
  "aiaic.contact.report.stopped_too": "You stopped sharing your number.",
  "aiaic.contact.refused.contact_path_off":
    "AIAIC does not take a choice of how you are reached for this sale. Nothing was kept.",
  "aiaic.contact.refused.contact_not_configured":
    "AIAIC does not take a choice of how you are reached for this sale. Nothing was kept.",
  "aiaic.contact.refused.with_buyer_not_offered":
    "Calling the buyer yourself is not offered for this sale: {why}",
  "aiaic.contact.refused.aiaic_not_offered":
    "An AIAIC person calling you is not offered for this sale: {why}",
  "aiaic.contact.refused.order_closed":
    "This sale is over or was called off: there is nothing to choose for it.",
  "aiaic.contact.refused.notice_changed":
    "AIAIC's words about your number have changed: read them again below, then choose again. Nothing was kept.",
  "aiaic.contact.refused.phone_not_a_mobile_number":
    "This does not look like a 10-digit mobile number. Check it and type it again.",
  "aiaic.contact.refused.number_required":
    "A 10-digit mobile number is needed for an AIAIC person to call you. Type it again.",
  "aiaic.contact.refused.read_back_required":
    'Check the number shown, then press "Yes, give this number to AIAIC".',
  "aiaic.contact.refused.no_number_for_this_choice":
    "For this choice AIAIC takes no number of yours.",
  "aiaic.contact.refused.number_on_a_rehearsal":
    "This is a practice sale: AIAIC keeps no number for it. Nothing was kept.",
  "aiaic.contact.refused.too_many_changes":
    "This was changed many times in the last day: try again in a day. You can always stop sharing your number.",
  "aiaic.contact.refused.reason_not_for_this_choice":
    "This reason fits only when you chose to call the buyer yourself.",
  "aiaic.contact.refused.order_not_found": "This sale is no longer here.",
  // push 3, lane LOC-ANN (14 Dec 2026): her location, the button, her searches
  "aiaic.location.button": "Start from a photo and my location",
  "aiaic.location.button_lead":
    "A photo of your crop and where your phone is now fill this form for you. You check each one, and nothing is used until you do.",
  "aiaic.location.photo.title": "Your crop's photo",
  "aiaic.location.photo.lead":
    "Take or choose one photo of your crop. It is checked only to name your crop.",
  "aiaic.location.photo.skip": "Go on without a photo",
  "aiaic.location.photo.taken": "Photo taken: it is checked once your place is set.",
  "aiaic.location.place.title": "Your place",
  "aiaic.location.place.reading": "Reading AIAIC's notice about your location…",
  "aiaic.location.place.asking": "Asking your phone where it is…",
  "aiaic.location.place.finding": "Finding your district and taluka…",
  "aiaic.location.confirm.title": "Is this your place?",
  "aiaic.location.confirm.district": "District",
  "aiaic.location.confirm.taluka": "Taluka",
  "aiaic.location.confirm.pick_district": "Choose your district",
  "aiaic.location.confirm.pick_taluka": "Choose your taluka",
  "aiaic.location.confirm.yes": "Use this place",
  "aiaic.location.check.title": "Your crop from the photo",
  "aiaic.location.result.title": "What was found",
  "aiaic.location.result.crop": "Crop",
  "aiaic.location.result.place": "Place",
  "aiaic.location.result.found": "Found",
  "aiaic.location.result.failed": "Not found",
  "aiaic.location.result.skipped": "Skipped",
  "aiaic.location.crop.found": "Crop found: {name}, as you confirmed.",
  "aiaic.location.crop.off": "Crop not found: the photo check is not available now.",
  "aiaic.location.crop.unreadable": "Crop not found: the photo could not be read.",
  "aiaic.location.crop.not_sure": "Crop not found: the check was not sure which crop this is.",
  "aiaic.location.crop.myself": "Crop skipped: you chose to pick it yourself.",
  "aiaic.location.crop.no_photo": "Crop skipped: you went on without a photo.",
  "aiaic.location.place.found": "Place found: {place}, as you confirmed.",
  "aiaic.location.place.not_shared": "Place not found: your phone did not share its location.",
  "aiaic.location.place.too_long": "Place not found: your phone took too long to tell where it is.",
  "aiaic.location.place.could_not_tell": "Place not found: your phone could not tell where it is.",
  "aiaic.location.place.cannot_ask":
    "Place not found: this page cannot ask your phone where it is.",
  "aiaic.location.place.nothing_near":
    "Place not found: no district or taluka was found near this point.",
  "aiaic.location.place.outside":
    "Place not found: this point is outside Maharashtra and Madhya Pradesh.",
  "aiaic.location.place.unavailable": "Place not found: the place service is not available now.",
  "aiaic.location.place.not_sent":
    "Place not found: your location was not sent, because this app reaches AIAIC over an address that is not protected.",
  "aiaic.location.place.myself": "Place skipped: you chose to pick it yourself.",
  "aiaic.location.fill.crop": "Choose your crop from the list",
  "aiaic.location.fill.place": "Choose your district and taluka",
  "aiaic.location.try_again": "Try again",
  "aiaic.location.fail.settings": "How to let your phone share its location",
  "aiaic.location.fail.settings_text":
    "In your browser's settings, open Site settings, then Location, and allow this site. Then press the button again.",
  "aiaic.location.keep.continue": "Continue",
  "aiaic.location.keep.saving": "Keeping your place…",
  "aiaic.location.keep.kept": "Your place is kept for next time.",
  "aiaic.location.keep.failed":
    "Your place could not be kept, so nothing was kept. Your advice is the same.",
  "aiaic.location.keep.again":
    "AIAIC's notice has changed: read it again, then tick the box if you still want your place kept.",
  "aiaic.location.notice.version": "Notice {version}",
  "aiaic.location.notice.read_in_own": "Read it in your language",
  "aiaic.location.notice.less": "Show less",
  "aiaic.location.notice.failed":
    "AIAIC's notice about your location could not be read now, so your location is not asked.",
  "aiaic.location.privacy": "this app's privacy page",
  "aiaic.location.choose_myself": "I will choose myself",
  "aiaic.location.forget": "Forget my location",
  "aiaic.location.forgotten": "Your location is forgotten.",
  "aiaic.location.kept.title": "Your kept place",
  "aiaic.location.kept.line": "{place}, kept on {day}",
  "aiaic.location.kept.phone_line": "{place}, kept on this phone only",
  "aiaic.location.consents.title": "Your location agreements",
  "aiaic.location.consent.line": "{purpose}: agreed on {day}, notice {version}",
  "aiaic.location.consent.ended": "ended on {day}",
  "aiaic.location.purpose.keep_account": "Kept with my account",
  "aiaic.location.purpose.keep_phone": "Kept on this phone",
  "aiaic.location.purpose.use_once": "Used once",
  "aiaic.location.trip.from.phone": "From this phone's location ({place})",
  "aiaic.location.trip.from.kept": "From your kept place ({place})",
  "aiaic.location.trip.change": "Change",
  "aiaic.location.trip.fell_back.phone":
    "This phone's location could not be used for this trip, so it is measured from your district as before.",
  "aiaic.location.trip.fell_back.kept":
    "Your kept place could not be used for this trip, so it is measured from your district as before.",
  "aiaic.location.your_location.phone": "This phone's location",
  "aiaic.location.your_location.kept": "Your kept place",
  "aiaic.location.trip.too_near.phone":
    "This mandi is at this phone's location: AIAIC cannot measure a trip this short. Ask a transporter for this one.",
  "aiaic.location.trip.too_near.kept":
    "This mandi is at your kept place: AIAIC cannot measure a trip this short. Ask a transporter for this one.",
  "aiaic.transport.note.from_your_location":
    "Measured from your location, rounded to about {rounded_m} m.",
  "aiaic.transport.note.from_your_location.phone":
    "Measured from this phone's location, rounded to about {rounded_m} m.",
  "aiaic.transport.note.from_your_location.kept":
    "Measured from your kept place, rounded to about {rounded_m} m.",
  "aiaic.transport.note.near_your_location":
    "The mandi is near your location: on a trip this short, the rounding of your location can change the distance.",
  "aiaic.transport.note.near_your_location.phone":
    "The mandi is near this phone's location: on a trip this short, the rounding of that location can change the distance.",
  "aiaic.transport.note.near_your_location.kept":
    "The mandi is near your kept place: on a trip this short, the rounding of that place can change the distance.",
  "aiaic.transport.note.near_your_location_warehouse":
    "The warehouse is near your location: on a trip this short, the rounding of your location can change the distance.",
  "aiaic.transport.note.near_your_location_warehouse.phone":
    "The warehouse is near this phone's location: on a trip this short, the rounding of that location can change the distance.",
  "aiaic.transport.note.near_your_location_warehouse.kept":
    "The warehouse is near your kept place: on a trip this short, the rounding of that place can change the distance.",
  "aiaic.refused.aiaic_location_needs_https":
    "Your location was not sent: this app reaches AIAIC over an address that is not protected. Choose your place from the lists.",
  "aiaic.refused.location_needs_sign_in": "Sign in to keep your place with your account.",
  "aiaic.searches.sell_this": "Sell this crop",
  "aiaic.searches.title": "From your searches",
  "aiaic.searches.scratch": "Start from scratch",
  "aiaic.searches.note":
    "Kept only on this phone: the crop, district, taluka and state of your last 10 answers in 30 days, each with its day (never the time, never your location).",
  "aiaic.searches.forget": "Forget my searches",
  "aiaic.searches.forgotten": "Your searches are forgotten.",
  "aiaic.location.cancel": "Back to the form",
  "aiaic.location.done.fill": "Fill the form",
  "aiaic.location.done.to_form": "Continue to the form",
  "aiaic.location.photo.checking_on": "Checking whether the photo check is on…",
  "aiaic.location.photo.off":
    "The photo check is not available now, so no photo is asked for. Your place is next.",
  "aiaic.location.check.another": "Another crop from the list",
  "aiaic.location.check.use_another": "Use this crop",
  "aiaic.location.crop.not_on_list":
    "Crop not found: the crop the check named is not on your district's list.",
  "aiaic.location.crop.no_list":
    "Crop not found: with no district found, the crop the check named could not be matched to a list.",
  "aiaic.location.crop.too_large": "Crop not found: the photo was too large to send.",
  "aiaic.location.confirm.state": "State: {state}",
  "aiaic.location.from.aiaic_places": "nearest taluka town, {km} km",
  "aiaic.location.from.aiaic_places_plain": "nearest taluka town",
  "aiaic.location.from.geoapify": "the map service's place",
  "aiaic.location.from.carved_district": "newer district",
  "aiaic.location.from.nearest_district_centre": "nearest district centre",
  "aiaic.location.notice.changed":
    "The notice about your location has changed, so your location was not used. Read it again: you can agree to it, or choose your district and taluka yourself.",
  "aiaic.location.keep_again.place":
    "The place you kept on this phone ({place}) was taken off it. To keep it again, read the notice below and tick the box.",
  "aiaic.location.kept.loading": "Reading your kept place…",
  "aiaic.location.kept.failed": "Your kept place could not be read just now.",
  "aiaic.location.kept.account": "Kept with your AIAIC account: {place}.",
  "aiaic.location.kept.phone":
    "Kept only on this phone: {place}. Anyone who uses this phone can see it.",
  "aiaic.location.kept.days": "Kept on {kept}; last used on {used}.",
  "aiaic.location.kept.removed": "Removed after {days} days unused.",
  "aiaic.location.kept.agree_again":
    'The notice about your location has changed, so your kept place is not used until you agree again: press "Start from a photo and my location" and tick the keep box after you confirm your place, or forget it here.',
  "aiaic.location.kept.none":
    'No place is kept for you. To keep one, press "Start from a photo and my location" and tick the keep box after you confirm your place.',
  "aiaic.location.kept.none_no_button": "No place is kept for you.",
  "aiaic.location.kept.agree_again_no_button":
    "The notice about your location has changed, so your kept place is not used until you agree again. You can forget it here.",
  "aiaic.location.forget_failed":
    "Your location could not be forgotten just now. Press the button again.",
  "aiaic.location.consent.none": "No agreement about your location is recorded.",
  "aiaic.location.consent.version": "notice {version}",
  "aiaic.location.consent.when": "shown in {language}; agreed on {given}; last used on {used}.",
  "aiaic.location.consent.standing": "It stands.",
  "aiaic.location.consent.ended_on": "Ended on {day}: {why}.",
  "aiaic.location.consent.why.forgotten": "you chose to forget your location",
  "aiaic.location.consent.why.swept": "it was removed after going unused",
  "aiaic.location.consent.why.account_erased": "the account was erased",
  "aiaic.location.consent.why.device_forgotten": "this phone was forgotten",
  "aiaic.location.consent.why.superseded": "you agreed to a newer notice",
  // PUSH 6 (25 Dec 2026): her start's buttons, the averages beside the day's price, her storing month, her day at a
  // glance, the risks to her income and her crop above the weather. Every answer is AIAIC's; these are the frame's words.
  "aiaic.start.change": "Change",
  "aiaic.start.district.find": "Find your district",
  "aiaic.start.crop.find": "Find your crop",
  "aiaic.start.crop.line": "{mandis}, newest price {day}",
  "aiaic.start.crop.more": "More crops ({n})",
  "aiaic.start.crop.unknown":
    "Which crops your district's mandis price could not be read just now, so every crop of its list is here.",
  "aiaic.sellwhere.averages.title": "The day's price beside the averages",
  "aiaic.sellwhere.averages.none": "The averages could not be shown with this answer.",
  "aiaic.sellwhere.averages.district": "Your district: {place}",
  "aiaic.sellwhere.averages.state": "Your state: {place}",
  "aiaic.sellwhere.averages.average": "Average",
  "aiaic.sellwhere.averages.a_quintal": "a quintal",
  "aiaic.sellwhere.averages.high": "Highest",
  "aiaic.sellwhere.averages.low": "Lowest",
  "aiaic.sellwhere.averages.where_when": "at {mandi}, on {day}",
  "aiaic.sellwhere.averages.withheld": "Not shown: too few prices were reported.",
  "aiaic.sellwhere.averages.source": "Source: {source}",
  "aiaic.sellwhere.averages.no_history": "No months or years of prices are held to draw here.",
  "aiaic.sellwhere.averages.period": "Prices from {from} to {to}",
  "aiaic.store.start_month.title": "If you start storing in another month",
  "aiaic.store.start_month.lead":
    "Choose the month you would start storing: that month's own price in past years, and what holding from it did.",
  "aiaic.store.start_month.reading": "Reading that month…",
  "aiaic.store.start_month.source": "Source: {source}",
  "aiaic.store.start_month.none": "Choose a month to see it.",
  "aiaic.fact.careful": "Careful",
  "aiaic.fact.whose": "Whose figure: {whose}",
  "aiaic.fact.source": "Source: {source}",
  "aiaic.fact.date": "Date: {date}",
  "aiaic.brief.title": "Your day at a glance",
  "aiaic.brief.for": "{crop} in {district}",
  "aiaic.brief.purpose":
    "From our answers for your district and crop: the price its mandis reported, what to do and what to be careful of, each with how sure, its source and its day.",
  "aiaic.brief.choose":
    "Choose your district and crop, and your day at a glance shows here: the price, what to do and what to be careful of.",
  "aiaic.brief.choose.go": "Choose district and crop",
  "aiaic.brief.do_title": "Do and don't, from the answers",
  "aiaic.brief.do": "Do",
  "aiaic.brief.careful": "Careful",
  "aiaic.brief.no_lines":
    "No answer here is sure enough to lead today; each answer is below, with how sure it is.",
  "aiaic.brief.must_read": "Read before you act: {n} lines",
  "aiaic.brief.must_read.one": "Read before you act: {n} line",
  "aiaic.brief.must_read.hide": "Hide these lines",
  "aiaic.brief.tiles_title": "Each answer for your crop here",
  "aiaic.brief.price": "{crop} at the mandis of {district}",
  "aiaic.brief.price_none": "No price of this crop is held for this district.",
  "aiaic.brief.a_quintal": "a quintal",
  "aiaic.brief.indications": "What we hold about {crop} here",
  "aiaic.brief.not_answered": "Not answered for your crop here",
  "aiaic.brief.risks_link": "Risks to your income from {crop}",
  "aiaic.brief.failed": "Your day at a glance could not be read just now.",
  "aiaic.brief.not_offered":
    "Your district's list does not hold this crop, so there is no day at a glance for it. Choose another crop.",
  "aiaic.risks.title": "Risks to your income",
  "aiaic.risks.purpose":
    "The price, weather, water and storage losses that can cut what you earn from this crop here, each with its source and date, and what is not known.",
  "aiaic.risks.choose":
    "Choose your district and crop first: this page then shows the risks to your income from that crop there.",
  "aiaic.risks.uncalibrated":
    "Farm scientists have not checked this: read it as what the records show, not as a promise.",
  "aiaic.risks.held": "We hold {held} of the {of} facts we look for here.",
  "aiaic.risks.not_held": "What we do not hold",
  "aiaic.risks.not_offered":
    "Your district's list does not hold this crop, so no risks are shown for it here. Choose a crop from the list.",
  "aiaic.risks.link": "Risks to your income from this crop",
  "aiaic.wxstrip.title": "Your crop and the weather",
  "aiaic.wxstrip.lead":
    "Your crop's own sowing window and water need first; below them, your district's weather, the same for every crop there.",
  // PUSH 10 (28 Dec 2026): paying a warehouse's own storage fee through AIAIC (AIAIC's contract 17af): the storage
  // answer's step, her consent before any money could move, her record; practice said on every screen while
  // the owner's switch is off
  "aiaic.wpay.title": "Pay the warehouse through AIAIC",
  "aiaic.wpay.intro":
    "If you store your crop at one of these warehouses, you can pay its own storage fee here. AIAIC adds nothing to it.",
  "aiaic.wpay.practice_said": "Practice: no money moves.",
  "aiaic.wpay.practice_line":
    "This is a practice account: nothing you press here takes or sends money. Pay the warehouse yourself, as you do today.",
  "aiaic.wpay.not_open":
    "AIAIC does not take or send warehouse money yet: only practice runs. Pay the warehouse yourself, as you do today.",
  "aiaic.wpay.not_open_list": "Each warehouse's own fee, as it stated it to AIAIC:",
  "aiaic.wpay.not_on_server":
    "AIAIC does not take warehouse payments here yet. Pay the warehouse yourself, as you do today.",
  "aiaic.wpay.none":
    "No warehouse takes payments through AIAIC here yet. Pay the warehouse yourself, as you do today.",
  "aiaic.wpay.reading": "Reading the warehouses you can pay…",
  "aiaic.wpay.flow": "Paying a warehouse, step by step",
  "aiaic.wpay.step.warehouse": "Which warehouse",
  "aiaic.wpay.step.quantity": "How much you store there",
  "aiaic.wpay.step.months": "For how many months",
  "aiaic.wpay.step.notice": "Read and agree",
  "aiaic.wpay.step.check": "Check and pay",
  "aiaic.wpay.choose": "Choose the warehouse where you store your crop.",
  "aiaic.wpay.choice": "{name}, {district}: {fee}",
  "aiaic.wpay.choice_plain": "{name}: {fee}",
  "aiaic.wpay.fee.quintal": "{rate} a quintal a month",
  "aiaic.wpay.fee.bag": "{rate} a bag ({kg} kg) a month",
  "aiaic.wpay.fee.bag_plain": "{rate} a bag a month",
  "aiaic.wpay.per.quintal": "{rate} a quintal",
  "aiaic.wpay.per.bag": "{rate} a bag",
  "aiaic.wpay.handling.once": "Handling: {rate}, once",
  "aiaic.wpay.handling.none": "Handling: the warehouse charges none",
  "aiaic.wpay.handling.not_stated": "Handling: not stated by the warehouse. Ask it.",
  "aiaic.wpay.charged.at_deposit": "It charges when you deposit your crop.",
  "aiaic.wpay.charged.monthly": "It charges each month.",
  "aiaic.wpay.charged.at_withdrawal": "It charges when you take your crop out.",
  "aiaic.wpay.stated.tariff_card": "Stated on its rate card ({day})",
  "aiaic.wpay.stated.written_word": "Stated in writing ({day})",
  "aiaic.wpay.stated.receipt": "Stated on its receipt ({day})",
  "aiaic.wpay.stated.other": "Stated to AIAIC ({day})",
  "aiaic.wpay.wdra.found":
    "WDRA's list names this registration: {name}, valid until {until} (AIAIC's copy of WDRA's list of {list})",
  "aiaic.wpay.wdra.found_lapsed":
    "WDRA's list names this registration: {name}, valid until {until}, so not valid today (AIAIC's copy of WDRA's list of {list})",
  "aiaic.wpay.wdra.found_plain":
    "WDRA's list names this registration: {name} (AIAIC's copy of WDRA's list of {list})",
  "aiaic.wpay.wdra.not_in_copy":
    "WDRA number {wh_id}: not in AIAIC's copy of WDRA's list of {list}. That copy holds only warehouses run by organisations.",
  "aiaic.wpay.wdra.not_in_copy_plain":
    "WDRA number {wh_id}: not in AIAIC's copy of WDRA's list. That copy holds only warehouses run by organisations.",
  "aiaic.wpay.wdra.none": "No WDRA number was given for this warehouse.",
  "aiaic.wpay.wdra.same_operator":
    "AIAIC's team checked that this registration is this warehouse's.",
  "aiaic.wpay.qty.quintal": "How many quintals do you store there?",
  "aiaic.wpay.qty.bag": "How many bags of {kg} kg do you store there?",
  "aiaic.wpay.qty.bag_plain": "How many bags do you store there?",
  "aiaic.wpay.qty.hint_quintal":
    "Your quantity from the steps above; change it if you store a different amount.",
  "aiaic.wpay.qty.hint_bag": "This warehouse charges by the bag: give the number of bags.",
  "aiaic.wpay.qty.error_number": "Give a number, for example 12.5.",
  "aiaic.wpay.qty.error_whole": "Give a whole number of bags, for example 20.",
  "aiaic.wpay.qty.error_range": "Give a number from 0.01 to 1,00,000.",
  "aiaic.wpay.bags": "{n} bags ({kg} kg)",
  "aiaic.wpay.bags.one": "1 bag ({kg} kg)",
  "aiaic.wpay.bags_plain": "{n} bags",
  "aiaic.wpay.bags_plain.one": "1 bag",
  "aiaic.wpay.months.ask": "For how many months do you pay now?",
  "aiaic.wpay.months.hint": "Fewer months is a smaller payment. Pay only what you can afford.",
  "aiaic.wpay.months.best":
    "The answer above found {months} best for storing: chosen for you. Change it if you wish.",
  "aiaic.wpay.fee_above":
    "This warehouse's rate, {its} a quintal a month, is above the {answer} a quintal a month the answer above was worked out with: storing here may gain less than the answer says.",
  "aiaic.wpay.months.one": "1 month",
  "aiaic.wpay.months.n": "{n} months",
  "aiaic.wpay.agree": "I have read this and I agree.",
  "aiaic.wpay.agree_first": "Tick that you agree first.",
  "aiaic.wpay.agreed": "You agreed to the notice",
  "aiaic.wpay.no_notice":
    "AIAIC's notice did not arrive, so nothing can be paid now. Try again later.",
  "aiaic.wpay.part.warehouse": "Warehouse",
  "aiaic.wpay.part.quantity": "Quantity",
  "aiaic.wpay.part.months": "Months",
  "aiaic.wpay.part.notice": "Your consent",
  "aiaic.wpay.part.amount": "To pay",
  "aiaic.wpay.sum.storage": "Storage: {amount} ({fee} × {quantity} × {months})",
  "aiaic.wpay.sum.handling": "Handling: {amount} ({rate} × {quantity}, once)",
  "aiaic.wpay.sum.nothing_added": "AIAIC adds no commission and no tax to this.",
  "aiaic.wpay.check.months_paid_now":
    "Every month you choose is paid at the press, all at once. Once the warehouse is paid, months you do not use are not given back here.",
  "aiaic.wpay.sum.reading": "AIAIC is working out the amount…",
  "aiaic.wpay.sum_why.whole_bags_only":
    "This warehouse charges by the bag: give a whole number of bags.",
  "aiaic.wpay.sum_why.other": "AIAIC gave no amount for this: check the quantity and the months.",
  "aiaic.wpay.press.practice": "Practise paying {amount}",
  "aiaic.wpay.press.real": "Pay {amount}",
  "aiaic.wpay.press.practice_plain": "Practise paying",
  "aiaic.wpay.press.real_plain": "Pay",
  "aiaic.wpay.done.practice":
    "Practice: nothing was taken or sent. Your record is below, and on your Payments page.",
  "aiaic.wpay.done.real":
    "AIAIC holds your payment for the warehouse. Your record is below, and on your Payments page.",
  "aiaic.wpay.to_payments": "Open your Payments page",
  "aiaic.wpay.receipt.title": "AIAIC's record of your payment",
  "aiaic.wpay.receipt.ref": "Record of {day}, AIAIC reference",
  "aiaic.wpay.receipt.what": "{crop} · {quantity} · {months}",
  "aiaic.wpay.receipt.not_theirs":
    "This is AIAIC's record, not the warehouse's receipt: keep the warehouse's own receipt for your crop.",
  "aiaic.wpay.receipt.practice_fallback":
    "This is not a payment: pay the warehouse yourself, as you do today.",
  "aiaic.wpay.line.paid_practice": "Practice record made: {day}",
  "aiaic.wpay.line.paid": "You paid AIAIC: {day}",
  "aiaic.wpay.line.deposit_warehouse": "The warehouse recorded your deposit of {quantity}: {day}",
  "aiaic.wpay.line.deposit_team": "AIAIC's team recorded your deposit of {quantity}: {day}",
  "aiaic.wpay.line.deposit_waits": "Your deposit at the warehouse: not recorded yet.",
  "aiaic.wpay.line.word": "You said you deposited it: {day}",
  "aiaic.wpay.line.word_before": "You said you deposited it, before the warehouse's record: {day}",
  "aiaic.wpay.line.deposit_short":
    'The warehouse recorded {quantity}, less than the {paid} you paid for. If it is not right, press "There is a problem".',
  "aiaic.wpay.line.confirm_waits":
    'Not confirmed yet: once your crop is there, press "I deposited it".',
  "aiaic.wpay.line.paid_out_practice":
    "Recorded as paid to the warehouse (practice: no money moved): {day}",
  "aiaic.wpay.line.paid_out": "Paid to the warehouse: {day}",
  "aiaic.wpay.line.paid_out_waits": "Not paid to the warehouse yet.",
  "aiaic.wpay.line.cancelled": "You cancelled it: {day}. Nothing is paid to the warehouse for it.",
  "aiaic.wpay.problem.open":
    "You said there is a problem: {kind}. AIAIC's team has not settled it yet.",
  "aiaic.wpay.problem.settled": "Your problem ({kind}) was settled by AIAIC's team: {day}",
  "aiaic.wpay.problem.kind.not_received": "the warehouse did not receive it",
  "aiaic.wpay.problem.kind.quantity_differs": "the quantity differs",
  "aiaic.wpay.problem.kind.fee_differs": "the fee differs",
  "aiaic.wpay.problem.kind.other": "something else",
  "aiaic.wpay.word.deposited": "I deposited it",
  "aiaic.wpay.word.deposited_note":
    "Press it only once your crop is at the warehouse: your word lets AIAIC's team pay the warehouse.",
  "aiaic.wpay.word.deposited_ask": "Is your crop at the warehouse now?",
  "aiaic.wpay.word.deposited_yes": "Yes, it is there",
  "aiaic.wpay.word.not_yet": "Not yet",
  "aiaic.wpay.word.problem": "There is a problem",
  "aiaic.wpay.word.problem_ask": "What is the problem?",
  "aiaic.wpay.word.problem_who":
    "Only AIAIC's team reads what you choose here: the warehouse is not told what you said.",
  "aiaic.wpay.word.problem_paid": "The warehouse is already paid: AIAIC's team reads what you say.",
  "aiaic.wpay.word.cancel": "Cancel this payment",
  "aiaic.wpay.word.cancel_ask": "Cancel this payment? Nothing is paid to the warehouse for it.",
  "aiaic.wpay.word.cancel_practice": "Practice: there is no money to give back.",
  "aiaic.wpay.word.cancel_real": "Your money comes back to you.",
  "aiaic.wpay.word.cancel_yes": "Yes, cancel it",
  "aiaic.wpay.word.keep": "Keep it",
  "aiaic.wpay.word.said": "Recorded.",
  "aiaic.wpay.mine.title": "Payments to warehouses through AIAIC",
  "aiaic.wpay.mine.title_practice": "Practice payments to warehouses",
  "aiaic.wpay.mine.not_read": "Your payments to warehouses could not be read just now.",
  "aiaic.wpay.refused.consent_required": "Tick that you agree first. Nothing was kept.",
  "aiaic.wpay.refused.whole_bags_only":
    "This warehouse charges by the bag: give a whole number of bags. Nothing was kept.",
  "aiaic.wpay.refused.amount_out_of_range":
    "This amount is outside what AIAIC takes in one payment (₹1 to ₹10,00,000). Nothing was kept.",
  "aiaic.wpay.refused.warehouse_not_found":
    "This warehouse is no longer offered for payment through AIAIC. Nothing was kept.",
  "aiaic.wpay.refused.warehouse_not_taking_payments":
    "This warehouse is not taking payments through AIAIC now: pay it yourself, as you do today, or choose another. Nothing was kept.",
  "aiaic.wpay.refused.practice_and_real_never_meet":
    "A practice account pays only a practice warehouse. Nothing was kept.",
  "aiaic.wpay.refused.warehouse_payments_off":
    "AIAIC does not take or send warehouse money yet: only practice runs. Pay the warehouse yourself, as you do today. Nothing was kept.",
  "aiaic.wpay.refused.warehouse_payments_not_ready":
    "AIAIC does not take or send warehouse money yet: only practice runs. Pay the warehouse yourself, as you do today. Nothing was kept.",
  "aiaic.wpay.refused.warehouse_fee_not_stated":
    "AIAIC holds no fee stated by this warehouse, so it cannot be paid through AIAIC. Nothing was kept.",
  "aiaic.wpay.refused.payment_already_held":
    "You already have a payment held for this warehouse (below): cancel it, or wait until the warehouse is paid, before paying again. Nothing was kept.",
  "aiaic.wpay.refused.payment_not_found": "This payment is no longer here.",
  "aiaic.wpay.refused.payment_cancelled":
    "This payment was cancelled: nothing is paid to the warehouse for it.",
  "aiaic.wpay.refused.already_said": "You already said you deposited it.",
  "aiaic.wpay.refused.word_before_record":
    "You already said it. Say it again once the warehouse has recorded your crop.",
  "aiaic.wpay.refused.already_paid_out": "The warehouse is already paid for this payment.",
  "aiaic.wpay.refused.cannot_cancel_paid":
    "The warehouse is already paid for this payment, so it cannot be cancelled here. Tell AIAIC's team on the Help tab.",
  "aiaic.wpay.refused.problem_kind_required": "Choose what the problem is.",
  // PUSH 13 (1 Jan 2027): crop pictures, her own crop photo with her consent (reports/crop_images_2026-12-31/03_PLAN.md
  // 2.5, 3.1 to 3.4). The marks are AIAIC's own served marks (GET /crop-pictures `marks`).
  "aiaic.pic.sample": "Sample picture",
  "aiaic.pic.sample_legend":
    "A sample picture shows what the crop looks like; it is not your own crop.",
  "aiaic.pic.yours": "Your photo",
  "aiaic.pic.alt_yours": "Your photo of this crop",
  "aiaic.pic.none_held": "No picture held",
  "aiaic.pic.not_loaded": "The picture did not load",
  "aiaic.pic.credits": "Picture credits ({n})",
  "aiaic.pic.public_domain": "Public domain",
  "aiaic.pic.author_unnamed": "(no author named on the picture's page)",
  "aiaic.pic.change.resized": "made smaller",
  "aiaic.pic.change.cropped": "cut to 4:3 and made smaller",
  "aiaic.pic.add": "Add your photo",
  "aiaic.pic.add_lead":
    "If you like: a photo of your crop lets buyers see it. You can list without one.",
  "aiaic.pic.q": "Show this photo with your lot so buyers see your crop?",
  "aiaic.pic.yes": "Yes, show it",
  "aiaic.pic.not_now": "Not now",
  "aiaic.pic.what": "What this means",
  "aiaic.pic.again":
    "AIAIC's words about photos changed since you said yes: read them, and choose again.",
  "aiaic.pic.not_now_done":
    "Your lot will show a sample picture. This phone will not ask again for 30 days.",
  "aiaic.pic.will_show": "Your photo will show with your lot.",
  "aiaic.pic.dont_add": "Don't add this one",
  "aiaic.pic.dont_add_done":
    "This photo will not go with your lot: buyers will see a sample picture.",
  "aiaic.pic.only_you": "Only you see this photo: it stays on your phone.",
  "aiaic.pic.sending": "Adding your photo to your lot...",
  "aiaic.pic.added": "Your photo was added to your lot.",
  "aiaic.pic.failed":
    "Your photo was not added to your lot. Your lot is listed, with a sample picture.",
  "aiaic.pic.refused.photo_type_not_taken":
    "This kind of photo cannot be used: take one with the camera button.",
  "aiaic.pic.refused.photo_too_large":
    "This photo is too large (more than 12 MB): take a new one with the camera button.",
  "aiaic.pic.refused.photo_too_many_pixels":
    "This photo is too large (more than 40 megapixels): take a new one with the camera button.",
  "aiaic.pic.refused.photo_not_readable":
    "This photo could not be read: take a new one with the camera button.",
  "aiaic.pic.refused.photo_too_small":
    "This photo is too small to show: take a new one with the camera button.",
  "aiaic.pic.refused.photo_busy": "Many photos are being read right now: try again in a minute.",
  "aiaic.pic.refused.photo_too_many":
    "You have sent many photos in a short time: wait a few minutes, then try again.",
  "aiaic.pic.refused.photo_consent_needed":
    "Your yes to showing your photos is not in place now, so nothing was kept.",
  "aiaic.pic.line.shown_both": "Buyers, and AIAIC's partners on your sale, see your photo.",
  "aiaic.pic.line.shown_buyers": "Buyers see your photo.",
  "aiaic.pic.line.shown_partners": "AIAIC's partners on your sale see your photo.",
  "aiaic.pic.line.waiting": "Your photo is waiting for AIAIC's check before buyers see it.",
  "aiaic.pic.line.team_only": "Only you and AIAIC's team see your photo now.",
  "aiaic.pic.line.sample": "Buyers see a sample picture of the crop.",
  "aiaic.pic.not_fit.shows_a_person":
    "AIAIC's team took your photo off: it seems to show a person. You can add a photo of the crop alone.",
  "aiaic.pic.not_fit.house_or_number":
    "AIAIC's team took your photo off: it seems to show a house or a vehicle's number. You can add a photo of the crop alone.",
  "aiaic.pic.not_fit.another_crop":
    "AIAIC's team took your photo off: it seems to show another crop. You can add a photo of this lot's crop.",
  "aiaic.pic.not_fit.not_clear":
    "AIAIC's team took your photo off: the crop is not clear in it. You can add a clearer photo.",
  "aiaic.pic.add_another": "Add another photo",
  "aiaic.pic.remove": "Remove this photo",
  "aiaic.pic.removed": "Your photo was removed from this lot. Buyers now see a sample picture.",
  "aiaic.pic.stop": "Stop showing my photos",
  "aiaic.pic.stopped":
    "Your photos are no longer shown, and AIAIC deletes them. A buyer who saw one before may remember it.",
  "aiaic.pic.on_phone_only": "Your photo from your crop check, held on this phone for this sale.",
  "aiaic.share.photo.title": "Your crop photos with your lots",
  "aiaic.share.photo.on": "Your crop photos: shown with your lots",
  "aiaic.share.photo.off": "Your crop photos: not shown",
  "aiaic.share.photo.how":
    "You add a photo on your sell page; with your yes it shows with that lot.",
  "aiaic.share.photo.q": "Show your crop photos with your lots?",
  "aiaic.share.photo.yes": "Show my photos with my lots",
  "aiaic.share.photo.done_on": "Your photos now show with your lots.",
  "aiaic.share.photo.on_held": "You said yes, but your photos are not shown now:",
  "aiaic.share.why.photo_switched_off":
    "AIAIC's team has switched farmers' photos off for buyers and partners.",
  "aiaic.share.why.photo_not_open_yet":
    "Showing a farmer's photos is not open yet: AIAIC opens it once its words have been read by a lawyer and by native readers of Marathi and Hindi.",
};

export const AIAIC_MR: Dict = {
  "aiaic.kit.why": "का?",
  "aiaic.face.sure": "किती खात्री: {band}",
  "aiaic.face.other_warnings": "कृती करण्यापूर्वी इतर उत्तरांचे {n} इशारे वाचा",
  "aiaic.face.other_warnings.one": "कृती करण्यापूर्वी इतर उत्तरांचा {n} इशारा वाचा",
  // 28 Oct 2026: talukas, ways, the offer weighed, her money from AIAIC, her own sign-in to sell
  "aiaic.taluka.label": "तुमचा तालुका (अंतरासाठी)",
  "aiaic.taluka.whole_district": "संपूर्ण जिल्हा",
  "aiaic.taluka.help":
    "अंतर आणि वाहतूक तुमच्या तालुक्याच्या मुख्य ठिकाणापासून मोजली जाते; सल्ला तुमच्या जिल्ह्याचाच राहतो.",
  "aiaic.ways.title": "माल नेण्याचे तुमचे पर्याय",
  "aiaic.ways.cheapest": "सर्वात स्वस्त",
  "aiaic.ways.per_q": "क्विंटलला {range}",
  "aiaic.ways.alone": "स्वतंत्र वाहन भाड्याने",
  "aiaic.ways.alone_tip": "तुमचा माल त्यात {pct}% भरतो.",
  "aiaic.ways.shared": "वाहन वाटून घ्या",
  "aiaic.ways.shared_tip":
    "इतर शेतकऱ्यांच्या मालाने वाहन भरल्यावर वजनानुसार तुमचा वाटा: गट विक्रीत सामील व्हा किंवा तुमचा माल इतरांसोबत पाठवायला AIAIC ला सांगा.",
  "aiaic.ways.when_half": "अर्धे भरल्यास: {range}",
  "aiaic.ways.buyer_collects": "खरेदीदार माल उचलतो",
  "aiaic.ways.buyer_collects_tip":
    "खरेदीदाराचे वाहन तुमच्या शेतातून किंवा गावातून माल नेते: तुम्हाला वाहतुकीचा खर्च नाही.",
  "aiaic.ways.aiaic": "AIAIC व्यवस्था करते (विनंतीवर)",
  "aiaic.ways.aiaic_tip":
    "ऑर्डरनुसार माल तुम्ही पोहोचवत असाल तर तुमच्या विक्रीच्या पानावर AIAIC कडे मागा: AIAIC सोबत काम करणारा वाहतूकदार, तुम्ही पैसे भरण्यापूर्वी AIAIC निश्चित करते त्या किमतीत. इतरांचा माल त्याच दिवशी त्याच मार्गाने गेला तरच वाटून घेतलेला दर लागू.",
  "aiaic.ways.aiaic_tip_sale":
    "तुमचे स्वतःचे वाहन, AIAIC सोबत काम करणाऱ्या वाहतूकदारासोबत, तुम्ही पैसे भरण्यापूर्वी AIAIC निश्चित करते त्या किमतीत.",
  "aiaic.compare.button": "बाजार समितीशी तुलना करा",
  "aiaic.compare.hide": "तुलना लपवा",
  "aiaic.compare.reading": "हिशोब करत आहे…",
  "aiaic.compare.verdict.offer_more":
    "तुमच्या प्रवासानंतर, जवळच्या सर्वोत्तम बाजार समितीपेक्षा ही ऑफर तुम्हाला क्विंटलला {low} – {high} जास्त देते.",
  "aiaic.compare.verdict.mandi_more":
    "तुमच्या प्रवासानंतर, जवळची सर्वोत्तम बाजार समिती या ऑफरपेक्षा क्विंटलला {low} – {high} जास्त देते.",
  "aiaic.compare.verdict.about_the_same":
    "तुमच्या प्रवासानंतर, जवळच्या सर्वोत्तम बाजार समितीइतकेच.",
  "aiaic.compare.verdict.trip_not_measured":
    "या ऑफरसाठी तुमचा प्रवास मोजलेला नाही: हे लक्षात घेऊन तुलना करा.",
  "aiaic.compare.verdict.no_mandi_price":
    "जवळच्या कोणत्याही बाजार समितीने अलीकडे या पिकाचा भाव दिला नाही: तुलना करण्यासारखे काही नाही.",
  "aiaic.compare.verdict.prices_too_old":
    "जवळच्या बाजार समित्यांचे नवीनतम भाव {days} दिवस जुने आहेत: तुलनेसाठी खूप जुने. बाजार समितीत चालू भाव विचारा.",
  "aiaic.compare.offer": "ही ऑफर, तुमच्या हातात",
  "aiaic.compare.mandi": "जवळची सर्वोत्तम बाजार समिती",
  "aiaic.compare.per_q": "क्विंटलला, प्रवासानंतर",
  "aiaic.compare.modal": "बाजार भाव {rs} ({day})",
  "aiaic.compare.trip.buyer_collects": "खरेदीदार माल उचलतो: तुम्हाला प्रवास नाही.",
  "aiaic.compare.trip.she_delivers": "तुम्ही पोहोचवता: {km} किमी.",
  "aiaic.compare.trip.not_measured": "या ऑफरसाठी तुमचा प्रवास मोजलेला नाही.",
  "aiaic.compare.saved": "खरेदीदार माल उचलल्याने तुमचा {km} किमी प्रवास वाचतो.",
  "aiaic.compare.saved_least":
    "खरेदीदार माल उचलल्यास तुमचा शेतापासूनचा प्रवास वाचतो (मोजलेला नाही).",
  "aiaic.compare.mandi_least":
    "तिथपर्यंतचा तुमचा शेतापासूनचा प्रवास माहीत नाही: फक्त किमान प्रवास खर्च धरला आहे.",
  "aiaic.compare.commission": "तुम्ही भरायचे AIAIC चे कमिशन: क्विंटलला {rs}",
  "aiaic.compare.commission_gst":
    "तुम्ही भरायचे AIAIC चे कमिशन आणि त्यावरील जीएसटी: क्विंटलला {rs}",
  "aiaic.compare.verdict.depends_on_sharing":
    "हे वाहन वाटून घेण्यावर अवलंबून आहे: एकट्याने वाहन घेणे आणि वाटून घेणे यांची उत्तरे तुमच्या मालासाठी वेगळी येतात. दोन्ही खाली दिली आहेत.",
  "aiaic.compare.alone.offer_more":
    "एकट्याने वाहन घेतल्यास: ही ऑफर तुम्हाला क्विंटलला {low} – {high} जास्त देते.",
  "aiaic.compare.alone.mandi_more":
    "एकट्याने वाहन घेतल्यास: सर्वोत्तम बाजार समिती तुम्हाला क्विंटलला {low} – {high} जास्त देते.",
  "aiaic.compare.alone.about_the_same": "एकट्याने वाहन घेतल्यास: जवळपास सारखेच.",
  "aiaic.compare.shared.offer_more":
    "वाहन वाटून घेतल्यास: ही ऑफर तुम्हाला क्विंटलला {low} – {high} जास्त देते.",
  "aiaic.compare.shared.mandi_more":
    "वाहन वाटून घेतल्यास: सर्वोत्तम बाजार समिती तुम्हाला क्विंटलला {low} – {high} जास्त देते.",
  "aiaic.compare.shared.about_the_same": "वाहन वाटून घेतल्यास: जवळपास सारखेच.",
  "aiaic.compare.assumes_alone": "तुम्ही एकट्याने वाहन घेतले असे धरून काढले.",
  "aiaic.compare.if_shared": "तुमचा माल इतरांसोबत गेल्यास: क्विंटलला {v}",
  "aiaic.compare.trip.least_fare_only":
    "तुमच्या शेतापासूनचा प्रवास माहीत नाही (सुरुवात आणि शेवट एकच ठिकाण): फक्त किमान प्रवास खर्च धरला आहे.",
  "aiaic.compare.for_her.offer": "तुमच्या {q} क्विंटलसाठी ही ऑफर तुम्हाला {v} जास्त देते.",
  "aiaic.compare.for_her.mandi":
    "तुमच्या {q} क्विंटलसाठी सर्वोत्तम बाजार समिती तुम्हाला {v} जास्त देते.",
  "aiaic.ways.aiaic_shared": "इतर माल त्याच दिवशी त्याच मार्गाने गेल्यास: {range}",
  "aiaic.compare.notes":
    "बाजार समितीचे खर्च आणि माल चढवणे धरलेले नाही; बाजार भाव त्या दिवशी नोंदलेला भाव आहे, वचन नाही.",
  "aiaic.money.fixed": "खरेदीदाराने लिंक भरल्यावर या विक्रीसाठी ठरलेले.",
  "aiaic.money.now": "आजच्या AIAIC शुल्कानुसार; खरेदीदाराची लिंक ते ठरवते.",
  "aiaic.money.price": "तुमची ठरलेली किंमत",
  "aiaic.money.commission": "AIAIC चे कमिशन ({pct}%)",
  "aiaic.money.gst": "कमिशनवर जीएसटी ({pct}%)",
  "aiaic.money.to_you": "तुम्हाला",
  "aiaic.money.step.buyer_paid": "खरेदीदार पैसे भरतो",
  "aiaic.money.step.sending": "AIAIC तुमचे पैसे पाठवते",
  "aiaic.money.step.reached": "ते तुमच्या बँकेत पोहोचतात",
  "aiaic.money.status.requesting": "{rs} पाठवत आहे…",
  "aiaic.money.status.queued":
    "AIAIC ने {rs} तुम्हाला पाठवायला सांगितले आहे: ते अजून तुमच्यापर्यंत पोहोचलेले नाहीत.",
  "aiaic.money.status.pending":
    "{rs} पुष्टीच्या प्रतीक्षेत आहे: ते अजून तुमच्यापर्यंत पोहोचलेले नाहीत.",
  "aiaic.money.status.processing": "{rs} तुमच्याकडे येत आहेत.",
  "aiaic.money.status.processed": "{rs} तुमच्या बँकेत पोहोचले.",
  "aiaic.money.status.reversed":
    "{rs} AIAIC कडे परत आले: ते तुमच्या बँकेत नाहीत. हे AIAIC च्या लोकांच्या यादीत आहे.",
  "aiaic.money.status.failed": "{rs} पाठवणे झाले नाही. हे AIAIC च्या लोकांच्या यादीत आहे.",
  "aiaic.money.status.rejected": "{rs} पाठवणे झाले नाही. हे AIAIC च्या लोकांच्या यादीत आहे.",
  "aiaic.money.status.cancelled": "{rs} पाठवणे थांबवले.",
  "aiaic.money.status.no_answer": "{rs} पाठवले का ते AIAIC तपासत आहे.",
  "aiaic.money.status.recorded": "AIAIC च्या टीमनुसार {rs} बँक ट्रान्सफरने पाठवले.",
  "aiaic.money.status.other": "तुमच्या विक्रीच्या पैशांबद्दल नवीन माहिती आहे: पाहण्यासाठी उघडा.",
  "aiaic.dest.title": "AIAIC ने तुमचे पैसे कुठे पाठवावे?",
  "aiaic.dest.kind.upi_id": "यूपीआय आयडी",
  "aiaic.dest.kind.bank_account": "बँक खाते",
  "aiaic.dest.upi": "तुमचा यूपीआय आयडी (उदा. नाव@बँक)",
  "aiaic.dest.upi_one_lakh":
    "तुमची रक्कम ₹1,00,000 किंवा जास्त आहे: यूपीआय आयडीवर ती एका पेमेंटमध्ये येऊ शकत नाही. त्याऐवजी बँक खाते द्या.",
  "aiaic.dest.name": "बँकेतील नाव",
  "aiaic.dest.name_rule":
    "फक्त इंग्रजी अक्षरे (A-Z) आणि रिकाम्या जागा, तुमच्या पासबुकवर छापले आहे तसे.",
  "aiaic.dest.account": "खाते क्रमांक",
  "aiaic.dest.ifsc": "आयएफएससी (11 अक्षरे व अंक)",
  "aiaic.dest.agree": "वरील सूचना मी वाचली आणि मला मान्य आहे.",
  "aiaic.dest.save": "माझे पैसे कुठे जावे ते जतन करा",
  "aiaic.dest.step.details": "तुमचा यूपीआय आयडी किंवा बँक खाते",
  "aiaic.dest.step.notice": "AIAIC ची सूचना",
  "aiaic.dest.step.check": "तपासा, मग जतन करा",
  "aiaic.dest.no_notice":
    "AIAIC ची सूचना या पानावर आली नाही, म्हणून इथे काहीही जतन होऊ शकत नाही. हे पान पुन्हा उघडा.",
  "aiaic.dest.change": "बदला",
  "aiaic.dest.remove": "काढा",
  "aiaic.dest.remove_ask":
    "तुमचा UPI आयडी किंवा बँक खाते AIAIC आणि {provider} मधून काढायचे? यानंतर AIAIC तिथे नवे पैसे पाठवत नाही.",
  "aiaic.dest.remove_ask_any":
    "तुमचा UPI आयडी किंवा बँक खाते AIAIC मधून काढायचे? यानंतर AIAIC तिथे नवे पैसे पाठवत नाही.",
  "aiaic.dest.remove_yes": "होय, काढा",
  "aiaic.dest.keep": "ठेवा",
  "aiaic.dest.removed": "काढले. {provider} ने ते हटवले.",
  "aiaic.dest.removed_any": "काढले. पेमेंट कंपनीने ते हटवले.",
  "aiaic.dest.removed_pending":
    "इथून काढले. AIAIC ची व्यक्ती {provider} वरून ते हटवण्याचे काम पूर्ण करेल.",
  "aiaic.dest.removed_pending_any":
    "इथून काढले. AIAIC ची व्यक्ती पेमेंट कंपनीकडून ते हटवण्याचे काम पूर्ण करेल.",
  "aiaic.money.test": "फक्त चाचणी: खरे पैसे पाठवले गेले नाहीत.",
  "aiaic.problem.sign_in_to_sell":
    "विक्रीसाठी साइन इन करा: तुमची विक्री आणि तुमचे पैसे तुमचे आहेत, म्हणून विक्रीसाठी तुमचे स्वतःचे खाते लागते. साइन इन केल्यावर तुमच्या ऑफर आणि विक्रीच्या बातम्या (नवी ऑफर, उत्तरासाठी आणखी वेळ, प्रत्येक टप्पा) प्रत्येक पानाच्या वर दिसतात.",
  "aiaic.sign_in_to_sell.go": "साइन इन करा",
  "aiaic.refused.upi_id_not_valid": "यूपीआय आयडी नाव@बँक असा असतो.",
  "aiaic.refused.account_name_not_valid": "बँकेत आहे तसे नाव लिहा.",
  "aiaic.refused.account_name_letters_only":
    "नाव फक्त इंग्रजी अक्षरे आणि रिकाम्या जागा वापरून लिहा, तुमच्या बँक खात्यावर आहे तसे.",
  "aiaic.refused.ifsc_not_valid": "आयएफएससी 11 अक्षरे व अंकांचा असतो.",
  "aiaic.refused.account_number_not_valid": "खाते क्रमांक तपासा.",
  "aiaic.refused.destination_kind_not_valid": "यूपीआय आयडी किंवा बँक खाते निवडा.",
  "aiaic.refused.destination_exists": "तुमचे तपशील आधीच दिले आहेत: बदलण्यासाठी 'बदला' दाबा.",
  "aiaic.refused.test_keys_rehearsal_farmers_only":
    "ही प्रणाली चाचणी स्थितीत आहे: इथे खरे पेमेंट तपशील घेतले जात नाहीत.",
  "aiaic.refused.live_keys_no_rehearsal":
    "हे सरावाचे खाते आहे: त्यासाठी खरे पेमेंट तपशील घेतले जात नाहीत.",
  "aiaic.refused.cashfree_payouts_not_configured":
    "AIAIC अजून इथे पेमेंट तपशील घेऊ शकत नाही: शक्य झाल्यावर टीम तुम्हाला विचारेल.",
  "aiaic.refused.cashfree_live_not_approved":
    "AIAIC अजून इथे पेमेंट तपशील घेऊ शकत नाही: शक्य झाल्यावर टीम तुम्हाला विचारेल.",
  "aiaic.refused.cashfree_refused":
    "Cashfree ने हे तपशील स्वीकारले नाहीत: तपासून पुन्हा प्रयत्न करा.",
  "aiaic.refused.cashfree_no_answer":
    "Cashfree ने उत्तर दिले नाही: थोड्या वेळाने पुन्हा प्रयत्न करा.",
  "aiaic.refused.cashfree_ip_not_allowlisted":
    "Cashfree ने आत्ता AIAIC चा सर्व्हर स्वीकारला नाही (AIAIC च्या टीमला बदलायची एक सेटिंग): तुमचे तपशील घेतले गेले नाहीत. नंतर पुन्हा प्रयत्न करा.",
  "aiaic.refused.cashfree_details_already_registered":
    "Cashfree कडे हे तपशील AIAIC च्या दुसऱ्या नोंदीखाली आधीच आहेत: नवे काहीही केले गेले नाही. AIAIC च्या व्यक्तीला हे तपासायला सांगा.",
  "aiaic.refused.destination_being_made":
    "तुमचे तपशील आत्ता दिले जात आहेत: एका मिनिटाने पुन्हा प्रयत्न करा.",
  "aiaic.refused.destination_ended_while_asked":
    "तुमचे तपशील दिले जात असतानाच काढले गेले: ते काढलेलेच राहतील.",
  "aiaic.refused.no_destination": "तुमचा कोणताही UPI आयडी किंवा बँक खाते ठेवलेले नाही.",
  "aiaic.refused.taluka_not_known": "यादीतून तुमचा तालुका निवडा.",
  // a group sale and her sale's journey (AIAIC sections 25 and 27, 27 Oct 2026)
  "aiaic.refused.pool_full":
    "खरेदीदाराला आता या ऑफरपेक्षा कमी हवे आहे: ती आता स्वीकारता येत नाही. AIAIC ची टीम तुमच्याकडे कमी प्रमाण मागू शकते.",
  "aiaic.refused.pool_closed": "गट विक्री बंद झाली: ही ऑफर आता स्वीकारता येत नाही.",
  "aiaic.refused.pool_filled":
    "इतर शेतकऱ्यांनी खरेदीदाराची मागणी आधी भरली: ही ऑफर आता स्वीकारता येत नाही.",
  "aiaic.refused.pool_resized": "गट विक्रीने तुमच्याकडे दुसरे प्रमाण मागितले: तिची नवी ऑफर पहा.",
  "aiaic.group.chip": "गट विक्री",
  "aiaic.group.status.closed": "अंतिम झाली",
  "aiaic.group.status.cancelled": "रद्द",
  "aiaic.group.title": "एका खरेदीदाराला {crop} {qty} हवा आहे, अनेक शेतकऱ्यांकडून मिळून",
  "aiaic.group.joined": "आतापर्यंत सामील: {farmers} शेतकऱ्यांकडून {joined} · अजून हवे: {left}",
  "aiaic.group.where": "माल येथे द्यायचा: {place}, {district}",
  "aiaic.group.when": "संकलनाचा दिवस: {day}",
  "aiaic.group.pay_not_said": "खरेदीदाराने किती लवकर पैसे देणार हे सांगितलेले नाही.",
  "aiaic.group.pay_same_day": "खरेदीदार म्हणतो की तो त्याच दिवशी पैसे देतो.",
  "aiaic.group.pay_within": "खरेदीदार म्हणतो की माल पोहोचल्यावर {days} दिवसांत पैसे देतो.",
  "aiaic.group.buyer_price": "खरेदीदाराचा दर",
  "aiaic.group.yours": "तुमचा लॉट: {qty}, एकूण {amount}",
  "aiaic.group.mandi_title": "तुमच्या जिल्ह्याचा बाजार भाव",
  "aiaic.group.mandi_line": "{day} रोजी {low} ते {high} ({source})",
  "aiaic.group.mandi_none":
    "तुमच्या जिल्ह्यातील कोणत्याही बाजार समितीने या पिकाचा भाव अलीकडे कळवलेला नाही.",
  "aiaic.group.mandi_middle": "भाव कळवलेल्या {n} बाजार समित्यांचा मधला भाव",
  "aiaic.group.note":
    "तुमच्या लॉटचा निर्णय तुमचा: होय किंवा नाही म्हणा. सामील झाल्यावर ती तुमची स्वतःची विक्री होते, पैसे तुम्हालाच मिळतात. संकलन ठिकाणापर्यंत लॉट आणण्याचा तुमचा खर्च खरेदीदाराच्या दरात नाही.",
  "aiaic.group.near_title": "तुमच्या जवळच्या गट विक्री",
  "aiaic.group.near_how":
    "सामील होण्यासाठी त्या पिकाचा तुमचा माल विक्रीसाठी नोंदवा: मग AIAIC ची टीम तुमच्या लॉटला आमंत्रण देऊ शकते, आणि तुम्ही त्याच्या ऑफरला होय किंवा नाही म्हणता.",
  "aiaic.group.near_line": "अजून हवे: {target} पैकी {left} · माल येथे द्यायचा: {place}, {district}",
  "aiaic.group.km": "सुमारे {km} किमी दूर",
  "aiaic.group.near_list": "माझा {crop} विक्रीसाठी नोंदवा",
  "aiaic.journey.title": "तुमची विक्री, पायरीपायरीने",
  "aiaic.journey.agreed": "विक्री ठरली",
  "aiaic.journey.stage.aggregation": "संकलन झाले",
  "aiaic.journey.stage.quality_grading": "प्रतवारी झाली",
  "aiaic.journey.stage.storage": "साठवले",
  "aiaic.journey.stage.processing": "प्रक्रिया झाली",
  "aiaic.journey.stage.pickup": "माल उचलला",
  "aiaic.journey.stage.in_transit": "प्रवासात",
  "aiaic.journey.stage.delivered": "पोहोचला",
  "aiaic.journey.stage.delivery_exception": "पोहोचवताना अडचण",
  "aiaic.journey.stage.reconciliation": "प्रमाण निश्चित झाले",
  "aiaic.journey.status.pending": "वाट पाहत आहे",
  "aiaic.journey.status.failed": "झाले नाही",
  "aiaic.journey.status.corrected": "चुकून नोंदवले: AIAIC च्या टीमने दुरुस्त केले",
  "aiaic.journey.status.other": "AIAIC ने नोंदवल्याप्रमाणे",
  "aiaic.step.correction.wrong_order": "ते चुकीच्या विक्रीवर नोंदवले गेले",
  "aiaic.step.correction.did_not_happen": "ते झाले नव्हते",
  "aiaic.step.correction.wrong_stage": "दुसरी पायरी नोंदवायची होती",
  "aiaic.journey.practice": "सराव",
  "aiaic.journey.none_yet": "विक्री ठरल्यानंतरची एकही पायरी अजून नोंदलेली नाही.",
  "aiaic.journey.f.collection_point": "{v} येथे",
  "aiaic.journey.f.quantity_q": "{v}",
  "aiaic.journey.f.grade": "प्रत {v}",
  "aiaic.journey.f.weight_q": "वजन {v}",
  "aiaic.journey.f.rejected_q": "{v} घेतले नाही",
  "aiaic.journey.f.sampled": "नमुना तपासला",
  "aiaic.journey.f.tested_on": "{v} रोजी तपासले",
  "aiaic.journey.f.tested_at_apmc": "{v} येथे तपासले",
  "aiaic.journey.f.facility": "{v} येथे",
  "aiaic.journey.f.stored_from": "{v} पासून",
  "aiaic.journey.f.stored_to": "{v} पर्यंत",
  "aiaic.journey.f.process": "{v}",
  "aiaic.journey.f.input_q": "{v} आत गेले",
  "aiaic.journey.f.output_q": "{v} बाहेर आले",
  "aiaic.journey.f.expected_on": "{v} रोजी अपेक्षित",
  "aiaic.journey.f.received_q": "{v} मिळाले",
  "aiaic.journey.f.delivered_q": "{v} पोहोचले",
  "aiaic.journey.f.accepted_q": "{v} स्वीकारले",
  "aiaic.journey.f.loss": "प्रक्रियेत {v} घट ({pct}%)",
  "aiaic.journey.facility_kind.warehouse": "गोदाम",
  "aiaic.journey.facility_kind.cold_storage": "शीतगृह",
  "aiaic.journey.facility_kind.farm_store": "शेतावरील साठवण",
  "aiaic.journey.facility_kind.other": "इतर साठवण",
  "aiaic.journey.kind.delay": "उशीर",
  "aiaic.journey.kind.damage": "नुकसान",
  "aiaic.journey.kind.shortage": "माल कमी",
  "aiaic.journey.kind.quality_rejection": "गुणवत्तेमुळे नाकारले",
  "aiaic.journey.kind.dispute": "वाद",
  "aiaic.journey.kind.other": "इतर अडचण",
  "aiaic.chip.practice": "सराव",
  "aiaic.chip.test": "चाचणी",
  "aiaic.chip.local": "नमुना साठा",
  "aiaic.local.line":
    "येथील विक्रीच्या नोंदी या अॅपच्या स्वतःच्या नमुना साठ्यात ठेवल्या जातात, AIAIC मध्ये नाही.",
  "aiaic.practice.tip": "सरावाचे खाते: खरे पैसे नाहीत, खरा माल नाही.",
  "aiaic.loading": "AIAIC कडून वाचत आहे…",
  "aiaic.retry": "पुन्हा प्रयत्न करा",
  "aiaic.refresh": "नवीन ऑफर पाहा",
  "aiaic.not_refreshed": "आत्ता नवीन माहिती आणता आली नाही: AIAIC ने शेवटी सांगितलेलेच दिसत आहे.",
  "aiaic.back": "मागे",
  "aiaic.choose": "निवडा…",
  // AIAIC's analysis on Get my advice (its farmer app's words)
  "aiaic.signals.title": "{district} मधील {crop}: या पिकाबद्दल इथे आमच्याकडे काय आहे",
  "aiaic.signals.more": "या पिकाबद्दल अधिक ({n})",
  "aiaic.signals.less": "कमी दाखवा",
  "aiaic.signals.caution": "सावधान:",
  "aiaic.signals.none_held": "या पिकाबद्दल इथे आणखी काही आमच्याकडे नाही.",
  "aiaic.signals.not_offered":
    "हे पीक या जिल्ह्याच्या यादीत नाही, म्हणून त्याबद्दल इथे काहीही आमच्याकडे नाही.",
  "aiaic.read.failed": "लोड झाले नाही. {why}",
  "aiaic.read.part": "हा भाग सध्या उपलब्ध नाही. ॲपचा बाकीचा भाग चालू आहे.",
  "aiaic.read.timeout": "उत्तर वेळेत आले नाही. कृपया पुन्हा प्रयत्न करा.",
  "aiaic.price.title": "{crop}: या जिल्ह्याचा भाव, मागील {days} दिवस",
  "aiaic.price.key_line": "जिल्ह्याचा भाव (त्याच्या मंडयांच्या भावांचा मधला)",
  "aiaic.price.key_band": "या महिन्याचा नेहमीचा पट्टा, {years}",
  "aiaic.price.gaps": "रेषेतील खंड म्हणजे भाव नसलेला दिवस.",
  "aiaic.price.days": "{of} पैकी {n} दिवस भावासह",
  "aiaic.price.newest": "सर्वात नवीन {day} ({n} दिवस जुना)",
  "aiaic.price.newest.one": "सर्वात नवीन {day} ({n} दिवस जुना)",
  "aiaic.price.failed": "या जिल्ह्याचे साठवलेले भाव वाचता आले नाहीत. {why}",
  "aiaic.compare.source": "स्रोत: {name}, {date}",
  "aiaic.compare.source_text": "स्रोत: {text}",
  "aiaic.src.agmarknet_daily_prices": "ॲगमार्कनेट बाजारभाव",

  "aiaic.problem.aiaic_not_connected": "हे ॲप AIAIC च्या विक्री सेवेशी जोडलेले नाही.",
  "aiaic.problem.aiaic_setting_missing":
    "या सर्व्हरवर AIAIC पूर्ण जोडलेले नाही: {setting} दिलेले नाही.",
  "aiaic.problem.aiaic_sign_in_needs_https":
    "हे अॅप साइन इन करण्यापूर्वी AIAIC चा पत्ता https ने सुरू व्हायला हवा ({setting}).",
  "aiaic.problem.aiaic_sign_in_refused":
    "AIAIC ने या सर्व्हरचे साइन इन स्वीकारले नाही ({setting}).",
  "aiaic.problem.aiaic_sign_in_locked":
    "चुकीच्या प्रयत्नांनंतर AIAIC ने साइन इन थांबवले आहे. काही मिनिटांनी पुन्हा प्रयत्न करा.",
  "aiaic.problem.aiaic_account_not_a_farmer": "या सर्व्हरवर दिलेले AIAIC खाते शेतकऱ्याचे नाही.",
  "aiaic.problem.aiaic_account_not_practice":
    "या सर्व्हरवर दिलेले AIAIC खाते खऱ्या शेतकऱ्याचे आहे. पाहुण्यासाठी विक्रीच्या स्क्रीन फक्त AIAIC चे सरावाचे खाते वापरतात.",
  "aiaic.problem.aiaic_unavailable": "AIAIC आत्ता उत्तर देत नाही. काहीही बदलले नाही.",
  "aiaic.problem.aiaic_answer_lost":
    "AIAIC चे उत्तर परत आले नाही, म्हणून हे AIAIC कडे पोहोचले का ते माहीत नाही. पुन्हा दाबण्यापूर्वी हे पान पुन्हा पाहा.",
  "aiaic.problem.phone_offline": "या फोनला आत्ता नेटवर्क नाही. नेटवर्क परत आल्यावर पुन्हा दाबा.",
  "aiaic.problem.kept": "या पानावरील तुमची उत्तरे जपून ठेवली आहेत.",
  "aiaic.problem.person": "व्यक्तीशी बोलायचे आहे? आमच्या मदत क्रमांकावर फोन करा: {phone}",
  "aiaic.problem.aiaic_timed_out":
    "AIAIC ला उत्तर द्यायला खूप वेळ लागला. थोड्या वेळाने पुन्हा प्रयत्न करा.",
  "aiaic.problem.aiaic_answer_unreadable": "AIAIC चे उत्तर वाचता आले नाही. पुन्हा प्रयत्न करा.",
  "aiaic.problem.aiaic_busy":
    "इथून सध्या खूप विनंत्या आल्या आहेत. एक मिनिट थांबून पुन्हा प्रयत्न करा.",
  "aiaic.problem.aiaic_server_busy":
    "सर्व्हर सध्या इतर लोकांच्या विनंत्यांमध्ये व्यस्त आहे, त्यामुळे ही विनंती सुरू झाली नाही. थोड्या वेळाने पुन्हा प्रयत्न करा.",
  // push 4b (25 Oct 2026): her account, the Help tab, and the refusals they meet
  "nav.help": "मदत",
  "aiaic.problem.aiaic_signed_out":
    "तुम्ही साइन आउट झालात. तुमची स्वतःची विक्री पाहण्यासाठी पुन्हा साइन इन करा.",
  "aiaic.account.sign_in": "साइन इन",
  "aiaic.account.sign_out": "साइन आउट",
  "aiaic.account.guest": "पाहुणे",
  "aiaic.account.signed_in_as": "{name} म्हणून साइन इन",
  "aiaic.account.signed_out_note":
    "या फोनवर तुम्ही साइन आउट झालात. तुमचे खाते वापरण्यासाठी पुन्हा साइन इन करा.",
  "aiaic.account.title_signin": "साइन इन",
  "aiaic.account.intro_signin": "तुम्ही पाहुणे म्हणूनही पुढे जाऊ शकता: सल्ला तोच मिळतो.",
  "aiaic.account.title_register": "नोंदणी",
  "aiaic.account.intro_register": "प्रत्येक नोंदणीला AIAIC ची टीम मंजुरी देते.",
  "aiaic.account.username": "वापरकर्ता नाव",
  "aiaic.account.username_hint": "3 ते 64 अक्षरे किंवा अंक, जागा नको (. _ - चालेल)",
  "aiaic.account.password": "पासवर्ड",
  "aiaic.account.password_hint": "किमान 8 अक्षरे",
  "aiaic.account.password_again": "पासवर्ड पुन्हा",
  "aiaic.account.show_password": "पासवर्ड दाखवा",
  "aiaic.account.hide_password": "पासवर्ड लपवा",
  "aiaic.account.name": "तुमचे नाव (हवे असल्यास)",
  "aiaic.account.state": "तुमचे राज्य",
  "aiaic.account.district": "तुमचा जिल्हा",
  "aiaic.account.choose_district": "तुमचा जिल्हा निवडा",
  "aiaic.account.notice_title": "नोंदणीत काय ठेवले जाते",
  "aiaic.account.notice":
    "AIAIC तुमचे वापरकर्ता नाव, तुमचा पासवर्ड (फक्त बदललेल्या, गुप्त स्वरूपात), दिल्यास तुमचे नाव, तुमचे राज्य, जिल्हा आणि भाषा ठेवते. तुमच्या खात्याखाली तुम्ही या ॲपमध्ये काय विचारता, तुम्ही पाहिलेली साठवण आणि वाहतुकीची कार्डे, तुमचे मदतीचे प्रश्न आणि तुमची विक्री हेही ठेवले जाते. AIAIC ची टीम (तिचे प्रशासक आणि तपासनीस) हे सर्व एकाच नोंदीत पाहते, नोंदणीला मंजुरी देते, तुमच्या प्रश्नांना उत्तर देते आणि आपल्या डॅशबोर्डवरून तुमच्यासाठी सल्ला तपासू शकते. तुम्ही तुमचे खाते पुसून टाकेपर्यंत हे ठेवले जाते: ॲपमध्ये (वर तुमचे नाव, मग 'माझे खाते पुसून टाका') किंवा संपर्क पानावर दिलेल्या तक्रार निवारण अधिकाऱ्याला लिहून, जे तक्रारीही ऐकतात. AIAIC ने ठेवण्याचा कालावधी ठरवला असल्यास, त्याहून जुन्या नोंदी AIAIC ची टीम काढूनही टाकू शकते. तुम्ही भारताच्या डेटा संरक्षण मंडळाकडेही तक्रार करू शकता.",
  "aiaic.account.agree": "मी हे वाचले आहे आणि मला मान्य आहे",
  "aiaic.account.submit_register": "नोंदणी करा",
  "aiaic.account.submit_signin": "साइन इन करा",
  "aiaic.account.no_account": "अजून खाते नाही?",
  "aiaic.account.have_account": "आधीच नोंदणी केली आहे?",
  "aiaic.account.as_guest": "पाहुणे म्हणून पुढे जा",
  "aiaic.account.busy": "कृपया थांबा…",
  "aiaic.account.kept":
    "तुम्ही इथे लिहिलेले हे पान बंद करेपर्यंत ठेवले जाते. तुमचा पासवर्ड कधीच ठेवला जात नाही: तो पुन्हा लिहा.",
  "aiaic.account.registered_title": "नोंदणी पाठवली",
  "aiaic.account.registered":
    "तुमची नोंदणी AIAIC च्या टीमच्या मंजुरीची वाट पाहत आहे. मंजुरी मिळाल्यावर तुम्ही साइन इन करू शकता.",
  "aiaic.account.awaiting_title": "मंजुरीची वाट",
  "aiaic.account.awaiting":
    "तुमची नोंदणी अजून AIAIC च्या टीमकडे वाट पाहत आहे. कृपया नंतर पुन्हा प्रयत्न करा.",
  "aiaic.account.rejected_title": "नोंदणी मंजूर नाही",
  "aiaic.account.rejected": "तुमची नोंदणी मंजूर झाली नाही.",
  "aiaic.account.rejected_reason": "दिलेले कारण: {reason}",
  "aiaic.account.register_again": "पुन्हा नोंदणी करा",
  "aiaic.account.approved_notice": "तुमची नोंदणी मंजूर झाली. स्वागत आहे!",
  "aiaic.account.reply_notice": "AIAIC च्या टीमने तुमच्या प्रश्नाला उत्तर दिले.",
  "aiaic.account.open": "उघडा",
  "aiaic.account.dismiss": "ठीक आहे",
  "aiaic.account.code.wrong_credentials": "वापरकर्ता नाव किंवा पासवर्ड बरोबर नाही.",
  "aiaic.account.code.too_many_tries": "खूप प्रयत्न झाले. काही मिनिटे थांबून पुन्हा प्रयत्न करा.",
  "aiaic.account.code.not_a_farmer": "हे ॲप शेतकऱ्यांसाठी आहे: हे खाते शेतकऱ्याचे नाही.",
  "aiaic.account.code.invalid_username":
    "वापरकर्ता नाव 3 ते 64 अक्षरे किंवा अंकांचे, जागेशिवाय असावे (. _ - चालेल).",
  "aiaic.account.code.password_too_short": "पासवर्डमध्ये किमान 8 अक्षरे हवीत.",
  "aiaic.account.code.password_too_long": "पासवर्ड खूप लांब आहे.",
  "aiaic.account.code.password_mismatch": "दोन्ही पासवर्ड सारखे नाहीत.",
  "aiaic.account.code.name_too_long": "नाव खूप लांब आहे (जास्तीत जास्त 80 अक्षरे).",
  "aiaic.account.code.place_not_held": "यादीतून तुमचा जिल्हा निवडा.",
  "aiaic.account.code.username_taken": "हे वापरकर्ता नाव आधीच घेतलेले आहे. कृपया दुसरे निवडा.",
  "aiaic.account.code.consent_required": "कृपया सूचना वाचा आणि मान्य करा.",
  "aiaic.account.code.notice_changed": "सूचना बदलली आहे. कृपया ॲप पुन्हा उघडा आणि मान्य करा.",
  "aiaic.account.code.registrations_paused":
    "नोंदणी सध्या थांबवली आहे. कृपया नंतर पुन्हा प्रयत्न करा.",
  "aiaic.account.code.aiaic_unavailable": "AIAIC आत्ता उत्तर देत नाही. कृपया पुन्हा प्रयत्न करा.",
  "aiaic.account.code.phone_offline":
    "या फोनला आत्ता नेटवर्क नाही. तुम्ही लिहिलेले इथेच आहे: नेटवर्क परत आल्यावर पुन्हा दाबा.",
  "aiaic.account.code.aiaic_sign_in_needs_https": "या सर्व्हरवर अजून साइन इन उपलब्ध नाही.",
  "aiaic.account.code.aiaic_answer_unreadable":
    "AIAIC चे उत्तर वाचता आले नाही. कृपया पुन्हा प्रयत्न करा.",
  "aiaic.account.code.session_not_kept":
    "तुमचे साइन इन या फोनवर ठेवता आले नाही. कृपया पुन्हा प्रयत्न करा.",
  "aiaic.account.code.not_accepted": "हे स्वीकारले गेले नाही. कृपया तुम्ही लिहिलेले तपासा.",
  "aiaic.account.code.other": "हे झाले नाही. कृपया पुन्हा प्रयत्न करा.",
  "nav.help.title": "मदत",
  "aiaic.help.title": "मदत",
  "aiaic.help.intro": "AIAIC च्या टीमला विचारा. टीम इथे उत्तर देते.",
  "aiaic.help.ask": "प्रश्न विचारा",
  "aiaic.help.topic": "कशाबद्दल आहे?",
  "aiaic.help.topic.price": "भाव",
  "aiaic.help.topic.storage": "साठवण",
  "aiaic.help.topic.transport": "वाहतूक",
  "aiaic.help.topic.sale": "विक्री",
  "aiaic.help.topic.payment": "पैसे",
  "aiaic.help.topic.crop": "पीक",
  "aiaic.help.topic.app": "ॲप",
  "aiaic.help.topic.other": "इतर",
  "aiaic.help.text": "तुमचा प्रश्न",
  "aiaic.help.text_hint":
    "तुमच्या शब्दांत (जास्तीत जास्त 2000 अक्षरे). कृपया बँक खाते, आधार किंवा पॅन क्रमांक लिहू नका.",
  "aiaic.help.send": "पाठवा",
  "aiaic.help.sent": "पाठवले. AIAIC ची टीम इथे उत्तर देईल.",
  "aiaic.help.mine": "तुमचे प्रश्न",
  "aiaic.help.none": "तुम्ही अजून काहीही विचारलेले नाही.",
  "aiaic.help.status.open": "उत्तराची वाट",
  "aiaic.help.status.answered": "उत्तर दिले",
  "aiaic.help.status.closed": "बंद",
  "aiaic.help.team": "AIAIC ची टीम",
  "aiaic.help.you": "तुम्ही",
  "aiaic.help.write_again": "पुन्हा लिहा",
  "aiaic.help.back": "तुमचे सर्व प्रश्न",
  "aiaic.help.guest_note":
    "तुम्ही ॲप पाहुणे म्हणून वापरत आहात: AIAIC तुमचे प्रश्न तुमच्या नावाखाली नव्हे, तर या फोनच्या ओळख क्रमांकाखाली ठेवते आणि उत्तरे याच फोनवर दाखवते. AIAIC ची टीम ते, या फोनवरून विचारलेल्या गोष्टींसोबत वाचते. साइन इन केल्यानंतर विचारलेले प्रश्न तुमच्या खात्यासोबत राहतात.",
  "aiaic.help.code.sign_in_or_device": "हा फोन ओळखता आला नाही. कृपया ॲप पुन्हा उघडा.",
  "aiaic.help.code.farmers_only": "प्रश्न शेतकऱ्यांच्या खात्यांसाठी आहेत.",
  "aiaic.help.code.query_not_found": "हा प्रश्न सापडला नाही.",
  "aiaic.help.crisis_note":
    "तुमचा संदेश AIAIC च्या टीमकडे पाठवला गेला नाही आणि ठेवलाही गेला नाही, म्हणजे तो खाजगी राहील. टेली-मानस (14416) मोफत आहे, कोणत्याही वेळी उत्तर देते, आणि तिथले समुपदेशक मदतीसाठी प्रशिक्षित आहेत. तुमच्या शेतीबद्दल किंवा विक्रीबद्दल तुम्ही इथे टीमला अजूनही विचारू शकता.",
  "aiaic.help.back_to_form": "मदतीकडे परत",
  "aiaic.help.loading": "तुमचे प्रश्न वाचत आहोत…",
  "aiaic.help.code.aiaic_unavailable":
    "टीमची सेवा आत्ता पोहोचू शकली नाही. कृपया तुमचे नेटवर्क तपासा आणि पुन्हा प्रयत्न करा.",
  "aiaic.help.code.unavailable":
    "टीमची सेवा आत्ता पोहोचू शकली नाही. कृपया तुमचे नेटवर्क तपासा आणि पुन्हा प्रयत्न करा.",
  "aiaic.help.code.busy":
    "गेल्या तासात येथून खूप संदेश पाठवले गेले, म्हणून पाठवणे काही वेळासाठी थांबवले आहे. कृपया नंतर पुन्हा प्रयत्न करा.",
  "aiaic.help.code.aiaic_signed_out":
    "तुम्ही साइन आउट झालात, त्यामुळे तुमचा संदेश पाठवला गेला नाही. कृपया पुन्हा साइन इन करून तो पाठवा.",
  "aiaic.help.code.signed_in":
    "तुम्ही साइन इन केले आहे: तुमचे प्रश्न तुमच्या खात्याचे आहेत. ते काढण्यासाठी तुमचे खाते पुसून टाका.",
  "aiaic.help.forget_title": "या फोनवरील प्रश्न",
  "aiaic.help.forget_text":
    "तुमचे प्रश्न आणि टीमची उत्तरे तुमच्या नावाखाली नव्हे, तर या फोनच्या ओळख क्रमांकाखाली ठेवली आहेत. तुम्ही ती काढून टाकू शकता.",
  "aiaic.help.forget": "या फोनवरील प्रश्न विसरा",
  "aiaic.help.forget_confirm":
    "तुमचे प्रश्न आणि टीमची उत्तरे AIAIC मधून काढून टाकायची? हे परत करता येणार नाही.",
  "aiaic.help.forget_yes": "होय, काढून टाका",
  "aiaic.help.forget_no": "ठेवा",
  "aiaic.help.forgotten":
    "झाले. या फोनवरील प्रश्न काढले आहेत आणि फोनला नवा ओळख क्रमांक मिळाला आहे.",
  "aiaic.account.code.busy":
    "येथून थोड्या वेळात खूप प्रयत्न झाले, म्हणून हे काही वेळासाठी थांबवले आहे. कृपया थोडा वेळ (एक तासापर्यंत) थांबा आणि पुन्हा प्रयत्न करा.",
  "aiaic.account.code.password_required": "कृपया तुमचा पासवर्ड टाइप करा.",
  "aiaic.account.code.not_signed_in": "तुम्ही साइन इन केलेले नाही.",
  "aiaic.account.code.aiaic_signed_out": "तुम्ही साइन आउट झालात. कृपया पुन्हा साइन इन करा.",
  "aiaic.account.notice_privacy": "संपूर्ण गोपनीयता धोरण वाचा",
  "aiaic.account.rejected_next":
    "तुम्ही पाहुणे म्हणून सर्व सल्ला अजूनही वापरू शकता. पुन्हा नोंदणी करण्यासाठी नवे वापरकर्ता नाव निवडा. कारण विचारायचे असल्यास मदत टॅबवर AIAIC च्या टीमला लिहा.",
  "aiaic.account.ask_help": "मदत टॅबवर विचारा",
  "aiaic.account.erase": "माझे खाते पुसून टाका",
  "aiaic.account.erase_confirm":
    "तुमचे खाते पुसून टाकायचे? तुमचे खाते, तुमचे मदतीचे प्रश्न आणि तुम्ही पाहिलेली कार्डे काढली जातील. AIAIC ची जुनी उत्तरे तुमच्याशी कोणताही संबंध न ठेवता ठेवली जातात, आणि तुमची विक्री तुमच्या नावाशिवाय विक्रीची नोंद म्हणून राहते. हे परत करता येणार नाही.",
  "aiaic.account.erase_yes": "होय, पुसून टाका",
  "aiaic.account.erase_no": "रद्द करा",
  "aiaic.account.erased": "तुमचे खाते पुसून टाकले आहे.",
  // PUSH 8 (27 Dec 2026): her trading history deleted by herself. Machine drafts for a native reader (D10).
  "aiaic.account.history": "माझा विक्रीचा इतिहास हटवा",
  "aiaic.account.history.confirm": "तुमचा विक्रीचा इतिहास हटवायचा?",
  "aiaic.account.history.money_none":
    "तुमचे पैसे: AIAIC कडे तुमचे कोणतेही पैसे नाहीत आणि कोणत्याही खरेदीदाराकडून पैसे येणे बाकी नाही, म्हणून त्यात काहीही बदलत नाही.",
  "aiaic.account.history.goes":
    "हटवले जाईल: विक्रीसाठी ठेवलेले तुमचे लॉट: {listings}; त्यांवरील ऑफर: {offers}; तुमचे नाव, फोन नंबर आणि तालुका.",
  "aiaic.account.history.goes_wpay":
    "पूर्ण पुसल्या जाणाऱ्या गोदामांच्या सरावाच्या पैशांच्या नोंदी: {n}.",
  "aiaic.account.history.stays":
    "तुमच्या नावाशिवाय ठेवले जाईल: तुमच्या विक्री: {orders}; विक्री, वाहतूक किंवा खरेदीदारासाठी अजून लागणारे तुमचे लॉट: {lots}. प्रत्येक विक्रीची नोंद कायद्याला आणि खरेदीदाराला लागते.",
  "aiaic.account.history.rehearsal":
    "हे सरावाचे खाते आहे: तुमच्या सरावाच्या विक्री ({orders}) पूर्णपणे हटवल्या जातील, एकही ठेवली जाणार नाही.",
  "aiaic.account.history.stays_none": "ठेवण्यासारखी तुमची कोणतीही विक्री नाही.",
  "aiaic.account.history.account_stays": "तुमचे खाते राहते: तुम्ही अजूनही साइन इन करू शकता.",
  "aiaic.account.history.yes": "होय, हटवा",
  "aiaic.account.history.waits":
    "तुमच्या पैशांना हात लावला जात नाही: सर्व काही पूर्वीसारखेच चालू राहील. तुमची एखादी विक्री, तिचे पैसे किंवा तिची वाहतूक अजून पूर्ण झालेली नाही: ती पूर्ण झाल्यावर तुमचा इतिहास हटवता येईल. काहीही हटवले नाही.",
  "aiaic.account.history.nothing": "AIAIC कडे तुमचा विक्रीचा इतिहास नाही.",
  "aiaic.account.history.waits_money":
    "एखाद्या विक्रीचे तुमचे पैसे अजून तुमच्यापर्यंत पोहोचलेले नाहीत: ते पूर्वीसारखेच तुमच्याकडे येतील.",
  "aiaic.account.history.waits_goes_on":
    "तुमच्या पैशांना हात लावला जात नाही: सर्व काही पूर्वीसारखेच चालू राहील.",
  "aiaic.account.history.waits_sale": "तुमची एखादी विक्री अजून पूर्ण झालेली नाही.",
  "aiaic.account.history.waits_paid": "खरेदीदाराने अजून ते सर्व पैसे दिलेले नाहीत.",
  "aiaic.account.history.waits_sending": "ते पैसे अजून AIAIC कडे आहेत किंवा पाठवले जात आहेत.",
  "aiaic.account.history.waits_trip": "तुमच्या लॉटची वाहतूक अजून रस्त्यावर आहे.",
  "aiaic.account.history.waits_then":
    "हे पूर्ण झाल्यावर तुमचा विक्रीचा इतिहास हटवता येईल. काहीही हटवले नाही.",
  "aiaic.account.history.done": "तुमचा विक्रीचा इतिहास हटवला आहे.",
  "aiaic.account.history.done_money":
    "तुमच्या पैशांत काहीही बदलले नाही: AIAIC कडे तुमचे कोणतेही पैसे नव्हते आणि कोणत्याही खरेदीदाराकडून पैसे येणे बाकी नव्हते.",
  "aiaic.account.history.done_goes":
    "हटवले: विक्रीसाठी ठेवलेले तुमचे लॉट: {listings}; त्यांवरील ऑफर: {offers}; तुमचे नाव, फोन नंबर आणि तालुका.",
  "aiaic.account.history.done_wpay": "पुसलेल्या गोदामांच्या सरावाच्या पैशांच्या नोंदी: {n}.",
  "aiaic.account.history.done_kept":
    "तुमच्या नावाशिवाय ठेवले: तुमच्या विक्री: {orders}; विक्री, वाहतूक किंवा खरेदीदारासाठी अजून लागणारे तुमचे लॉट: {lots}. प्रत्येक विक्रीची नोंद कायद्याला आणि खरेदीदाराला लागते.",
  "aiaic.account.history.done_rehearsal":
    "हे सरावाचे खाते आहे: तुमच्या सरावाच्या विक्री ({orders}) पूर्णपणे हटवल्या; एकही ठेवली नाही.",
  "aiaic.refused.history_waits_for_a_sale":
    "तुमच्या पैशांना हात लावला जात नाही: सर्व काही पूर्वीसारखेच चालू राहील. तुमची एखादी विक्री, तिचे पैसे किंवा तिची वाहतूक अजून पूर्ण झालेली नाही: ती पूर्ण झाल्यावर तुमचा इतिहास हटवता येईल. काहीही हटवले नाही.",
  "aiaic.help.code.topic_not_known": "कशाबद्दल आहे ते निवडा.",
  "aiaic.help.code.text_required": "कृपया तुमचा प्रश्न लिहा.",
  "aiaic.help.code.text_too_long": "कृपया जास्तीत जास्त 2000 अक्षरे लिहा.",
  "aiaic.help.code.place_not_held": "यादीतून तुमचा जिल्हा निवडा.",
  "aiaic.help.code.too_many_open":
    "तुमचे अनेक प्रश्न उत्तराची वाट पाहत आहेत. कृपया आधी उत्तरांची वाट पाहा.",
  "aiaic.help.code.too_many_messages": "हे संभाषण लांब झाले आहे: कृपया नवीन प्रश्न विचारा.",
  "aiaic.problem.other": "हे झाले नाही ({code}).",

  "aiaic.refused.offer_not_open":
    "ही ऑफर आता खुली नाही: ती स्वीकारली, नाकारली किंवा मागे घेतली गेली.",
  "aiaic.refused.offer_expired": "या ऑफरचा शेवटचा दिवस गेला: ती आता स्वीकारता येत नाही.",
  "aiaic.refused.listing_not_open": "तुम्ही आता हे विकत नाही: ते विकले गेले किंवा मागे घेतले.",
  "aiaic.refused.lot_on_its_trip":
    "या लॉटचा काही भाग त्याच्या स्वतःच्या प्रवासाने बाजारात किंवा गोदामात जात आहे: तो प्रवास चालू असेपर्यंत तो AIAIC मार्फत विकला जात नाही. आधी तो प्रवास रद्द करा (माल उचलण्यापूर्वी), किंवा त्यापलीकडे उरलेलाच माल विका.",
  "aiaic.refused.consent_withdrawn":
    "या विक्रीसाठी तुम्ही संमती मागे घेतली: त्यावर आणखी काही होत नाही.",
  "aiaic.refused.district_required": "आधी जिल्हा निवडा.",
  "aiaic.refused.offer_not_found": "ही ऑफर आता इथे नाही.",
  "aiaic.refused.listing_not_found": "ही विक्री आता इथे नाही.",
  "aiaic.refused.order_not_found": "ही विक्री आता इथे नाही.",
  "aiaic.reached.ask":
    "AIAIC च्या टीमने तुमचे पैसे हाताने केलेल्या बँक हस्तांतरणाने पाठवले. ते तुमच्या बँकेत आले की इथे तसे सांगा.",
  "aiaic.reached.note":
    "हा तुमचा स्वतःचा शब्द आहे: AIAIC तो तुमच्या बँकेकडे तपासत नाही, आणि त्याने कोणतेही पैसे हलत नाहीत.",
  "aiaic.reached.press": "पैसे मला मिळाले",
  "aiaic.reached.said":
    "तुम्ही सांगितले की पैसे तुम्हाला मिळाले ({day}): तुमचा स्वतःचा शब्द, AIAIC ने न तपासलेला.",
  "aiaic.reached.off":
    'AIAIC च्या टीमने इथे हे सांगणे बंद केले आहे: AIAIC च्या टीमने बँक हस्तांतरण नोंदवले तसे तुमची विक्री "पाठवले" असे दाखवते.',
  "aiaic.refused.no_hand_transfer":
    "फक्त AIAIC च्या टीमने हाताने केलेले बँक हस्तांतरणच तुमच्या शब्दाची वाट पाहते: या विक्रीचे सर्वात नवे पेमेंट तसे नाही.",
  "aiaic.refused.her_word_off": "AIAIC च्या टीमने इथे हे सांगणे बंद केले आहे.",
  "aiaic.refused.not_found": "हे AIAIC कडे नाही.",
  "aiaic.refused.made_before_consent_withdrawn":
    "हे तुम्ही संमती मागे घेण्यापूर्वी विचारले होते, म्हणून आता केले जात नाही.",
  "aiaic.refused.quantity_above_what_is_left":
    "ऑफर तुमच्याकडे विकायला उरलेल्यापेक्षा जास्त मालासाठी आहे.",
  "aiaic.refused.quantity_below_minimum_lot":
    "तुम्ही सांगितलेल्या किमान विक्रीपेक्षा ऑफर कमी मालासाठी आहे.",
  "aiaic.refused.amount_below_one_paisa": "या ऑफरची रक्कम नोंदवण्याइतकी नाही.",
  "aiaic.refused.idempotency_key_reused": "कृपया पुन्हा प्रयत्न करा.",
  "aiaic.refused.invalid": "तुम्ही लिहिलेला एक आकडा स्वीकारला जात नाही: प्रमाण आणि किंमत तपासा.",
  "aiaic.refused.price_far_from_market":
    "तुमची किंमत तुमच्या जिल्ह्यातील मंडी भावांपासून खूप दूर आहे: ती तपासा, आणि बरोबर असेल तर तसे सांगा.",
  "aiaic.refused.lot_sold": "तुमचा माल विकला गेला: ही ऑफर आता घेता येत नाही.",
  "aiaic.refused.practice_and_real_mixed":
    "हे खाते आणि त्याची विक्रीची नोंद जुळत नाहीत (एक सरावाचे, एक खरे): काहीही नोंदवले गेले नाही.",
  "aiaic.refused.crop_not_recognised": "AIAIC हे पीक ओळखत नाही: यादीतून एक निवडा.",
  "aiaic.refused.account_not_found": "AIAIC चे खाते सापडले नाही. काहीही लिहिले गेले नाही.",
  "aiaic.refused.farmers_only": "हे पान शेतकऱ्याचे आहे: इथे दिलेले AIAIC खाते शेतकऱ्याचे नाही.",
  "aiaic.refused.payout_consent_required": "आधी वाचले आहे आणि मान्य आहे यावर खूण करा.",
  "aiaic.refused.payment_not_configured": "या सर्व्हरवर कोणतीही पेमेंट सेवा जोडलेली नाही.",
  "aiaic.refused.unknown_notice_version":
    "तुम्ही वाचत असताना सूचना बदलली: नवीन सूचना वाचा, मग पुन्हा मान्य करा.",
  "aiaic.refused.no_sale_record":
    "आधी तुमचा माल विक्रीसाठी नोंदवा: मग पैसे कुठे जावेत ते देता येईल.",
  "aiaic.refused.live_payments_not_approved": "या सर्व्हरवर खऱ्या पेमेंटला मान्यता नाही.",
  "aiaic.refused.answer_not_kept":
    "पेमेंट कंपनीने उत्तर दिले, पण AIAIC ते ठेवू शकले नाही: पुन्हा प्रयत्न करा.",
  "aiaic.refused.direct_payment_not_approved":
    "पेमेंटबद्दल तुम्ही सांगितलेले या सर्व्हरवर घेतले जात नाही.",
  "aiaic.refused.payment_route_is_link":
    "या विक्रीचे पैसे तिच्या पेमेंट लिंकमार्फत जातात: तुमच्यापर्यंत काय पोहोचले ते AIAIC सांगते.",
  "aiaic.refused.link_still_possible":
    "AIAIC अजून या विक्रीसाठी खरेदीदाराची पेमेंट लिंक बनवू शकते: काहीही नोंदवले गेले नाही.",
  "aiaic.refused.not_handed_over_yet": "तुमचा माल दिल्यानंतर पेमेंटबद्दल विचारले जाईल.",
  "aiaic.refused.order_closed": "ही विक्री रद्द झाली.",
  "aiaic.refused.mandi_not_held": "अशी मंडी AIAIC कडे नाही: यादीतून एक निवडा.",
  "aiaic.refused.mandi_not_placed": "या मंडीची जागा माहीत नाही: दुसरी निवडा.",
  "aiaic.refused.too_near_to_measure": "ही मंडी प्रवास मोजण्याइतकी दूर नाही.",
  "aiaic.refused.mandi_ambiguous": "या नावाच्या दोन मंडी आहेत: यादीतून एक निवडा.",
  "aiaic.refused.district_not_held": "हा जिल्हा AIAIC कडे नाही.",
  "aiaic.refused.no_rate_for_state": "या राज्यासाठी वाहतुकीचे दर नाहीत.",
  "aiaic.refused.state_not_held": "AIAIC महाराष्ट्र आणि मध्य प्रदेशसाठी आहे.",
  "aiaic.refused.refused": "AIAIC ने हे स्वीकारले नाही.",

  "aiaic.field.account_number": "खाते क्रमांक",
  "aiaic.field.ifsc": "IFSC",
  "aiaic.field.upi_id": "UPI आयडी",
  "aiaic.field.destination": "बँक खाते किंवा UPI आयडी",

  "aiaic.crisis.title": "कृपया आज कोणाशी तरी बोला",
  "aiaic.crisis.lead": "मदत मोफत आणि गोपनीय आहे. तुम्ही कधीही फोन करू शकता.",

  "aiaic.sell.title": "माझा माल विका",
  "aiaic.sell.state": "राज्य",
  "aiaic.sell.state.mh": "महाराष्ट्र",
  "aiaic.sell.state.mp": "मध्य प्रदेश",
  "aiaic.sell.district": "विक्रीचा जिल्हा",
  "aiaic.sell.crop": "पीक",
  "aiaic.sell.quantity": "किती",
  "aiaic.sell.quantity.other": "दुसरे प्रमाण",
  "aiaic.sell.quintals": "{n} क्विंटल",
  "aiaic.sell.quintals.one": "1 क्विंटल",
  "aiaic.sell.grade": "दर्जा",
  "aiaic.sell.grade.none": "दर्जा ठरवलेला नाही",
  "aiaic.sell.price": "तुमची किंमत, प्रति क्विंटल (₹)",
  "aiaic.sell.price.reading": "जिल्ह्याचे मंडी भाव वाचत आहे…",
  "aiaic.sell.price.low": "सर्वात कमी",
  "aiaic.sell.price.middle": "मधला",
  "aiaic.sell.price.high": "सर्वात जास्त",
  "aiaic.sell.price.yours": "तुमची",
  "aiaic.sell.price.source": "{n} मंडी · {source} · {day}",
  "aiaic.sell.price.none":
    "या जिल्ह्यातील कोणत्याही मंडीत अलीकडे या पिकाचा भाव आला नाही: तुमची किंमत लिहा.",
  "aiaic.sell.total": "एकूण",
  "aiaic.sell.consent":
    "नोंद केल्याने या विक्रीची नोंद AIAIC मध्ये राहते (जिल्हा, पीक, प्रमाण, किंमत; तुमचा फोन नंबर कधीच नाही).",
  "aiaic.sell.submit": "विक्रीसाठी नोंद करा",
  "aiaic.sell.notice.sell-1":
    "नोंद करून तुम्ही मान्य करता की AIAIC या विक्रीची नोंद ठेवते (तुमचा जिल्हा, पीक, प्रमाण आणि किंमत; तुमचा फोन नंबर कधीच नाही). तुम्ही ते कधीही मागे घेऊ शकता.",
  "aiaic.sell.notice.sell-2":
    "नोंद करून तुम्ही मान्य करता की AIAIC या विक्रीची नोंद ठेवते (तुमचा जिल्हा, पीक, प्रमाण आणि किंमत; तुमचा फोन नंबर कधीच नाही). AIAIC कडे नोंदलेले खरेदीदार तुमच्या लॉटचे पीक, प्रमाण, दिवस आणि जिल्हा पाहतात, तुमचा फोन नंबर कधीच नाही; AIAIC ची टीम त्यांना त्याचा तालुका, त्याची प्रत किंवा तुमची मागणी किंमतही दाखवू शकते, आणि AIAIC ने नेमलेले भागीदार त्याचा जिल्हा आणि तालुका पाहतात. तुम्ही ते कधीही मागे घेऊ शकता.",
  "aiaic.sell.notice.changed":
    "नोंदीसाठीचे AIAIC चे शब्द बदलले आहेत. खाली ते पुन्हा वाचा, मग नोंदीसाठी दाबा.",
  "aiaic.sell.notice.unknown":
    "नोंदीपूर्वी AIAIC जे शब्द वाचायला सांगते ते या ॲपमध्ये नाहीत, म्हणून इथे नोंद बंद आहे. तुमची उत्तरे ठेवली आहेत.",
  "aiaic.sell.saving": "नोंद करत आहे…",
  "aiaic.sell.done": "नोंद झाली. खरेदीदारांच्या ऑफर ऑर्डरमध्ये दिसतील.",
  "aiaic.sell.kept": "तुमची आधीची उत्तरे या फोनवर ठेवली आहेत. प्रत्येक उत्तर तपासा.",
  "aiaic.sell.far.ask":
    "क्विंटलला {price} ही किंमत {day} रोजी मंडींनी दिलेल्या भावांपासून खूप दूर आहे: {low} ते {high}. तुमची किंमत बरोबर आहे का?",
  "aiaic.sell.far.yes": "हो, {price} ने नोंद करा",
  "aiaic.sell.far.change": "नाही, माझी किंमत बदला",
  "aiaic.sell.see_offers": "ऑफर पाहा",
  "aiaic.sell.another": "आणखी माल नोंदवा",
  "aiaic.sell.step.list": "तुमच्या विक्रीच्या पायऱ्या",
  "aiaic.sell.step.where": "तुमचा माल कुठे आहे?",
  "aiaic.sell.step.crop": "कोणते पीक?",
  "aiaic.sell.step.quantity": "किती विकणार?",
  "aiaic.sell.step.grade": "त्याचा दर्जा, माहीत असल्यास",
  "aiaic.sell.step.price": "तुमची किंमत, प्रति क्विंटल",
  "aiaic.sell.step.check": "तपासा आणि नोंदवा",
  "aiaic.sell.list_named": "{crop}, {qty}, क्विंटलला {price}: विक्रीसाठी नोंद करा",
  "aiaic.sell.price.use": "ही किंमत वापरा",
  "aiaic.sell.price.hint":
    "या जिल्ह्याच्या मंडी भावांच्या मधल्या भावावरून भरले आहे. तुम्ही ते बदलू शकता.",
  "aiaic.sell.price.range":
    "तुमची किंमत 0 पेक्षा जास्त आणि क्विंटलला ₹10,00,000 पर्यंत, आकड्यात द्या.",
  "aiaic.sell.price.source_no_n": "{source} · {day}",
  "aiaic.sell.price.failed":
    "जिल्ह्याचे मंडी भाव वाचता आले नाहीत: तुमची किंमत लिहा, किंवा पुन्हा प्रयत्न करा.",
  "aiaic.sell.far.held": "आधी वरच्या, तुमच्या किमतीच्या प्रश्नाचे उत्तर द्या.",

  "aiaic.lots.title": "मी काय विकत आहे",
  "aiaic.lots.empty": "अजून काहीही नोंदवलेले नाही.",
  "aiaic.lots.left": "{qty} पैकी {left} क्विंटल उरले",
  "aiaic.lots.offers": "खुल्या ऑफर: {n}",
  "aiaic.lots.status.open": "ऑफरसाठी खुले",
  "aiaic.lots.status.sold": "विकले",
  "aiaic.lots.status.withdrawn": "मागे घेतले",
  "aiaic.lots.price": "क्विंटलला {price}",
  "aiaic.lots.stop": "हे विकणे थांबवा",
  "aiaic.lots.stop.confirm": "हा माल विकणे थांबवायचे? त्याच्या खुल्या ऑफरही बंद होतील.",
  "aiaic.lots.stop.yes": "हो, थांबवा",
  "aiaic.lots.stop.trip":
    "या लॉटसाठी प्रवास मागितलेला आहे: त्याची विक्री थांबवल्यास तो प्रवास रद्द होतो, माल उचलला गेला नसेल तर.",
  "aiaic.lots.stop.trip_called_off": "त्याच्यासोबत त्याचा प्रवासही रद्द झाला.",
  "aiaic.lots.stop.trip_refund_owed":
    "त्या प्रवासासाठी तुम्ही पैसे भरले होते: ते तुम्हाला परत द्यायचे आहेत हे AIAIC च्या टीमला कळवले आहे, आणि टीम Cashfree च्या डॅशबोर्डमध्ये परतावा करते.",
  "aiaic.lots.details": "तपशील पहा",
  "aiaic.lot.listed_on": "{day} रोजी नोंदवले",
  "aiaic.problem.listing_not_found": "ही नोंद तुमच्या नोंदींमध्ये नाही.",

  "aiaic.offers.title": "तुमच्यासाठी ऑफर",
  "aiaic.offers.empty":
    "अजून ऑफर नाही. तुमचा माल विक्रीसाठी नोंदवा (माझा माल विका): त्यावर खरेदीदारांच्या ऑफर्स इथे दिसतात.",
  "aiaic.offer.from": "{district} मधील {kind}",
  "aiaic.demand.title": "माल शोधणारे खरेदीदार",
  "aiaic.demand.intro":
    "{district} साठी AIAIC च्या टीमने दिलेले खरेदीदार. तुमचा माल AIAIC वर विक्रीला ठेवा, म्हणजे ते तुम्हाला ऑफर देऊ शकतील.",
  "aiaic.demand.any_crop": "कोणतेही पीक",
  "aiaic.demand.up_to": "क्विंटलला {price} पर्यंत देतील",
  "aiaic.demand.qty_range": "{min} ते {max} क्विंटल",
  "aiaic.demand.qty_up_to": "{max} क्विंटलपर्यंत",
  "aiaic.demand.qty_from": "किमान {min} क्विंटल",
  "aiaic.demand.needed_by": "{day} पर्यंत हवा",
  "aiaic.demand.needed_from": "{day} पासून हवा",
  "aiaic.demand.sell": "{crop} विक्रीला ठेवा",
  "aiaic.demand.sell_any": "माझा माल विक्रीला ठेवा",
  "aiaic.demand.not_offer":
    "हे खरेदीदाराने AIAIC ला सांगितलेले आहे, ऑफर नाही. तुम्ही ऑफर स्वीकारल्यावरच भाव ठरतो, आणि खरेदीदाराचे नाव त्याच्या ऑफरमध्ये दिसते.",
  "aiaic.pooled.at": "{place} येथे माल एकत्र केला",
  "aiaic.pooled.at_with_one": "{place} येथे आणखी 1 शेतकऱ्याच्या मालासोबत एकत्र केला",
  "aiaic.pooled.at_with": "{place} येथे आणखी {n} शेतकऱ्यांच्या मालासोबत एकत्र केला",
  "aiaic.pooled.only": "या विक्रीसाठी माल एकत्र केला",
  "aiaic.pooled.with_one": "आणखी 1 शेतकऱ्याच्या मालासोबत एकत्र केला",
  "aiaic.pooled.with": "आणखी {n} शेतकऱ्यांच्या मालासोबत एकत्र केला",
  "aiaic.pooled.total": "एकूण {q} क्विंटल",
  "aiaic.gplan.title": "गट विक्री योजना",
  "aiaic.gplan.intro":
    "AIAIC ची टीम तुमचा माल ({crop}) आणखी {n} शेतकऱ्यांच्या मालासोबत विकण्याची योजना करत आहे ({day} चे भाव).",
  "aiaic.gplan.intro_alone":
    "AIAIC ची टीम तुमचा माल ({crop}) कुठे विकायचा याची योजना करत आहे ({day} चे भाव).",
  "aiaic.gplan.goes": "{q} क्विंटल {mandi} येथे, क्विंटलला {price}",
  "aiaic.gplan.keep": "तुमच्या {q} क्विंटलमधून वाहतूक आणि शुल्कानंतर सुमारे {kept} राहतील.",
  "aiaic.gplan.not_sent": "तुमचे {q} क्विंटल योजनेच्या गाड्यांमध्ये नाहीत.",
  "aiaic.gplan.note": "ही योजना आहे, ऑफर नाही: यात भाव ठरत नाही आणि काहीही विकले जात नाही.",
  "aiaic.gplan.join": "गट विक्रीत सामील व्हा",
  "aiaic.gplan.decline": "या वेळी नाही",
  "aiaic.gplan.you_joined": "तुम्ही सामील होत असल्याचे सांगितले. तुम्ही उत्तर बदलू शकता.",
  "aiaic.gplan.you_declined": "तुम्ही या वेळी नाही असे सांगितले. तुम्ही उत्तर बदलू शकता.",
  "aiaic.gplan.closed": "ही विक्री नोंद बंद आहे: उत्तर द्यायचे काही नाही.",
  "aiaic.offer.chip.open": "खुली",
  "aiaic.offer.chip.expired": "मुदत संपली",
  "aiaic.offer.chip.accepted": "स्वीकारली",
  "aiaic.offer.chip.rejected": "तुम्ही नाही म्हणालात",
  "aiaic.offer.chip.withdrawn": "बंद",
  "aiaic.offer.your_price": "तुमची किंमत: {price}",
  "aiaic.offer.open_until": "{day} पर्यंत खुली",
  "aiaic.offer.accept": "ही ऑफर स्वीकारा",
  "aiaic.offer.reject": "नाही म्हणा",
  "aiaic.offer.see": "ऑफर पाहा",
  "aiaic.offer.confirm.title": "ही ऑफर स्वीकारायची?",
  "aiaic.offer.confirm.final":
    "तुम्ही हो म्हटल्यावर ही विक्री ठरते आणि या अॅपमध्ये परत घेता येत नाही.",
  "aiaic.offer.confirm.yes": "हो, स्वीकारा",
  "aiaic.offer.reject.confirm": "या ऑफरला नाही म्हणायचे?",
  "aiaic.offer.reject.yes": "हो, नाही म्हणा",
  "aiaic.offer.became_sale": "विक्री पाहा",

  "aiaic.sales.title": "माझ्या विक्री",
  "aiaic.sales.empty":
    "अजून कोणतीही विक्री ठरलेली नाही. तुम्ही खरेदीदाराची ऑफर स्वीकारली की विक्री इथे दिसते.",
  "aiaic.sale.agreed": "{amount} ठरले",
  "aiaic.sale.ref": "ऑर्डर {ref}",
  "aiaic.sale.open": "विक्री पाहा",
  "aiaic.sale.cancelled": "ही विक्री रद्द झाली.",
  "aiaic.sale.cancel_reason.buyer_called_off": "खरेदीदाराने ती रद्द केली.",
  "aiaic.sale.cancel_reason.sold_elsewhere": "तुम्ही माल दुसरीकडे विकला.",
  "aiaic.sale.cancel_reason.no_transport": "वाहतूक मिळाली नाही.",
  "aiaic.sale.cancel_reason.quality_did_not_match": "गुणवत्ता जुळली नाही.",
  "aiaic.sale.next.buyer_collects": "पुढे: खरेदीदार तुमच्या शेतातून माल उचलेल.",
  "aiaic.sale.next.farmer_delivers": "पुढे: तुम्ही माल खरेदीदाराच्या आवारात पोहोचवाल.",
  "aiaic.sale.next.collection_point": "पुढे: तुम्ही संकलन केंद्रावर माल द्याल.",
  "aiaic.sale.next.as_written": "पुढे: खरेदीदाराच्या स्वतःच्या शब्दांप्रमाणे माल देणे.",
  "aiaic.sale.next.delivered": "पुढे: खरेदीदाराला पोहोच.",
  "aiaic.sale.next.reconciliation": "पुढे: खरेदीदारासोबत प्रमाण तपासले जाईल.",

  "aiaic.buyer.processor": "प्रक्रिया करणारा",
  "aiaic.buyer.wholesaler": "घाऊक व्यापारी",
  "aiaic.buyer.distributor": "वितरक",
  "aiaic.buyer.reseller": "व्यापारी",
  "aiaic.buyer.retailer": "दुकान",
  "aiaic.buyer.consumer": "खरेदीदार",
  "aiaic.buyer.named": "खरेदीदार: {name}",

  "aiaic.terms.buyer_collects": "खरेदीदार 3 दिवसांत तुमच्या शेतातून माल नेईल",
  "aiaic.terms.farmer_delivers": "तुम्ही खरेदीदाराच्या आवारात माल पोहोचवाल",
  "aiaic.terms.collection_point": "संकलन केंद्रावर माल दिला जाईल",
  "aiaic.terms.as_written": "खरेदीदाराच्या स्वतःच्या अटी",

  "aiaic.step.agreed": "ठरले",
  "aiaic.step.paid": "खरेदीदाराने भरले",
  "aiaic.step.handover": "माल दिला",
  "aiaic.step.delivered": "पोहोचले",
  "aiaic.step.money": "तुम्हाला पैसे",
  "aiaic.step.state.done": "झाले",
  "aiaic.step.state.now": "आत्ता",
  "aiaic.step.state.todo": "पुढे",
  "aiaic.step.state.stopped": "थांबले",
  "aiaic.step.state.told": "सांगितलेले, AIAIC ने पाहिलेले नाही",
  "aiaic.step.state.unseen": "AIAIC बाहेर, AIAIC ने पाहिलेले नाही",
  "aiaic.step.together": "एकाच वेळी: {a} आणि {b}.",

  "aiaic.pay.title": "पेमेंट",
  "aiaic.pay.no_link":
    "अजून पेमेंट लिंक नाही: माल देण्यापूर्वी खरेदीदारासोबत पैसे कसे द्यायचे ते ठरवा.",
  "aiaic.pay.link_being_made":
    "AIAIC आत्ता खरेदीदारासाठी पेमेंट लिंक तयार करत आहे. हे पान ती थोड्याच वेळात दाखवेल.",
  "aiaic.pay.link_by_aiaic":
    "अजून पेमेंट लिंक नाही: AIAIC ती खरेदीदारासाठी तयार करते, आणि ती तयार झाली की हे पान ती दाखवेल.",
  "aiaic.pay.state.not_connected": "अजून पेमेंट नाही",
  "aiaic.pay.state.link_created": "खरेदीदाराला लिंक पाठवली: अजून भरलेले नाही",
  "aiaic.pay.state.partially_paid": "खरेदीदाराने काही भाग भरला",
  "aiaic.pay.state.paid": "खरेदीदाराने भरले (पेमेंट कंपनीनुसार)",
  "aiaic.pay.state.link_expired": "न भरता लिंकची मुदत संपली",
  "aiaic.pay.state.link_cancelled": "लिंक रद्द केली",
  "aiaic.pay.not_onward":
    "ही लिंक AIAIC च्या पेमेंट खात्यात पैसे भरते, तुमच्या नाही: ती तुमचे पैसे पुढे पाठवत नाही.",
  "aiaic.pay.refund_owed":
    "खरेदीदाराला {amount} परत देणे बाकी आहे, AIAIC च्या पेमेंट खात्यातून, तुमच्याकडून नाही.",
  "aiaic.pay.refund_part_recorded":
    "AIAIC च्या टीमने खरेदीदाराच्या परताव्याचा काही भाग नोंदवला आहे, जो पेमेंट कंपनीच्या डॅशबोर्डमध्ये {day} रोजी केला (टीमची नोंद). उरलेली रक्कम खरेदीदाराला परत देणे बाकी आहे.",
  "aiaic.pay.refund_recorded":
    "AIAIC च्या टीमने खरेदीदाराचा संपूर्ण परतावा नोंदवला आहे, जो पेमेंट कंपनीच्या डॅशबोर्डमध्ये {day} रोजी केला (टीमची नोंद). खरेदीदाराला आणखी काहीही परत देणे बाकी नाही.",

  "aiaic.money.title": "तुमचे पैसे",
  "aiaic.money.got": "मला पैसे मिळाले",
  "aiaic.money.not_yet": "अजून नाही",
  "aiaic.farmer.money.direct.ask":
    "खरेदीदाराने तुम्हाला पैसे दिले का? आधी तुमच्या स्वतःच्या बँकेचा संदेश किंवा UPI अॅप तपासा.",
  "aiaic.farmer.money.direct.said_got":
    "तुम्ही सांगितले की {day} रोजी तुम्हाला {amount} मिळाले. AIAIC ने हे पेमेंट स्वतः पाहिलेले नाही.",
  "aiaic.farmer.money.direct.said_got_any":
    "तुम्ही सांगितले की तुम्हाला पैसे मिळाले. AIAIC ने हे पेमेंट स्वतः पाहिलेले नाही.",
  "aiaic.farmer.money.direct.said_not_yet":
    "तुम्ही सांगितले की पैसे आलेले नाहीत. हे AIAIC च्या लोकांच्या यादीत आहे.",
  "aiaic.farmer.money.direct.buyer_says":
    "खरेदीदार म्हणतात की त्यांनी {amount} भरले. तुमच्या स्वतःच्या बँकेचा संदेश किंवा UPI अॅप तपासा.",
  "aiaic.farmer.money.direct.buyer_says_any":
    "खरेदीदार म्हणतात की त्यांनी पैसे भरले. तुमच्या स्वतःच्या बँकेचा संदेश किंवा UPI अॅप तपासा.",

  "aiaic.payments.title": "पेमेंट",
  "aiaic.payments.agreed": "ठरलेले",
  "aiaic.payments.paid": "खरेदीदारांनी भरलेले",
  "aiaic.payments.sent": "तुम्हाला पाठवलेले",
  "aiaic.payments.settled": "तुमच्या बँकेत",
  "aiaic.payments.each": "प्रत्येक विक्री",
  "aiaic.payments.empty":
    "अजून विक्री नाही. तुम्ही खरेदीदाराची ऑफर स्वीकारली की त्या विक्रीचे पैसे इथे दिसतात.",
  "aiaic.payments.source":
    "भरलेले आणि बँकेत: फक्त पेमेंट कंपनीच्या म्हणण्यानुसार. पाठवलेले: AIAIC ने तुम्हाला पाठवलेले, किंवा AIAIC च्या टीमने नोंदवलेले बँक ट्रान्सफर.",

  "aiaic.storage.title": "साठवायचे की आता विकायचे: जवळची गोदामे",
  "aiaic.storage.km": "{km} किमी",
  "aiaic.storage.net": "साठवण, नुकसान आणि वाहतुकीनंतर",
  "aiaic.storage.details": "प्रत्येक गोदाम, हे कसे निवडले, स्रोत",
  "aiaic.storage.map": "नकाशावर गोदामे",
  "aiaic.glance.title": "तुमचे उत्तर एका नजरेत",
  "aiaic.glance.sell_at": "इथे विका",
  "aiaic.glance.store_at": "साठवणीचे ठिकाण",
  "aiaic.glance.trip": "वाहतूक क्विंटलला {range} ({q} क्विंटल)",
  "aiaic.glance.no_sell": "या उत्तरात कोणतीही बाजार समिती निवडलेली नाही",
  "aiaic.glance.no_store": "AIAIC कडून अजून साठवणीचे उत्तर नाही",
  "aiaic.taluka.failed": "तालुक्यांची यादी वाचता आली नाही: संपूर्ण जिल्हा धरला आहे.",
  "aiaic.refused.crop_required": "आधी पीक निवडा.",
  "aiaic.refused.quantity_out_of_range": "0 पेक्षा जास्त आणि 100,000 क्विंटलपर्यंतची संख्या द्या.",
  "aiaic.store.title": "साठवावे की आता विकावे",
  "aiaic.store.home": "साठवावे की आता विकावे?",
  "aiaic.store.home_tip": "महिन्यानुसार भाव, जवळची गोदामे, नासाडी आणि शीतगृहे",

  // HER GUIDED HOME, `/today` (Crowe EOD, 16 Nov 2026): DRAFTS for a native reader; the lane and waiting words are AIAIC's
  // website's own Marathi (`trade.lane.*`)
  "aiaic.today.title": "आज तुम्हाला काय करायचे आहे?",
  "aiaic.today.entry_tip": "विक्री, तुमचे सौदे, तुमचे पैसे आणि मदत",
  "aiaic.today.guest":
    "तुमचे स्वतःचे सौदे इथे पाहण्यासाठी साइन इन करा. पाहुणे म्हणून या ॲपमधील विक्री फक्त सरावासाठी आहे.",
  "aiaic.today.mine.title": "तुमचे सौदे आणि माल, आत्ताची स्थिती",
  "aiaic.today.mine.empty": "आत्ता तुमच्यासाठी काहीही थांबलेले नाही.",
  "aiaic.today.mine.more": "सर्व काही ऑर्डर्स आणि ऑफर्समध्ये पाहा",
  "aiaic.today.problem.kept": "खालील निवडी उघडतात, आणि एखादी व्यक्ती मदत करू शकते.",
  "aiaic.today.problem.person": "एखाद्या व्यक्तीला विचारा",
  "aiaic.today.needs_you": "तुमची गरज आहे",
  "aiaic.today.offer.title": "खरेदीदाराने ऑफर दिली",
  "aiaic.today.offer.line": "{crop} {qty}, क्विंटलला {price}: एकूण {total}",
  "aiaic.today.offer.answer": "ऑफरला उत्तर द्या",
  "aiaic.today.lot.title": "विक्रीसाठी ठेवले: खरेदीदारांची वाट",
  "aiaic.today.lot.line": "{crop} {qty}, तुमचा भाव क्विंटलला {price}",
  "aiaic.today.lot.line_no_price": "{crop} {qty}",
  "aiaic.today.lot.see": "माल पाहा",
  "aiaic.today.sale.title": "विक्री: {crop} {qty}",
  "aiaic.today.sale.group":
    "सामूहिक विक्रीचा भाग: तिच्या स्वतःच्या पायऱ्या विक्रीच्या पानावर आहेत.",
  "aiaic.today.progress.now": "{total} पैकी पायरी {n}: {step}",
  "aiaic.today.progress.beside": "{total} पैकी पायरी {n}: {step}. त्याच वेळी, पायरी {m}: {also}.",
  "aiaic.today.progress.all_done": "सर्व {total} पायऱ्या पूर्ण",
  "aiaic.today.progress.step.agreed": "विक्री ठरवणे",
  "aiaic.today.progress.step.paid": "खरेदीदाराचे पेमेंट",
  "aiaic.today.progress.step.handover": "तुमचा माल देणे",
  "aiaic.today.progress.step.delivered": "खरेदीदारापर्यंत पोहोच",
  "aiaic.today.progress.step.money": "तुमचे पैसे",
  "aiaic.today.state.order": "ऑर्डर",
  "aiaic.today.state.payment": "खरेदीदाराचे पेमेंट",
  "aiaic.today.state.delivery": "पोहोच",
  "aiaic.today.state.money": "तुमचे पैसे",
  "aiaic.today.lane.called_off": "रद्द केली",
  "aiaic.today.lane.disputed": "अडचण कळवली",
  "aiaic.today.lane.reconciled": "प्रमाण तपासले",
  "aiaic.today.lane.delivered": "पोहोचले",
  "aiaic.today.lane.on_the_way": "वाटेवर",
  "aiaic.today.lane.being_readied": "तयार होत आहे",
  "aiaic.today.lane.agreed": "ठरली",
  "aiaic.today.lane.since": "{day} पासून",
  "aiaic.today.waiting.farmer": "तुमची वाट",
  "aiaic.today.waiting.buyer": "खरेदीदाराची वाट",
  "aiaic.today.waiting.team": "AIAIC च्या टीमची वाट",
  "aiaic.today.waiting.partner_aggregator": "एकत्रीकरण करणाऱ्याची वाट",
  "aiaic.today.waiting.partner_processor": "प्रक्रिया करणाऱ्याची वाट",
  "aiaic.today.waiting.partner_warehouse": "गोदामाची वाट",
  "aiaic.today.waiting.partner_transporter": "वाहतूकदाराची वाट",
  "aiaic.today.waiting.partner_adhtiya": "अडत्याची वाट",
  "aiaic.today.delivery.none": "कोणतीही पायरी नोंदवलेली नाही",
  "aiaic.today.stage.aggregation": "संकलन केंद्रावर एकत्र केले",
  "aiaic.today.stage.quality_grading": "तपासणी आणि प्रतवारी",
  "aiaic.today.stage.storage": "गोदामात",
  "aiaic.today.stage.processing": "प्रक्रिया केली",
  "aiaic.today.stage.pickup": "माल उचलला",
  "aiaic.today.stage.in_transit": "रस्त्यावर",
  "aiaic.today.stage.delivered": "पोहोचले",
  "aiaic.today.stage.delivery_exception": "अडचण कळवली",
  "aiaic.today.stage.reconciliation": "प्रमाण तपासले",
  "aiaic.today.stage.other": "दुसरी पायरी",
  "aiaic.today.step.done": "झाले",
  "aiaic.today.step.pending": "सुरू आहे",
  "aiaic.today.step.failed": "झाले नाही",
  "aiaic.today.step.corrected": "चुकून नोंदवले, AIAIC च्या टीमने दुरुस्त केले",
  "aiaic.today.step.other": "AIAIC ने नोंदवल्याप्रमाणे",
  "aiaic.today.step.practice": "सरावाची पायरी",
  "aiaic.today.known.provider_reference": "सेवा देणाऱ्याच्या संदर्भ क्रमांकावरून",
  "aiaic.today.known.document_reference": "कागदपत्राच्या क्रमांकावरून",
  "aiaic.today.known.operator_observed": "AIAIC च्या टीमने पाहिले",
  "aiaic.today.known.partner_observed": "भागीदाराने नोंदवले",
  "aiaic.today.known.buyer_confirmed": "खरेदीदाराने स्वतः सांगितले",
  "aiaic.today.money.reached": "तुमच्या बँकेत (पेमेंट कंपनीनुसार)",
  "aiaic.today.money.sent": "तुम्हाला पाठवले: तुमच्या बँकेकडे जात आहे",
  "aiaic.today.money.held": "AIAIC कडे तुमचे पैसे आहेत",
  "aiaic.today.money.buyer_paid": "खरेदीदाराने भरले",
  "aiaic.today.money.not_paid": "खरेदीदाराने भरलेले नाही",
  "aiaic.today.money.stopped": "या विक्रीवर पैसे हलत नाहीत",
  "aiaic.today.money.refund_owed":
    "खरेदीदाराने पैसे दिल्यानंतर विक्री रद्द झाली: {amount} खरेदीदाराला परत जातात, AIAIC च्या पेमेंट खात्यातून, तुमच्याकडून नाही",
  "aiaic.today.money.refund_recorded":
    "खरेदीदाराने पैसे दिल्यानंतर विक्री रद्द झाली: AIAIC च्या टीमने {day} रोजी खरेदीदाराचा परतावा नोंदवला",
  "aiaic.today.money.smaller_send":
    "तुम्हाला पाठवले, AIAIC च्या टीमच्या नोंदीनुसार: {day} रोजी {rs}",
  "aiaic.today.money.gross": "ठरलेली किंमत: {amount}",
  "aiaic.today.money.transport": "वाहतूक: या विक्रीसाठी AIAIC च्या आकड्यांमध्ये नाही",
  "aiaic.today.money.none_due": "या विक्रीतून तुम्हाला काहीही येणे नाही: ती रद्द झाली.",
  "aiaic.today.money.to_her_estimate": "तुम्हाला: {amount} (तुमच्या बँकेत पोहोचेपर्यंत अंदाज)",
  "aiaic.today.money.to_her_confirmed": "तुमच्या बँकेत पोहोचले: {amount}",
  "aiaic.today.money.more": "पैशांचा तपशील",
  "aiaic.today.choose.title": "काय करायचे ते निवडा",
  "aiaic.today.card.sell_tip": "खरेदीदारांसाठी तुमचे पीक नोंदवा",
  "aiaic.today.card.sell_crop_tip": "{crop} पासून सुरुवात: तुम्ही ते बदलू शकता",
  "aiaic.today.card.orders": "ऑफर्स आणि माझ्या विक्री",
  "aiaic.today.card.orders_tip": "खरेदीदाराला उत्तर द्या, आणि प्रत्येक विक्रीच्या पायऱ्या पाहा",
  "aiaic.today.card.price": "आजचा भाव आणि कुठे विकावे",
  "aiaic.today.card.price_tip": "बाजार समित्यांच्या खऱ्या भावांवरून AIAIC ची सूचना",
  "aiaic.today.card.price_kept": "तुमच्या जतन केलेल्या पीक आणि जिल्ह्यासाठी",
  "aiaic.today.card.price_note":
    "हे प्रात्यक्षिक आहे, कृषी शास्त्रज्ञांनी तपासलेले नाही: चर्चेसाठी सूचना, कधीही आदेश नाही.",
  "aiaic.today.card.money": "माझे पैसे",
  "aiaic.today.card.money_tip":
    "खरेदीदारांनी काय भरले, AIAIC कडे तुमचे काय आहे, तुमच्या बँकेत काय पोहोचले",
  "aiaic.today.card.help": "मदत आणि एखादी व्यक्ती",
  "aiaic.today.card.help_tip": "तुमचा प्रश्न AIAIC च्या टीमला विचारा",
  "aiaic.today.person.title": "एखाद्या व्यक्तीशी बोला",
  "aiaic.today.person.team": "AIAIC च्या टीमला विचारा",
  "aiaic.today.person.contact": "AIAIC चा फोन आणि ई-मेल",
  "aiaic.today.resume.sell_crop": "तुम्ही इथे {crop} विकायला सुरुवात केली होती.",
  "aiaic.today.resume.sell": "तुम्ही इथे विक्री सुरू केली होती.",
  "aiaic.today.resume.go": "पुढे चालू ठेवा",
  "aiaic.today.resume.drop": "आत्ता नको",
  "aiaic.today.sale.ref": "{day} ची विक्री, संदर्भ",
  "aiaic.today.resume.kept": "या फोनवर ठेवले: {answers}.",
  "aiaic.store.open": "साठवणुकीचे पूर्ण उत्तर पाहा",
  "aiaic.store.step.list": "या पानाच्या पायऱ्या",
  "aiaic.store.step.of": "{total} पैकी पायरी {n}:",
  "aiaic.store.step.where": "कुठे",
  "aiaic.store.step.crop": "पीक",
  "aiaic.store.step.how_much": "किती",
  "aiaic.store.step.answer": "उत्तर",
  "aiaic.store.step.change": "बदला",
  "aiaic.store.step.change_named": "बदला: {step}",
  "aiaic.store.step.next": "पुढे",
  "aiaic.store.step.settling": "तुमचे ठिकाण आणि पीक वाचत आहोत…",
  "aiaic.store.where.other": "दुसरा जिल्हा",
  "aiaic.store.where.chosen": "निवडलेला जिल्हा:",
  "aiaic.store.where.reading": "जिल्हे वाचत आहोत…",
  "aiaic.store.where.failed": "जिल्ह्यांची यादी वाचता आली नाही.",
  "aiaic.store.where.empty": "या राज्याचे कोणतेही जिल्हे आमच्याकडे नाहीत.",
  "aiaic.store.crop.hint": "निवडताच पुढची पायरी उघडते.",
  "aiaic.store.crop.reading": "या जिल्ह्याची पिके वाचत आहोत…",
  "aiaic.store.crop.failed": "पिकांची यादी वाचता आली नाही.",
  "aiaic.store.crop.empty": "या जिल्ह्याची कोणतीही पिके आमच्याकडे नाहीत.",
  "aiaic.store.crop.not_grown":
    "या जिल्ह्यात कोणतेही पीक घेतल्याची नोंद नाही: ही पिके या जिल्ह्यासाठी आमच्याकडे आहेत.",
  "aiaic.store.crop.more": "आणखी पिके ({n})",
  "aiaic.store.crop.less": "कमी पिके",
  "aiaic.store.qty.label": "किती क्विंटल?",
  "aiaic.store.qty.other": "इतर",
  "aiaic.store.qty.other_label": "क्विंटल",
  "aiaic.store.qty.use": "हे प्रमाण वापरा",
  "aiaic.store.qty.range": "0 पेक्षा जास्त आणि 100,000 क्विंटलपर्यंतची संख्या द्या.",
  "aiaic.store.qty.skip": "वगळा: उदाहरण वापरा",
  "aiaic.store.qty.example": "{q}, उदाहरण",
  "aiaic.store.qty.example_plain": "उदाहरणाचे प्रमाण",
  // WHERE TO SELL (push 5, 24 Dec 2026): machine drafts for a native reader (D10).
  "aiaic.sellwhere.title": "कुठे विकावे",
  "aiaic.sellwhere.purpose":
    "फेरीनंतर तुमच्या हाती सर्वाधिक ठेवणारी बाजार समिती, आसपासचे त्या दिवसाचे भाव आणि त्याची कारणे.",
  "aiaic.sellwhere.home_tip": "फेरीनंतर कोणती बाजार समिती तुमच्या हाती सर्वाधिक ठेवते",
  "aiaic.sellwhere.link": "कुठे विकावे? बाजार समित्यांची तुलना करा",
  "aiaic.sellwhere.steps": "कुठे विकावे याच्या पायऱ्या",
  "aiaic.sellwhere.loading": "कुठे विकावे हे AIAIC ला विचारत आहोत…",
  "aiaic.sellwhere.failed": "कुठे विकावे याचे उत्तर मिळू शकले नाही.",
  "aiaic.sellwhere.empty": "या पिकासाठी आणि जिल्ह्यासाठी AIAIC ने दाखवण्यासारखे काही पाठवले नाही.",
  "aiaic.sellwhere.no_list":
    "या वेळी AIAIC बाजार समित्यांची यादी बनवू शकले नाही; वरचे उत्तर कायम आहे.",
  "aiaic.sellwhere.board.title": "{crop}: आज कुठे विकावे",
  "aiaic.sellwhere.board.title_plain": "आज कुठे विकावे",
  "aiaic.sellwhere.board.price": "तिथे {price} प्रति क्विंटल, तुमच्या खर्चापूर्वी",
  "aiaic.sellwhere.board.keep":
    "आमच्या अंदाजानुसार फेरीनंतर सुमारे {keep} प्रति क्विंटल हाती राहतात",
  "aiaic.sellwhere.board.keep_none": "आमच्या अंदाजानुसार फेरीनंतर हाती काहीच राहत नाही",
  "aiaic.sellwhere.board.list": "माझे पीक विक्रीसाठी नोंदवा",
  "aiaic.sellwhere.board.store": "त्याऐवजी साठवायचे? साठवणुकीचे उत्तर पहा",
  "aiaic.sellwhere.chart.title": "{day} रोजीचे भाव",
  "aiaic.sellwhere.chart.axis": "प्रति क्विंटल भाव, ₹0 पासून",
  "aiaic.sellwhere.chart.role.highest": "सर्वाधिक भाव",
  "aiaic.sellwhere.chart.role.nearby": "जवळपासची",
  "aiaic.sellwhere.chart.role.best": "हाती सर्वाधिक ठेवते",
  "aiaic.sellwhere.chart.role.lowest": "सर्वात कमी भाव",
  "aiaic.sellwhere.chart.beyond": "तुमच्या {km} किमी मर्यादेपलीकडे",
  "aiaic.sellwhere.chart.km": "{km} किमी",
  "aiaic.sellwhere.chart.key.best": "फेरीनंतर हाती सर्वाधिक",
  "aiaic.sellwhere.chart.key.other": "त्या दिवसाचे इतर भाव",
  "aiaic.sellwhere.chart.key.beyond": "तुमच्या मर्यादेपलीकडे",
  "aiaic.sellwhere.chart.table": "सर्व आकडे तक्त्यात",
  "aiaic.sellwhere.chart.col.mandi": "बाजार समिती",
  "aiaic.sellwhere.chart.col.price": "प्रति क्विंटल भाव",
  "aiaic.sellwhere.chart.col.day": "दिवस",
  "aiaic.sellwhere.list.title": "फेरीला योग्य बाजार समित्या",
  "aiaic.sellwhere.row.price": "भाव",
  "aiaic.sellwhere.row.trip": "फेरी",
  "aiaic.sellwhere.row.keep": "हाती राहतात",
  "aiaic.sellwhere.row.keep_nothing": "काहीच नाही",
  "aiaic.sellwhere.row.keep_nothing_line": "फेरीनंतर काहीच राहत नाही",
  "aiaic.sellwhere.row.no_trip": "अंदाज नाही",
  "aiaic.sellwhere.row.no_trip.mandi_not_placed": "ठिकाण माहीत नाही",
  "aiaic.sellwhere.row.no_trip.too_near_to_measure": "मोजण्याइतके दूर नाही",
  "aiaic.sellwhere.km.districts": "जिल्हा केंद्रांमध्ये {km} किमी",
  "aiaic.sellwhere.km.own_district": "तुमच्या जिल्ह्यात",
  "aiaic.sellwhere.row.tag.nearest": "सर्वात जवळची",
  "aiaic.sellwhere.row.tag.choice": "AIAIC चे उत्तर",
  "aiaic.sellwhere.row.tag.best": "हाती सर्वाधिक",
  "aiaic.sellwhere.held.below_cut_off": "हाती कमी राहते",
  "aiaic.sellwhere.held.beyond_limit": "मर्यादेपलीकडे",
  "aiaic.sellwhere.held.other_day": "त्या दिवशी भाव नाही",
  "aiaic.sellwhere.held.other_variety": "त्या दिवशी दुसरे वाण",
  "aiaic.sellwhere.trade.title": "लांबची फेरी फायद्याची आहे का?",
  "aiaic.sellwhere.trip_note":
    "वरची यादी ती कुठून मोजते ते सांगते; हे कार्ड तुम्ही दिलेल्या तालुक्यापासून किंवा ठिकाणापासून फेरी मोजते, त्यामुळे दोघांचे आकडे वेगळे असू शकतात.",
  "aiaic.sellwhere.details": "तपशील: AIAIC ची कारणे, स्रोत आणि मर्यादा",
  "aiaic.sellwhere.none.title": "तुमच्या मर्यादेत तुलना करण्यासाठी बाजार समिती नाही",
  "aiaic.sellwhere.none.nearest_title": "भाव कळवलेल्या सर्वात जवळच्या बाजार समित्या",
  "aiaic.sellwhere.none.price_day": "{day} रोजी {price} प्रति क्विंटल, तुमच्या खर्चापूर्वी",
  "aiaic.sellwhere.none.wider": "{km} किमीपर्यंतच्या बाजार समित्यांची तुलना करा",
  "aiaic.sellwhere.none.wider_note":
    "लांबच्या फेरीचा खर्च जास्त असतो: त्यानंतर तुमच्या हाती काय राहते ते उत्तर सांगते.",
  "aiaic.sellwhere.limit.chosen":
    "तुम्ही निवडल्याप्रमाणे {km} किमीपर्यंतच्या बाजार समित्यांची तुलना केली; नेहमीची मर्यादा {usual} किमी आहे.",
  "aiaic.sellwhere.limit.back": "पुन्हा {km} किमी",
  // THE STEP KIT'S OWN WORDS (R2-3 lane A): DRAFTS for a native reader, the hidden ones (Error:, done, now, not yet)
  // included; the same words as the website's kit (aiaic-frontend/src/i18n/kit.js), with the storage page's colon.
  "aiaic.kit.restarted":
    "आधीची उत्तरे येथे ठेवलेली नव्हती, म्हणून उत्तर हवे असलेल्या पहिल्या पायरीपासून सुरुवात होते.",
  "aiaic.kit.step_of": "{total} पैकी पायरी {n}:",
  "aiaic.kit.n_of": "{total} पैकी {n}",
  "aiaic.kit.state.open": "आता",
  "aiaic.kit.state.done": "झाले",
  "aiaic.kit.state.todo": "अजून नाही",
  "aiaic.kit.state.again": "पुन्हा तपासा",
  "aiaic.kit.change": "बदला",
  "aiaic.kit.change_named": "बदला: {step}",
  "aiaic.kit.check_again": "याआधीचे एक उत्तर बदलले आहे: ही पायरी पुन्हा तपासा.",
  "aiaic.kit.continue": "पुढे चला",
  "aiaic.kit.choose": "निवडा…",
  "aiaic.kit.choose_one": "पुढे जाण्यासाठी यादीतून एक निवडा.",
  "aiaic.kit.error_prefix": "चूक:",
  "aiaic.kit.sending": "पाठवत आहे…",
  "aiaic.kit.try_again_named": "पुन्हा प्रयत्न करा: {action}",
  "aiaic.kit.done_on": "झाले: {day} रोजी नोंदवले",
  "aiaic.kit.done": "झाले",
  "aiaic.kit.next_title": "पुढे काय होते:",
  "aiaic.kit.title.fixed": "{question} ({total} पैकी {n}) - {flow} - {app}",
  "aiaic.kit.title.open": "{question} - {flow} - {app}",
  "aiaic.store.tone.good": "चांगले चिन्ह",
  "aiaic.store.tone.warn": "काळजी घ्या",
  "aiaic.store.plan_loading": "उत्तर वाचत आहोत…",
  "aiaic.store.plan_failed": "साठवणुकीचे उत्तर वाचता आले नाही.",
  "aiaic.store.plan_empty": "या ठिकाणासाठी आणि पिकासाठी AIAIC कडून दाखवण्यासारखे काही आले नाही.",
  "aiaic.store.advice_link": "त्याऐवजी माझा साठवणुकीचा सल्ला पाहा",
  "aiaic.store.review_note": "हे भाषांतर अजून मराठी भाषिक तज्ज्ञांनी तपासलेले नाही.",
  "aiaic.store.details": "तपशील: प्रत्येक गोदाम, हे कसे निवडले, स्रोत",
  "aiaic.store.map_chosen": "निवडलेले गोदाम",
  "aiaic.store.map_none": "यापैकी कोणत्याही गोदामाचे ठिकाण नकाशावर नाही.",
  "aiaic.store.wastage.title": "नासाडी आणि खराबी",
  "aiaic.store.wastage.published": "संस्थांनी काय प्रसिद्ध केले आहे",
  "aiaic.store.cold.title": "जवळची शीतगृहे",
  "aiaic.store.chart.title": "भाव: महिन्यानुसार आणि वर्षानुसार",
  "aiaic.store.chart.view": "भाव दाखवा",
  "aiaic.store.chart.tap": "महिन्यावर टॅप करून त्याचे आकडे पाहा",
  "aiaic.store.chart.months": "महिने",
  "aiaic.store.chart.years": "वर्षे",
  "aiaic.store.chart.usual": "नेहमीचा भाव",
  "aiaic.store.chart.band": "दैनंदिन भावांचा मधला अर्धा भाग",
  "aiaic.store.chart.best": "साधारणपणे सर्वाधिक",
  "aiaic.store.chart.lowest": "साधारणपणे सर्वात कमी",
  "aiaic.store.chart.now": "ताजा भाव, {day}",
  "aiaic.store.chart.average": "वर्षाची सरासरी",
  "aiaic.store.chart.range": "सर्वात कमी महिना ते सर्वाधिक महिना",
  "aiaic.store.chart.partial": "* वर्षाचा काही भाग: नोंदी वर्षअखेरीपर्यंत पोहोचत नाहीत",
  "aiaic.store.chart.partial_row": "वर्षाचा काही भाग",
  "aiaic.store.chart.alt_months": "आलेख: प्रत्येक महिन्याचा नेहमीचा भाव आणि त्याची मधली पातळी.",
  "aiaic.store.chart.alt_years":
    "आलेख: प्रत्येक वर्षाचा सरासरी भाव, सर्वात कमी व सर्वाधिक महिन्यासह.",
  "aiaic.store.chart.table": "आकडे तक्त्यात",
  "aiaic.store.chart.month": "महिना",
  "aiaic.store.chart.year": "वर्ष",
  "aiaic.store.chart.low": "कमी",
  "aiaic.store.chart.high": "जास्त",
  "aiaic.store.chart.highest_month": "सर्वाधिक महिना",
  "aiaic.store.chart.lowest_month": "सर्वात कमी महिना",
  "aiaic.store.chart.none": "या पिकाचे इथले जुने भाव आमच्याकडे नाहीत.",
  "aiaic.store.chart.none_months": "या पिकाचे इथले महिन्यानुसार भाव आमच्याकडे नाहीत.",
  "aiaic.store.chart.none_years": "या पिकाचे इथले वर्षानुसार भाव आमच्याकडे नाहीत.",
  "aiaic.transport.title": "वाहतूक खर्च",
  "aiaic.transport.from": "कुठून",
  "aiaic.transport.to": "कोणत्या मंडीत",
  "aiaic.transport.weight": "वजन",
  "aiaic.transport.goods": "माल",
  "aiaic.transport.km": "{km} किमी",
  "aiaic.transport.road": "रस्ता",
  "aiaic.transport.estimate": "अंदाज",
  "aiaic.transport.fare": "अंदाजे भाडे",
  "aiaic.transport.per_q": "क्विंटलला {range}",
  "aiaic.transport.trips": "{n} फेऱ्या",
  "aiaic.transport.capacity": "{q} क्विंटलपर्यंत",
  "aiaic.transport.sources": "दर: {sources}",
  "aiaic.transport.undated": "तारीख नाही",
  "aiaic.transport.route_type": "मार्ग {route}: ×{factor}, एक गृहीतक",
  "aiaic.transport.route_type.unknown": "मार्गाचा प्रकार माहीत नाही: ×{low} ते ×{high}, एक गृहीतक",
  "aiaic.transport.route.urban_urban": "शहर ते शहर",
  "aiaic.transport.route.rural_urban": "गाव ते शहर",
  "aiaic.transport.route.rural_rural": "गाव ते गाव",
  "aiaic.transport.more": "हा अंदाज कसा काढला",
  "aiaic.transport.info_only": "फक्त माहिती: हे दरपत्रक नाही, बुकिंग नाही.",
  "aiaic.transport.loading": "खर्च काढत आहे…",
  "aiaic.transport.choose_mandi": "मंडी निवडा",
  "aiaic.transport.choose_district": "तुमचा जिल्हा निवडा",
  "aiaic.transport.mandi_in_district": "{mandi} ({district} जिल्हा)",
  "aiaic.transport.source.official": "MSRTC चे दरपत्रक ({day})",
  "aiaic.transport.map": "प्रवासाचा नकाशा",
  "aiaic.routemap.title": "ठिकाणांचा नकाशा",
  "aiaic.routemap.loading": "नकाशा उघडत आहे…",
  "aiaic.routemap.unavailable": "नकाशा उघडला नाही. ठिकाणे:",
  "aiaic.routemap.km_road": "रस्त्याने {km} कि.मी.",
  "aiaic.routemap.km_estimate": "सुमारे {km} कि.मी. (अंदाज)",
  "aiaic.transport.note.from_district_centre":
    "तुमच्या शेतापासून नाही, तुमच्या जिल्ह्याच्या मध्यापासून मोजले.",
  "aiaic.transport.note.to_mandi_town": "मंडीच्या गावापर्यंत मोजले.",
  "aiaic.transport.note.from_taluka_town":
    "{taluka} च्या मुख्य गावापासून मोजले, तुमच्या शेतापासून नाही.",
  "aiaic.transport.note.from_taluka_area":
    "{taluka} तालुक्याच्या मध्यापासून मोजले, तुमच्या शेतापासून नाही.",
  "aiaic.transport.note.taluka_not_placed":
    "{taluka} चे गाव ठरवता आले नाही: जिल्ह्याच्या मध्यापासून मोजले.",
  "aiaic.transport.note.near_taluka_town":
    "बाजार समिती तुमच्या तालुक्याच्या सुरुवातीच्या ठिकाणाजवळ आहे: तुमच्या शेतापासूनचा प्रवास जास्त असू शकतो.",
  "aiaic.transport.note.near_taluka_town_warehouse":
    "गोदाम तुमच्या तालुक्याच्या सुरुवातीच्या ठिकाणाजवळ आहे: तुमच्या शेतापासूनचा प्रवास जास्त असू शकतो.",
  "aiaic.transport.note.loading_not_counted":
    "चढवणे आणि उतरवणे या आकड्यांत धरलेले नाही (खाली दिलेल्या पानानुसार प्रति ट्रक ₹500 ते 2,000).",
  "aiaic.transport.note.season_not_counted":
    "पावसाळ्यात आणि सणांच्या आठवड्यांत प्रवास 20-30% महाग पडू शकतो (खाली दिलेल्या पानानुसार); धरलेले नाही.",
  "aiaic.transport.note.shared_needs_others":
    "इतरांचा माल तुमच्या मालासोबत गेला तरच शेअर केलेल्या वाहनाचा खर्च इतका येतो: गट विक्री किंवा AIAIC चे संकलन हे घडवून आणते.",
  "aiaic.transport.note.source": "स्रोत:",
  "aiaic.transport.note.to_mandi_area":
    "मंडीला ज्या भागाचे नाव आहे त्या भागाच्या मध्यापर्यंत मोजले.",
  "aiaic.transport.note.to_district_centre":
    "या मंडीची स्वतःची जागा माहीत नाही: तिच्या जिल्ह्याच्या मध्यापर्यंत मोजले.",
  "aiaic.transport.note.distance_road": "रस्त्याचे अंतर Geoapify कडून.",
  "aiaic.transport.note.distance_estimate": "सरळ रेषा ×1.3: एक अंदाज.",
  "aiaic.transport.note.near_district_centre":
    "मंडी तुमच्या जिल्ह्याच्या मध्याजवळ आहे: तुमच्या शेतापासूनचा प्रवास जास्त लांब असू शकतो.",
  "aiaic.transport.note.approximate_centre": "इथे वापरलेला जिल्ह्याचा मध्य अंदाजे आहे.",
  "aiaic.transport.note.rates_averaged":
    "प्रति किमी: {n} प्रसिद्ध दरपत्रकांपैकी मधला दर (लांबच्या फेऱ्या), ठरलेला भाव नाही.",
  "aiaic.transport.note.short_trip_band":
    "{up_to_km} किमीपर्यंतच्या फेऱ्यांना प्रति किमी जास्त खर्च: ×{factor}.",
  "aiaic.transport.note.route_type_assumption": "मार्गाचा प्रकार: ×{factor}, एक गृहीतक.",
  "aiaic.transport.note.route_type_unknown_end":
    "एका टोकाचा जागेचा प्रकार माहीत नाही: ×{low} ते ×{high}.",
  "aiaic.transport.note.route_type_not_applied": "MSRTC चे दरपत्रक प्रत्येक रस्त्यावर सारखे आहे.",
  "aiaic.transport.note.official_rate_dated":
    "MSRTC चे अधिकृत दरपत्रक, ते सध्याचे असल्याची खात्री नाही.",
  "aiaic.transport.note.rate_beyond_printed_band":
    "{up_to} किमीच्या पुढे दर छापलेला नाही: तिथे किमीला ₹{rate} वापरले.",
  "aiaic.transport.note.return_in_high": "जास्तीचा आकडा: परतीच्या फेरीचेही भाडे धरले.",
  "aiaic.transport.note.minimum_per_trip_applied": "एका फेरीचा किमान खर्च लागू.",
  "aiaic.transport.note.several_trips": "या प्रमाणासाठी {trips} फेऱ्या.",
  "aiaic.transport.note.tolls_mixed": "काही स्रोतांच्या दरात टोल धरलेला आहे, काहींच्या नाही.",

  // 30 Oct 2026: her group sale step by step, why an offer closed, her sale's news
  "aiaic.gs.title": "तुमची गट विक्री, टप्प्याटप्प्याने",
  "aiaic.gs.now": "आता",
  "aiaic.gs.all_done": "सर्व टप्पे पूर्ण",
  "aiaic.gs.said_no_end": "आणखी काही करायचे नाही",
  "aiaic.gs.state.none": "तुमच्या विक्रीचा भाग नाही",
  "aiaic.gs.step.invited": "आमंत्रण",
  "aiaic.gs.step.answered": "तुमचे उत्तर",
  "aiaic.gs.step.finalized": "गटाचा निर्णय",
  "aiaic.gs.step.collection": "संकलन",
  "aiaic.gs.step.paid": "तुमचे पैसे",
  "aiaic.gs.price": "खरेदीदाराचा दर",
  "aiaic.gs.amount": "तुमच्या लॉटसाठी {amount}",
  "aiaic.gs.mandi_short": "तुमच्या जिल्ह्याचा बाजार भाव: {price} ({day}, {source})",
  "aiaic.gs.mandi_age": "{n} दिवस जुना",
  "aiaic.gs.mandi_age.one": "1 दिवस जुना",
  "aiaic.gs.trip_not_in_price":
    "संकलन ठिकाणापर्यंत लॉट आणण्याचा तुमचा खर्च खरेदीदाराच्या दरात नाही.",
  "aiaic.gs.gathered": "{target} पैकी {joined} ({pct}%)",
  "aiaic.gs.farmers": "{n} शेतकऱ्यांकडून · अजून हवे: {left}",
  "aiaic.gs.farmers.one": "1 शेतकऱ्याकडून · अजून हवे: {left}",
  "aiaic.gs.joined_title": "खरेदीदारासाठी सामील",
  "aiaic.gs.left_short": "अजून हवे: {left}",
  "aiaic.gs.invited.until": "आमंत्रण: {day} पर्यंत उत्तर द्या.",
  "aiaic.gs.invited.more_time": "आणखी वेळ दिला: {day} पर्यंत उत्तर द्या.",
  "aiaic.gs.invited.done": "तुमच्या लॉटसाठी खरेदीदाराची ऑफर.",
  "aiaic.gs.answered.yes": "तुम्ही होकार दिला: गटात {qty}.",
  "aiaic.gs.answered.no": "तुम्ही नकार दिला. काहीही विकले गेले नाही; तुमचा लॉट तुमचाच आहे.",
  "aiaic.gs.answered.expired":
    "उत्तर देण्याचा शेवटचा दिवस, {day}, उलटून गेला. AIAIC ची टीम आणखी वेळ देऊ शकते.",
  "aiaic.gs.answered.waiting_until": "{day} पर्यंत स्वीकारा किंवा नकार द्या.",
  "aiaic.gs.answered.waiting": "स्वीकारा किंवा नकार द्या.",
  "aiaic.gs.answered.more_time": "आणखी वेळ दिला: {day} पर्यंत स्वीकारा किंवा नकार द्या.",
  "aiaic.gs.finalized.done":
    "गट अंतिम झाला: खरेदीदाराला हव्या {target} पैकी {joined} सामील · शेतकरी: {farmers}.",
  "aiaic.gs.finalized.called_off": "गट विक्री रद्द झाली. तुमच्या लॉटमधून काहीही विकले गेले नाही.",
  "aiaic.gs.finalized.called_off_yours":
    "गट विक्री रद्द झाली. तुमची स्वतःची विक्री ठरल्याप्रमाणे राहते, तिच्या टप्प्यांसह आणि पैशांसह.",
  "aiaic.gs.called_off": "तुमची विक्री रद्द झाली. {reason}",
  "aiaic.gs.called_off_plain": "तुमची विक्री रद्द झाली.",
  "aiaic.gs.called_off_group": "गट विक्री रद्द झाली, आणि तुमची विक्रीही. {reason}",
  "aiaic.gs.called_off_group_plain": "गट विक्री रद्द झाली, आणि तुमची विक्रीही.",
  "aiaic.gs.finalized.waiting":
    "शेतकरी अजून सामील होत आहेत: आतापर्यंत {target} पैकी {joined}. उत्तरे आल्यावर AIAIC ची टीम ठरवते: अंतिम करणे, आणखी वेळ, आणखी शेतकरी किंवा रद्द करणे. तुमची स्वतःची विक्री कोणत्याही परिस्थितीत राहते.",
  "aiaic.gs.finalized.todo":
    "आतापर्यंत {target} पैकी {joined} सामील. उत्तरे आल्यावर AIAIC ची टीम ठरवते: अंतिम करणे, आणखी वेळ, आणखी शेतकरी किंवा रद्द करणे.",
  "aiaic.gs.collection.plan": "{place}, {district} येथे {day} रोजी माल द्यायचा.",
  "aiaic.gs.collection.plan_no_day": "{place}, {district} येथे माल द्यायचा; दिवस अजून ठरलेला नाही.",
  "aiaic.gs.collection.bring": "तुमचा लॉट {day} रोजी {place}, {district} येथे आणा.",
  "aiaic.gs.collection.bring_no_day":
    "तुमचा लॉट {place}, {district} येथे आणा: दिवस AIAIC ची टीम सांगेल.",
  "aiaic.gs.collection.done": "{place} येथे संकलन झाले.",
  "aiaic.gs.collection.done_qty": "{place} येथे संकलन झाले: {qty} वजन केले.",
  "aiaic.gs.collection.handed_over": "माल दिला.",
  "aiaic.gs.collection.not_now": "संकलन नाही: ही विक्री रद्द झाली.",
  "aiaic.gs.collection.not_done":
    "संकलन झाले नाही अशी नोंद आहे: मदत पानावर AIAIC च्या टीमला विचारा.",
  "aiaic.gs.paid.reached": "तुमचे पैसे तुमच्या बँकेत पोहोचले.",
  "aiaic.gs.paid.cancelled": "पैसे नाहीत: ही विक्री रद्द झाली.",
  "aiaic.gs.paid.sent": "AIAIC तुमचे पैसे पाठवत आहे.",
  "aiaic.gs.paid.buyer_paid": "खरेदीदाराने पैसे दिले.",
  "aiaic.gs.paid.waiting": "खरेदीदाराच्या पैशांची वाट.",
  "aiaic.gs.accept": "हो, {qty} घेऊन सामील व्हा",
  "aiaic.gs.accept_next":
    "तुमचा लॉट गट विक्रीत सामील होतो. AIAIC च्या टीमने गट अंतिम केल्यावर तो {day} रोजी {place} येथे आणायचा.",
  "aiaic.gs.accept_next_no_day":
    "तुमचा लॉट गट विक्रीत सामील होतो. AIAIC च्या टीमने गट अंतिम केल्यावर तो {place} येथे आणायचा.",
  "aiaic.gs.accept_next_plain": "तुमचा लॉट गट विक्रीत सामील होतो: त्यातून तुमची विक्री ठरते.",
  "aiaic.gs.decline": "नाही, या वेळी नाही",
  "aiaic.gs.decline_next":
    "काहीही विकले जात नाही. तुमचा लॉट तुमचाच राहतो, इतर खरेदीदारांसाठी खुला.",
  "aiaic.gs.confirm_accept": "{qty} घेऊन गट विक्रीत सामील व्हायचे?",
  "aiaic.gs.confirm_accept_yes": "हो, सामील व्हा",
  "aiaic.gs.confirm_decline": "या गट विक्रीला नकार द्यायचा?",
  "aiaic.gs.decline_final": "नकार दिल्यावर या आमंत्रणाला या ॲपमध्ये पुन्हा उत्तर देता येत नाही.",
  "aiaic.gs.wait": "आता काही करायचे नाही. हे पान आपोआप बदलते.",
  "aiaic.gs.give_destination": "तुमचा UPI आयडी किंवा बँक खाते द्या",
  "aiaic.gs.no_facts":
    "ही ऑफर एका गट विक्रीचा भाग आहे, पण AIAIC च्या उत्तरात गटाचे तपशील नाहीत. तरीही या ऑफरला उत्तर देता येते.",
  "aiaic.gs.record": "तुमच्या विक्रीवर नोंदलेला प्रत्येक टप्पा ({n})",
  "aiaic.offers.closed_title": "बंद झालेल्या ऑफर",
  "aiaic.offer.closed.lot_sold": "तुमचा लॉट दुसऱ्या ऑफरला विकला गेला, म्हणून ही ऑफर बंद झाली.",
  "aiaic.offer.closed.listing_withdrawn": "तुमचा लॉट विक्रीतून काढला गेला, म्हणून ही ऑफर बंद झाली.",
  "aiaic.offer.closed.pool_filled":
    "इतर शेतकऱ्यांनी खरेदीदाराची मागणी आधीच भरली, म्हणून हे आमंत्रण बंद झाले. तुमच्या लॉटमधून काहीही विकले गेले नाही.",
  "aiaic.offer.closed.pool_closed":
    "तुमच्या उत्तराआधी गट विक्री बंद झाली, म्हणून हे आमंत्रण बंद झाले. तुमच्या लॉटमधून काहीही विकले गेले नाही.",
  "aiaic.offer.closed.pool_finalized":
    "तुमच्या उत्तराआधी गट विक्री अंतिम झाली, म्हणून हे आमंत्रण बंद झाले. तुमच्या लॉटमधून काहीही विकले गेले नाही.",
  "aiaic.offer.closed.pool_called_off":
    "गट विक्री रद्द झाली, म्हणून हे आमंत्रण बंद झाले. तुमच्या लॉटमधून काहीही विकले गेले नाही.",
  "aiaic.offer.closed.pool_resized":
    "गट विक्रीने तुमच्याकडे दुसरे प्रमाण मागितले: हे आमंत्रण बंद झाले, आणि नवे तुमच्या ऑफरमध्ये आहे.",
  "aiaic.offer.closed.other": "ही ऑफर बंद झाली.",
  "aiaic.offer.why_not.other": "ही ऑफर आता स्वीकारता येत नाही.",
  "aiaic.notice.offer": "नवीन ऑफर, {qty}, क्विंटलला {price}.",
  "aiaic.notice.more_time":
    "{qty} च्या ऑफरला (क्विंटलला {price}) उत्तर द्यायला आणखी वेळ: {day} पर्यंत उत्तर देता येईल.",
  "aiaic.notice.more_time_no_day": "{qty} च्या ऑफरला (क्विंटलला {price}) उत्तर द्यायला आणखी वेळ.",
  "aiaic.notice.step.done": "{stage}: पूर्ण.",
  "aiaic.notice.step.pending": "{stage}: वाट पाहत आहे.",
  "aiaic.notice.step.failed": "{stage}: झाले नाही.",
  "aiaic.notice.step.other": "{stage}: नवी बातमी आहे.",
  "aiaic.notice.step_other": "तुमच्या विक्रीचा एक टप्पा",
  "aiaic.notice.step_corrected": "{stage}: चुकून नोंदवले, AIAIC च्या टीमने दुरुस्त केले",
  "aiaic.notice.problem": "माल पोहोचवताना अडचण: {kind}.",
  "aiaic.notice.practice": "(सराव)",
  "aiaic.notice.sale_ref": "विक्रीचा संदर्भ",
  "aiaic.notice.cancelled": "तुमची {qty} ची विक्री रद्द झाली.",
  "aiaic.notice.cancelled_no_qty": "तुमची विक्री रद्द झाली.",
  "aiaic.notice.lot_open_again": "तुमचा लॉट पुन्हा ऑफर घेतो.",
  "aiaic.share.title": "खरेदीदारांना तुमच्याबद्दल काय दिसते",
  "aiaic.share.name_on": "तुमचे नाव: खरेदीदारांना दिसते",
  "aiaic.share.name_off": "तुमचे नाव: खरेदीदारांना दिसत नाही",
  "aiaic.share.never_phone": "AIAIC खरेदीदारांना तुमचा फोन नंबर कधीही दाखवत नाही.",
  "aiaic.share.sees.toggle": "खरेदीदारांना आता काय दिसते ({n})",
  "aiaic.share.sees.offer_and_order_terms":
    "तुम्हाला आलेल्या प्रत्येक ऑफर व ऑर्डरच्या खरेदीदाराला: त्याचे पीक, प्रमाण, दर्जा, किंमत आणि माल देण्याची पद्धत",
  "aiaic.share.sees.district": "तुमचा जिल्हा",
  "aiaic.share.sees.state": "तुमचे राज्य (तुमचा जिल्हा नाही)",
  "aiaic.share.sees.lot_crop": "तुमच्या लॉटचे पीक",
  "aiaic.share.sees.lot_quantity_left": "प्रत्येक लॉटमध्ये किती माल उरला आहे",
  "aiaic.share.sees.lot_min_lot": "प्रत्येक लॉटची कमीत कमी विक्री",
  "aiaic.share.sees.lot_days": "प्रत्येक लॉट तयार असण्याचे दिवस",
  "aiaic.share.sees.lot_taluka": "तुमच्या लॉटचा तालुका",
  "aiaic.share.sees.lot_grade": "तुम्ही प्रत्येक लॉटला दिलेला दर्जा",
  "aiaic.share.sees.lot_asking_price": "प्रत्येक लॉटसाठी तुम्ही मागितलेली किंमत",
  "aiaic.share.sees.other": "आणखी एक माहिती, जिचे नाव या ॲपकडे नाही",
  "aiaic.share.not_held.phone":
    "तुमचा फोन नंबर: AIAIC कडे खरेदीदारांसाठी तो नाही, म्हणून तो कधीही दाखवला जात नाही.",
  "aiaic.share.not_held.village": "तुमचे गाव: AIAIC कडे ते नाही, म्हणून ते कधीही दाखवले जात नाही.",
  "aiaic.share.q": "खरेदीदारांना तुमचे नाव दाखवायचे?",
  "aiaic.share.again":
    "तुम्ही होय म्हटल्यानंतर AIAIC ने हे शब्द बदलले. तुम्ही पुन्हा होय म्हणेपर्यंत तुमचे नाव दाखवले जात नाही.",
  "aiaic.share.changed_now":
    "AIAIC ने हे शब्द आत्ताच बदलले. ते वाचा, मग पुन्हा निवडा. काहीही बदलले नाही.",
  "aiaic.share.see": "खरेदीदारांना दिसते",
  "aiaic.share.would_see": "खरेदीदारांना दिसेल",
  "aiaic.share.practice_name": "सरावाचे नाव, तुमचे स्वतःचे कधीच नाही",
  "aiaic.share.farmer_of_district": "“तुमच्या जिल्ह्यातील एक शेतकरी”",
  "aiaic.share.farmer_of_state": "“तुमच्या राज्यातील एक शेतकरी”",
  "aiaic.share.yes": "माझे नाव खरेदीदारांना दाखवा",
  "aiaic.share.no": "नको, नाव लपवलेलेच ठेवा",
  "aiaic.share.no_done": "तुमचे नाव लपवलेलेच राहते. काहीही पाठवले नाही.",
  "aiaic.share.stop": "माझे नाव दाखवणे थांबवा",
  "aiaic.share.on_since": "{day} पासून दाखवले जाते.",
  "aiaic.share.done_on": "तुमचे लॉट पाहणाऱ्या खरेदीदारांना आता तुमचे नाव दिसते.",
  "aiaic.share.done_off":
    "खरेदीदारांना आता तुमचे नाव दिसत नाही. आधी ज्या खरेदीदाराने ते पाहिले, त्याच्या ते लक्षात राहू शकते.",
  "aiaic.share.on_held": "तुम्ही होय म्हटले, पण खरेदीदारांना आता तुमचे नाव दिसत नाही:",
  "aiaic.share.why.field_not_held":
    "AIAIC कडे तुमची अशी माहिती नाही, म्हणून ती खरेदीदारांना कधीही दाखवली जात नाही.",
  "aiaic.share.why.no_name_held": "तुमच्या AIAIC खात्यात नाव नाही, म्हणून दाखवण्यासाठी नाव नाही.",
  "aiaic.share.why.name_holds_a_number":
    "तुमच्या खात्याच्या नावात एक नंबर आहे, म्हणून AIAIC ते खरेदीदारांना कधीही दाखवत नाही.",
  "aiaic.share.why.switched_off": "AIAIC च्या टीमने खरेदीदारांसाठी शेतकऱ्यांची नावे बंद केली आहेत.",
  "aiaic.share.why.not_open_yet":
    "शेतकऱ्याचे नाव खरेदीदारांना दाखवणे अजून सुरू झालेले नाही: वकील आणि मराठी व हिंदीचे मूळ वाचक यांनी हे शब्द वाचल्यावर AIAIC ते सुरू करते.",
  "aiaic.share.why.grievance_contact_not_set":
    "या निवडीबद्दल तुम्ही कोणाला विचारू शकता हे AIAIC ने अजून सांगितलेले नाही: ते सांगितल्यावर हे सुरू होते.",
  "aiaic.share.why.no_notice":
    "या निवडीसाठी वाचायचे शब्द AIAIC ने पाठवले नाहीत, म्हणून ती आता देता येत नाही.",
  "aiaic.share.why.other": "AIAIC आता ही निवड देत नाही.",
  "aiaic.share.reading": "खरेदीदारांना काय दिसते ते वाचत आहे...",
  "aiaic.share.sign_in":
    "खरेदीदारांना तुमच्याबद्दल काय दिसते ते पाहण्यासाठी आणि निवडण्यासाठी साइन इन करा.",
  "aiaic.notice.buyer_paid":
    "खरेदीदाराने पूर्ण पैसे भरले. AIAIC कडे तुमच्यासाठी {rs} आले आहेत. ते अजून तुमच्या खात्यात नाहीत.",
  "aiaic.notice.buyer_paid_no_rs":
    "खरेदीदाराने पूर्ण पैसे भरले. AIAIC कडे तुमचे पैसे आले आहेत. ते अजून तुमच्या खात्यात नाहीत.",
  "aiaic.notice.buyer_said_arrived": "खरेदीदाराने माल पोहोचल्याचे सांगितले.",
  "aiaic.journey.buyer_said_arrived": "खरेदीदाराने माल पोहोचल्याचे सांगितले",
  "aiaic.money.step.holds": "तुमचे पैसे AIAIC कडे आहेत",
  "aiaic.money.holds.line":
    "खरेदीदाराने पैसे भरले. AIAIC कडे तुमच्यासाठी {rs} आले आहेत आणि ते AIAIC कडेच आहेत. ते अजून तुमच्या खात्यात नाहीत.",
  "aiaic.money.smaller_send":
    "AIAIC च्या टीमने तुम्हाला {rs} पाठवल्याची नोंद केली आहे, जे पेमेंट कंपनीच्या डॅशबोर्डमधून {day} रोजी पाठवले. ही टीमची नोंद आहे: तुमच्या बँकेचा संदेश तपासा.",
  "aiaic.money.smaller_send_ref": "त्याचा संदर्भ, तुमच्या बँकेला सांगण्यासाठी:",
  "aiaic.money.utr": "बँक संदर्भ",
  "aiaic.money.holds.line_no_rs":
    "खरेदीदाराने पैसे भरले. AIAIC कडे तुमचे पैसे आले आहेत आणि ते AIAIC कडेच आहेत. ते अजून तुमच्या खात्यात नाहीत.",
  "aiaic.money.holds.since": "{day} पासून AIAIC कडे.",
  "aiaic.money.holds.waits_for.pickup": "माल उचलल्याची नोंद झाल्यावर AIAIC ची टीम ते पाठवते.",
  "aiaic.money.holds.waits_for.your_details":
    "खाली तुमचा UPI आयडी किंवा बँक खाते द्या; मग AIAIC ची टीम ते पाठवते.",
  "aiaic.money.holds.waits_for.aiaic_team": "AIAIC ची टीम ते तुम्हाला पाठवेल.",
  "aiaic.money.holds.waits_for.problem":
    "माल पोहोचवण्याबद्दल अडचण कळवली गेली आहे. AIAIC ची टीम पाहत आहे; ती सुटेपर्यंत तुमचे पैसे AIAIC कडेच राहतात.",
  "aiaic.money.holds.waits_for.aiaic_team_again":
    "मागील वेळी पाठवलेले पैसे तुमच्यापर्यंत पोहोचले नाहीत. AIAIC ची टीम ते पुन्हा पाठवेल.",
  "aiaic.money.holds.waits_for.provider": "AIAIC चा पेमेंट पुरवठादार ते पाठवण्याची तयारी करत आहे.",
  "aiaic.money.holds.waits_for.not_known":
    "AIAIC ची टीम तपासत आहे; तोपर्यंत तुमचे पैसे AIAIC कडेच राहतात.",
  // 29 Nov 2026, lane A2b: her trip (item 1) and the UTR refusal (item 4); the mr and hi lines are drafts
  "aiaic.trip.title": "या विक्रीसाठी वाहतूक",
  "aiaic.trip.stage.requested": "तुम्ही AIAIC कडे मागितले",
  "aiaic.trip.stage.confirmed": "किंमत निश्चित",
  "aiaic.trip.stage.assigned": "वाहतूकदाराचा होकार",
  "aiaic.trip.stage.picked_up": "माल उचलला",
  "aiaic.trip.stage.in_transit": "वाटेत",
  "aiaic.trip.stage.delivered": "पोहोचले",
  "aiaic.trip.stage.problem": "अडचण कळवली आहे",
  "aiaic.trip.stage.called_off": "रद्द",
  "aiaic.trip.stage.other": "AIAIC ने हा प्रवास बदलला",
  "aiaic.trip.do.team_price": "AIAIC ची टीम पुढे किंमत निश्चित करते; त्यानंतरच तुम्ही पैसे भरता.",
  "aiaic.trip.do.team_transporter": "AIAIC ची टीम पुढे एका वाहतूकदाराला विचारते.",
  "aiaic.trip.do.transporter_yes": "वाहतूकदार पुढे होय किंवा नाही सांगतो.",
  "aiaic.trip.do.pay": "आता प्रवासाचे पैसे भरा.",
  "aiaic.trip.do.hand_over": "पैसे भरले. ठरलेल्या दिवशी तुमचा माल वाहतूकदाराकडे द्या.",
  "aiaic.trip.do.team_after_yes": "वाहतूकदाराने होकार दिला; बाकीची व्यवस्था AIAIC ची टीम करते.",
  "aiaic.trip.do.paid_next": "पैसे भरले. माल उचलण्याचा दिवस आणि ठिकाण AIAIC ची टीम पुढे ठरवते.",
  "aiaic.trip.do.part_paid": "काही पैसे भरले: या प्रवासाचे पैसे AIAIC ची टीम तुमच्यासोबत पाहते.",
  "aiaic.trip.do.stopped":
    "वाहतूकदाराने होकार दिला, पण या प्रवासाचे पैसे आता भरता येत नाहीत, म्हणून प्रवास इथेच थांबतो.",
  "aiaic.trip.do.on_the_way": "तुमचा माल वाटेत आहे.",
  "aiaic.trip.do.delivered": "तुमचा माल खरेदीदारापर्यंत पोहोचला.",
  "aiaic.trip.do.problem": "AIAIC ची टीम तुमच्यासोबत अडचण पाहते.",
  "aiaic.trip.do.called_off": "हा प्रवास रद्द झाला.",
  "aiaic.trip.do.called_off_paid":
    "तुम्ही पैसे भरल्यानंतर हा प्रवास रद्द झाला: तुम्ही भरलेली रक्कम AIAIC ने तुम्हाला परत द्यायची आहे, आणि त्याची टीम Cashfree च्या डॅशबोर्डमध्ये परतावा करते.",
  "aiaic.trip.do.other": "AIAIC ने हा प्रवास बदलला: पुढे काय ते त्याची टीम सांगते.",
  "aiaic.trip.route": "{from} ते {to}, {day} साठी",
  "aiaic.trip.price": "AIAIC ची निश्चित किंमत: {price}",
  "aiaic.trip.estimate": "AIAIC चा अंदाज: {low} ते {high}. ही ठरलेली किंमत नाही.",
  "aiaic.trip.no_estimate.not_placed":
    "प्रवासाचे एक टोक कुठे आहे याची नोंद AIAIC कडे नाही: अंदाज दिलेला नाही.",
  "aiaic.trip.no_estimate.same_place": "प्रवासाची दोन्ही टोके एकच ठिकाण आहेत: अंदाज नाही.",
  "aiaic.trip.no_estimate.other": "या प्रवासाचा अंदाज AIAIC देत नाही.",
  "aiaic.trip.covers.loading.in": "चढवणे समाविष्ट",
  "aiaic.trip.covers.loading.out": "चढवणे समाविष्ट नाही",
  "aiaic.trip.covers.tolls.in": "टोल समाविष्ट",
  "aiaic.trip.covers.tolls.out": "टोल समाविष्ट नाही",
  "aiaic.trip.covers.other": "यात किती समाविष्ट आहे: AIAIC च्या टीमला विचारा",
  "aiaic.trip.covers.from": "{point} येथून",
  "aiaic.trip.point.her_farm": "तुमचे शेत",
  "aiaic.trip.point.her_village": "तुमचे गाव",
  "aiaic.trip.point.collection_point": "संकलन केंद्र",
  "aiaic.trip.point.mandi": "मंडी",
  "aiaic.trip.point.other": "ठरलेले दुसरे ठिकाण",
  "aiaic.trip.transporter": "वाहतूकदार:",
  "aiaic.trip.arranged": "ठरले: {day}, {point} येथे",
  "aiaic.trip.arranged_practice": "कागदावर ठरले (सराव): {day}, {point} येथे",
  "aiaic.trip.money.holds": "या विक्रीवर AIAIC तुमच्यासाठी {rs} ठेवते.",
  "aiaic.trip.money.left": "या प्रवासाच्या किमतीनंतर {rs} उरतील.",
  "aiaic.trip.note.trip_price_confirmed_before_pay":
    "तुम्ही पैसे भरण्यापूर्वी AIAIC किंमत निश्चित करते.",
  "aiaic.trip.note.trip_is_a_vehicle_of_its_own":
    "ही किंमत तुमच्या स्वतःच्या वाहनाची आहे: AIAIC ठरवत असलेला प्रत्येक प्रवास म्हणजे एक वाहन.",
  "aiaic.trip.note.aiaic_does_not_insure_produce":
    "AIAIC मालाचा विमा उतरवत नाही; वाटेत काही बिघडले तर AIAIC ची टीम तुमच्यासोबत ते पाहते.",
  "aiaic.trip.note.transporter_takes_no_money_from_you":
    "वाहतूकदाराने तुमच्याकडे पैसे मागू नयेत. मागितले तर AIAIC ला सांगा.",
  "aiaic.trip.note.trip_price_above_share_of_sale":
    "या प्रवासाची किंमत या विक्रीतून तुम्हाला मिळणाऱ्या रकमेच्या {pct}% पेक्षा जास्त आहे.",
  "aiaic.trip.note.other": "AIAIC ने या प्रवासाला एक टीप जोडली आहे जिच्यासाठी या ॲपकडे शब्द नाहीत.",
  "aiaic.trip.payment.no_link": "या प्रवासासाठी काहीही भरलेले नाही.",
  "aiaic.trip.payment.link_being_made": "तुमची लिंक बनत आहे.",
  "aiaic.trip.payment.link_created": "तुमची लिंक बनली: पैसे भरलेले नाहीत.",
  "aiaic.trip.payment.partially_paid": "अंशतः भरले.",
  "aiaic.trip.payment.paid": "भरले.",
  "aiaic.trip.payment.link_expired": "तुमच्या लिंकची मुदत संपली.",
  "aiaic.trip.payment.link_cancelled": "तुमची लिंक रद्द झाली.",
  "aiaic.trip.payment.link_refused": "Cashfree ने तुमची लिंक बनवली नाही.",
  "aiaic.trip.payment.link_not_known": "तुमची लिंक बनली की नाही हे AIAIC ची टीम तपासते.",
  "aiaic.trip.payment.other": "या प्रवासाचे पेमेंट AIAIC ची टीम पाहते.",
  "aiaic.trip.why_not.price_not_confirmed": "तुम्ही पैसे भरण्यापूर्वी AIAIC किंमत निश्चित करते.",
  "aiaic.trip.why_not.trip_not_assigned": "वाहतूकदाराने होकार दिल्यावर तुम्ही पैसे भरता.",
  "aiaic.trip.why_not.transport_real_not_approved":
    "खरे प्रवास मालकाच्या मंजुरीची वाट पाहतात; सरावाचे प्रवास आता चालतात.",
  "aiaic.trip.why_not.live_keys_no_rehearsal": "या सर्व्हरवर सरावाच्या प्रवासांना पेमेंट नाही.",
  "aiaic.trip.why_not.fee_rule_not_set":
    "या सर्व्हरवर पेमेंट शुल्काचा नियम नाही: AIAIC ची टीम तो ठरवते.",
  "aiaic.trip.why_not.payment_not_configured":
    "हा सर्व्हर पेमेंट घेत नाही: AIAIC ची टीम Cashfree जोडते.",
  "aiaic.trip.why_not.live_payments_not_approved":
    "या सर्व्हरवरील खरी पेमेंट मालकाच्या मंजुरीची वाट पाहतात.",
  "aiaic.trip.why_not.test_keys_rehearsal_orders_only":
    "हा सर्व्हर फक्त सरावाच्या प्रवासांसाठी चाचणी पेमेंट घेतो.",
  "aiaic.trip.why_not.trip_link_being_made": "तुमची लिंक बनत आहे: एका मिनिटाने पुन्हा पाहा.",
  "aiaic.trip.why_not.other": "हा प्रवास आत्ता भरता येत नाही, असे AIAIC सांगते.",
  "aiaic.trip.pay.title": "प्रवासाचे पैसे भरा",
  "aiaic.trip.pay.press": "प्रवासासाठी {amount} भरा",
  "aiaic.trip.pay.link": "Cashfree वर {amount} भरा",
  "aiaic.trip.pay.until": "लिंक {day} पर्यंत उघडी आहे.",
  "aiaic.trip.pay.amount": "रक्कम",
  "aiaic.trip.pay.phone": "तुमचा 10 अंकी मोबाइल नंबर",
  "aiaic.trip.pay.phone_title": "तुमचा मोबाइल नंबर",
  "aiaic.trip.pay.phone_missing": "तुमचा 10 अंकी मोबाइल नंबर लिहा.",
  "aiaic.trip.pay.ended": "लिंक बनत असताना प्रवास संपला: भरायचे काही नाही.",
  "aiaic.trip.pay.refused_link":
    "Cashfree ने लिंक बनवली नाही: पुन्हा प्रयत्न करण्यासाठी हे पान पुन्हा उघडा.",
  "aiaic.trip.pay.no_answer":
    "Cashfree ने उत्तर दिले नाही: लिंक बनली की नाही हे AIAIC ची टीम तपासते.",
  "aiaic.trip.check_title": "तपासा, मग एकदाच दाबा",
  "aiaic.trip.handed.open": "मी माल दिला",
  "aiaic.trip.handed.ask": "या वाहतूकदाराने तुमचा माल घेतला का?",
  "aiaic.trip.handed.action": "होय, मी माल दिला",
  "aiaic.trip.handed.next": "AIAIC तुमचे म्हणणे नोंदवते: त्याने माल उचलल्याची खात्री होते.",
  "aiaic.trip.handed.again": "तुम्ही हे आधीच सांगितले आहे: AIAIC तुमचे पहिले म्हणणे ठेवते.",
  "aiaic.trip.off.open": "रद्द करा",
  "aiaic.trip.off.title": "हा प्रवास रद्द करा",
  "aiaic.trip.off.reason": "तुम्ही तो का रद्द करत आहात?",
  "aiaic.trip.off.r.not_needed_now": "आत्ता गरज नाही",
  "aiaic.trip.off.r.found_my_own": "मला माझी स्वतःची वाहतूक मिळाली",
  "aiaic.trip.off.r.price_too_high": "किंमत खूप जास्त आहे",
  "aiaic.trip.off.r.other": "दुसरे कारण",
  "aiaic.trip.off.keep": "प्रवास ठेवा",
  "aiaic.trip.off.action": "हा प्रवास रद्द करा",
  "aiaic.trip.off.after_yes":
    "वाहतूकदाराने होकार दिला आहे: रद्द करण्याचा निर्णय AIAIC ची टीम घेते आणि तुम्हाला सांगते.",
  "aiaic.trip.off.done": "प्रवास रद्द झाला.",
  "aiaic.trip.off.asked":
    "तुमची रद्द करण्याची विनंती AIAIC च्या टीमकडे आहे आणि ती निर्णय घेते; तुम्हाला कळवले जाते.",
  "aiaic.trip.ask.open": "AIAIC कडे वाहतूक मागा",
  "aiaic.trip.ask.title": "AIAIC कडे वाहतूक मागा",
  "aiaic.trip.ask.day": "तुम्हाला प्रवास कोणत्या दिवशी हवा?",
  "aiaic.trip.ask.day.tomorrow": "उद्या",
  "aiaic.trip.ask.day.in_three": "तीन दिवसांनी",
  "aiaic.trip.ask.day.in_a_week": "एका आठवड्याने",
  "aiaic.trip.ask.day.other": "दुसरा दिवस",
  "aiaic.trip.ask.day_list": "दिवस निवडा",
  "aiaic.trip.ask.day_range": "{from} ते {to} मधील एक दिवस निवडा.",
  "aiaic.trip.ask.close": "बंद करा",
  "aiaic.trip.ask.order": "तुमच्या विक्रीसाठी",
  "aiaic.trip.ask.said":
    "AIAIC चा अंदाज ठरलेली किंमत नाही: तुम्ही पैसे भरण्यापूर्वी AIAIC किंमत निश्चित करते.",
  "aiaic.trip.ask.own_vehicle":
    "AIAIC निश्चित करते ती किंमत तुमच्या स्वतःच्या वाहनाची आहे: AIAIC ठरवत असलेला प्रत्येक प्रवास म्हणजे एक वाहन.",
  "aiaic.trip.ask.action": "हा प्रवास AIAIC कडे मागा",
  "aiaic.trip.ask.next":
    "AIAIC ची टीम पुढे किंमत निश्चित करते; एखाद्या वाहतूकदाराने होकार दिल्यावर तुम्ही पैसे भरता.",
  "aiaic.trip.ask.already": "तुम्ही हा प्रवास AIAIC कडे आधीच मागितला आहे.",
  "aiaic.trip.ask.other_side":
    "खरेदीदाराने या ऑर्डरचा प्रवास AIAIC कडे मागितला आहे: {stage}, {day} साठी.",
  "aiaic.trip.refused.the_buyer_collects":
    "तुमच्या ऑर्डरनुसार खरेदीदार माल नेतो: वाहतुकीसाठी तुम्ही काहीही भरत नाही. खरेदीदार आला नाही तर AIAIC ला सांगा.",
  "aiaic.trip.refused.order_called_off": "ही विक्री रद्द झाली: तिला प्रवास नाही.",
  "aiaic.trip.refused.order_delivered": "ही विक्री पोहोचली आहे: तिला प्रवास नाही.",
  "aiaic.trip.refused.order_past_pickup":
    "या विक्रीवर तुमचा माल निघाला आहे: प्रवास माल उचलण्यापूर्वी मागतात.",
  "aiaic.trip.refused.collection_point_not_held":
    "या विक्रीत संकलन केंद्र आहे, पण त्याची जागा AIAIC कडे नाही: हस्तांतरणाची व्यवस्था AIAIC ची टीम करते.",
  "aiaic.trip.refused.order_has_a_transporter":
    "AIAIC च्या टीमने या विक्रीला आधीच वाहतूकदार दिला आहे: त्याच्या प्रवासाबद्दल AIAIC च्या टीमला विचारा.",
  "aiaic.trip.refused.transport_real_not_approved":
    "खरे प्रवास मालकाच्या मंजुरीची वाट पाहतात; सरावाचे प्रवास आता चालतात.",
  "aiaic.trip.refused.transport_paused":
    "AIAIC च्या टीमने इथे नवीन वाहतूक विनंत्या थांबवल्या आहेत: AIAIC च्या टीमला विचारा.",
  "aiaic.trip.refused.wanted_on_invalid":
    "आजपासून AIAIC परवानगी देते त्या दिवसांतील एक दिवस निवडा.",
  "aiaic.trip.refused.shown_in_required":
    "तुम्ही AIAIC चे वाक्य कोणत्या भाषेत वाचले ते AIAIC ला माहीत हवे: हे पान पुन्हा उघडा आणि तिथून पैसे भरा.",
  "aiaic.trip.lot.title": "या लॉटसाठी वाहन",
  "aiaic.trip.lot.ask_open": "हा लॉट बाजारात किंवा गोदामात नेण्यासाठी AIAIC कडे वाहन मागा",
  "aiaic.trip.lot.place": "माल कुठे जायचा?",
  "aiaic.trip.lot.place_reading": "AIAIC ची बाजारांची यादी वाचत आहे…",
  "aiaic.trip.lot.place_none": "या लॉटच्या जिल्ह्याजवळ AIAIC च्या यादीत कोणताही बाजार नाही.",
  "aiaic.trip.lot.place_again":
    "तुम्ही निवडलेली जागा आता AIAIC च्या यादीत नाही: माल कुठे जायचा ते पुन्हा निवडा.",
  "aiaic.trip.lot.place_mandis": "तुमच्या लॉटजवळचा बाजार",
  "aiaic.trip.lot.place_warehouses":
    "तुमच्या लॉटच्या जिल्ह्यातील नोंदणीकृत गोदाम (प्राधिकरणाची यादी; प्रत्येक नाव यादीत छापल्याप्रमाणे)",
  "aiaic.trip.lot.practice":
    "तुमचे खाते सरावाचे आहे: हा प्रवास सरावाचा आहे, कोणतेही वाहन येत नाही आणि पैसे हलत नाहीत.",
  "aiaic.trip.lot.real":
    "AIAIC खरा प्रवास फक्त त्याच्या मालकाने खरे प्रवास सुरू केले असतील तेव्हाच ठरवते: ते बंद असतील तर तुम्ही मागताच AIAIC तसे सांगते.",
  "aiaic.trip.lot.action": "हा प्रवास मागा",
  "aiaic.trip.lot.arrived.open": "माल पोहोचला",
  "aiaic.trip.lot.arrived.ask": "तुमचा लॉट जिथे जायचा होता तिथे पोहोचला",
  "aiaic.trip.lot.arrived.action": "हो, पोहोचला",
  "aiaic.trip.lot.arrived.done": "AIAIC ने तुमचा लॉट पोहोचला म्हणून नोंदवला.",
  "aiaic.trip.lot.arrived.word_only":
    "AIAIC तुमचा शब्द ठेवते. वाहतूकदाराने माल उचलल्याची नोंद झाली की पोहोचल्याची नोंद होते.",
  "aiaic.trip.lot.arrived.already_delivered":
    "AIAIC तुमचा शब्द ठेवते. तुमचा लॉट पोहोचला म्हणून आधीच नोंदवलेला आहे.",
  "aiaic.trip.lot.arrived.kept": "AIAIC तुमचा शब्द ठेवते.",
  "aiaic.trip.lot.arrived.again": "तुम्ही हे आधी सांगितले आहे: AIAIC ने तेव्हाच तुमचा शब्द ठेवला.",
  "aiaic.trip.lot.problem.open": "रस्त्यावर अडचण",
  "aiaic.trip.lot.problem.kind": "काय चुकले?",
  "aiaic.trip.lot.problem.action": "AIAIC च्या टीमला सांगा",
  "aiaic.trip.lot.problem.done": "तुमच्या लॉटच्या प्रवासातील अडचण AIAIC च्या टीमला कळवली आहे.",
  "aiaic.trip.refused.lot_trips_off": "AIAIC च्या टीमने इथे लॉटसाठीचे प्रवास बंद केले आहेत.",
  "aiaic.trip.refused.lot_not_open":
    "हा लॉट विक्रीसाठी खुला नाही, म्हणून त्यासाठी प्रवास मागता येत नाही.",
  "aiaic.trip.refused.place_not_held": "AIAIC कडे ते ठिकाण नाही: AIAIC च्या यादीतून बाजार निवडा.",
  "aiaic.trip.refused.mandi_not_held": "AIAIC च्या यादीत त्या नावाचा बाजार नाही: यादीतून एक निवडा.",
  "aiaic.trip.refused.mandi_ambiguous":
    "AIAIC च्या यादीत त्या नावाचे दोन बाजार आहेत: तुमच्या जिल्ह्यातील निवडा.",
  "aiaic.trip.refused.warehouse_not_held": "AIAIC च्या यादीत असे गोदाम नाही.",
  "aiaic.trip.refused.lot_not_found": "हा लॉट आता इथे नाही.",
  "aiaic.trip.refused.trip_not_accepted":
    "या प्रवासाला कोणत्याही वाहतूकदाराने होकार दिलेला नाही: एखाद्याने नेल्यानंतरच तुमचा लॉट पोहोचू शकतो.",
  "aiaic.trip.refused.lot_on_its_trip":
    "हा लॉट त्याच्या स्वतःच्या प्रवासावर आहे, म्हणून आता तो AIAIC मार्फत विकता येत नाही.",
  "aiaic.trip.refused.price_not_confirmed": "तुम्ही पैसे भरण्यापूर्वी AIAIC किंमत निश्चित करते.",
  "aiaic.trip.refused.trip_not_assigned": "वाहतूकदाराने होकार दिल्यावर तुम्ही पैसे भरता.",
  "aiaic.trip.refused.trip_called_off": "हा प्रवास रद्द झाला होता.",
  "aiaic.trip.refused.already_paid": "या प्रवासाचे पैसे आधीच भरले आहेत: दुसरी लिंक बनत नाही.",
  "aiaic.trip.refused.fee_rule_not_set":
    "या सर्व्हरवर पेमेंट शुल्काचा नियम नाही: AIAIC ची टीम तो ठरवते.",
  "aiaic.trip.refused.payment_not_configured":
    "हा सर्व्हर पेमेंट घेत नाही: AIAIC ची टीम Cashfree जोडते.",
  "aiaic.trip.refused.live_payments_not_approved":
    "या सर्व्हरवरील खरी पेमेंट मालकाच्या मंजुरीची वाट पाहतात.",
  "aiaic.trip.refused.test_keys_rehearsal_orders_only":
    "हा सर्व्हर फक्त सरावाच्या प्रवासांसाठी चाचणी पेमेंट घेतो.",
  "aiaic.trip.refused.live_keys_no_rehearsal": "या सर्व्हरवर सरावाच्या प्रवासांना पेमेंट नाही.",
  "aiaic.trip.refused.unknown_notice_version":
    "तुमच्या फोनबद्दलचे AIAIC चे वाक्य बदलले आहे: ते पुन्हा वाचा, मग पैसे भरण्याचे बटण दाबा.",
  "aiaic.trip.refused.payer_phone_invalid":
    "Cashfree च्या पानावर दिसणारा 10 अंकी मोबाइल नंबर लिहा.",
  "aiaic.trip.refused.phone_not_needed_for_practice": "सरावाच्या प्रवासाला फोन नंबर लागत नाही.",
  "aiaic.trip.refused.phone_notice_missing":
    "तुमच्या फोनबद्दलचे AIAIC चे वाक्य या पानावर आले नाही, म्हणून इथे पैसे भरता येत नाहीत. हे पान पुन्हा उघडा.",
  "aiaic.trip.refused.trip_link_being_made": "तुमची लिंक बनत आहे: एका मिनिटाने पुन्हा पाहा.",
  "aiaic.trip.refused.trip_not_found":
    "AIAIC ला इथे तुमचा प्रवास सापडत नाही: तुमची विक्री पुन्हा उघडा.",
  "aiaic.trip.refused.the_buyer_confirms":
    "तुमच्या विक्रीच्या प्रवासात माल पोहोचल्याचे खरेदीदार सांगतो: अडचण असल्यास AIAIC च्या टीमला सांगा.",
  "aiaic.trip.refused.trip_picked_up":
    "तुमचा माल उचलला गेला आहे: कोणतीही अडचण AIAIC च्या टीमला सांगा.",
  "aiaic.notice.trip.confirmed": "AIAIC ने तुमच्या प्रवासाची किंमत निश्चित केली.",
  "aiaic.notice.trip.assigned": "वाहतूकदाराने तुमच्या प्रवासाला होकार दिला.",
  "aiaic.notice.trip.called_off": "तुमचा प्रवास रद्द झाला.",
  "aiaic.notice.trip.why.requester_called_off": "तुमच्या सांगण्यावरून तो रद्द केला.",
  "aiaic.notice.trip.why.no_transporter": "तो नेण्यासाठी कोणताही वाहतूकदार मिळाला नाही.",
  "aiaic.notice.trip.why.order_called_off": "त्याची विक्री रद्द झाली.",
  "aiaic.notice.trip.why.consent_withdrawn": "तुम्ही AIAIC मार्फत विक्रीची संमती मागे घेतली.",
  "aiaic.notice.trip.why.transporter_declined": "वाहतूकदाराने नकार दिला.",
  "aiaic.notice.trip.why.listing_withdrawn": "त्याचा लॉट विक्रीतून काढला गेला.",
  "aiaic.notice.trip.refund_owed":
    "तुम्ही त्यासाठी भरलेली रक्कम तुम्हाला परत द्यायची आहे: AIAIC ची टीम Cashfree च्या डॅशबोर्डमध्ये परतावा करते.",
  "aiaic.notice.trip.picked_up": "तुमचा माल उचलला गेला.",
  "aiaic.notice.trip.in_transit": "तुमचा माल वाटेत आहे.",
  "aiaic.notice.trip.delivered": "तुमचा प्रवास पोहोचला.",
  "aiaic.notice.trip.problem": "तुमच्या प्रवासात अडचण कळवली आहे.",
  "aiaic.notice.trip.paid": "तुमच्या प्रवासाचे पैसे भरले.",
  "aiaic.notice.trip.other": "तुमचा प्रवास बदलला: पाहण्यासाठी तुमची विक्री उघडा.",
  "aiaic.notice.contact.farmer_reached": "AIAIC च्या टीमने या विक्रीबद्दल तुमच्याशी बोलणे केले.",
  "aiaic.notice.contact.farmer_no_answer":
    "AIAIC च्या टीमने या विक्रीबद्दल तुम्हाला फोन करण्याचा प्रयत्न केला, पण तुमच्याशी संपर्क झाला नाही.",
  "aiaic.notice.contact.farmer_wrong_number":
    "AIAIC ची टीम या विक्रीबद्दल तुम्हाला फोन करू शकली नाही: दिलेला नंबर तुमच्यापर्यंत पोहोचला नाही.",
  "aiaic.notice.contact.buyer_reached": "AIAIC च्या टीमने या विक्रीबद्दल खरेदीदाराशी बोलणे केले.",
  "aiaic.notice.contact.buyer_no_answer":
    "AIAIC च्या टीमने या विक्रीबद्दल खरेदीदाराला फोन केला; कोणी उत्तर दिले नाही.",
  "aiaic.notice.contact.arranged": "AIAIC च्या टीमने खरेदीदारासोबत माल उचलण्याची व्यवस्था केली.",
  "aiaic.notice.contact.arranged_day":
    "AIAIC च्या टीमने खरेदीदारासोबत {day} साठी माल उचलण्याची व्यवस्था केली.",
  "aiaic.notice.contact.could_not_reach":
    "AIAIC ची टीम या विक्रीबद्दल तुमच्याशी संपर्क करू शकली नाही. या विक्रीसाठी दिलेला तुमचा नंबर तपासा.",
  "aiaic.notice.contact.report_looked_into":
    "AIAIC च्या टीमने खरेदीदाराबद्दलची तुमची तक्रार तपासली.",
  "aiaic.notice.contact.outcome.buyer_spoken_to": "AIAIC च्या टीमने खरेदीदाराशी बोलणे केले.",
  "aiaic.notice.contact.outcome.buyer_number_removed": "खरेदीदाराचा नंबर या विक्रीवरून काढला गेला.",
  "aiaic.notice.contact.outcome.kept_only": "तुमची तक्रार ठेवली आहे.",
  "aiaic.notice.contact.outcome.nothing_found": "काहीही आढळले नाही.",
  "aiaic.notice.contact.other":
    "AIAIC च्या टीमने या विक्रीच्या फोनबद्दल काही केले: पाहण्यासाठी तुमची विक्री उघडा.",
  "aiaic.listen.play": "ऐका",
  "aiaic.listen.stop": "थांबवा",
  "aiaic.listen.no_voice": "हे मोठ्याने वाचून दाखवण्यासाठी या फोनमध्ये मराठी आवाज नाही.",
  "aiaic.refused.utr_already_recorded":
    "हा बँक संदर्भ क्रमांक दुसऱ्या हस्तांतरणासाठी आधीच नोंदवला आहे: AIAIC ची टीम तो तपासते.",
  // HER CONTACT CHOICE AFTER A SALE (lane A4, 3 Dec 2026; AIAIC's contract 17e): her card's words (DRAFTS for the native reader)
  "aiaic.contact.title": "या विक्रीबद्दल तुमच्याशी संपर्क कसा होतो",
  "aiaic.contact.ask": "माल उचलणे आणि पैसे देणे कसे ठरवायचे? एक निवडा.",
  "aiaic.contact.open": "संपर्क कसा व्हावा ते निवडा",
  "aiaic.contact.change": "संपर्काची पद्धत बदला",
  "aiaic.contact.not_now": "आत्ता नाही",
  "aiaic.contact.notice": "तुमच्या नंबरबद्दल AIAIC चे शब्द (आवृत्ती {version})",
  "aiaic.contact.no_notice":
    "या विक्रीसाठी AIAIC ने तुमच्या नंबरबद्दलचे शब्द पाठवले नाहीत, म्हणून इथे आत्ता काहीही निवडता येत नाही.",
  "aiaic.contact.opt.with_buyer": "खरेदीदाराला स्वतः फोन करा",
  "aiaic.contact.opt.with_buyer.what":
    "AIAIC या विक्रीवर तुम्हाला खरेदीदाराचा व्यवसायाचा फोन नंबर दाखवते, आणि तुमचा कोणताही नंबर ठेवत नाही. तुम्ही फोन केल्यावर खरेदीदाराला तुमचा नंबर दिसतो, आणि तो नंबर खरेदीदाराकडे राहू शकतो: AIAIC तो परत घेऊ शकत नाही, किंवा खरेदीदाराला पुन्हा कधीही तुम्हाला फोन करण्यापासून थांबवू शकत नाही.",
  "aiaic.contact.opt.with_buyer.go": "मला खरेदीदाराचा नंबर दाखवा",
  "aiaic.contact.opt.aiaic": "AIAIC ची व्यक्ती तुम्हाला फोन करून ठरवायला मदत करेल",
  "aiaic.contact.opt.aiaic.what":
    "या फोनसाठी नेमलेले AIAIC चे कर्मचारीच तुमचा नंबर पाहतात. ते तुम्हाला फोन करतात, खरेदीदाराला फोन करतात, आणि माल उचलणे व पैसे देणे ठरवायला मदत करतात. ते तुमचा नंबर खरेदीदाराला कधीही देत नाहीत: तुम्ही ठरवलेली जागा आणि दिवस एवढेच ते खरेदीदाराला सांगतात.",
  "aiaic.contact.opt.aiaic.start": "माझा मोबाईल नंबर लिहा",
  "aiaic.contact.opt.aiaic.practice":
    "ही सरावाची विक्री आहे: AIAIC तिच्यासाठी कोणताही नंबर ठेवत नाही, आणि कोणीही फोन करत नाही.",
  "aiaic.contact.opt.aiaic.go_practice": "AIAIC ची व्यक्ती निवडा (सराव: नंबर नाही)",
  "aiaic.contact.number": "तुमचा मोबाईल नंबर (10 अंकी)",
  "aiaic.contact.number_bad": "हा 10 अंकी मोबाईल नंबर दिसत नाही. तपासून पुन्हा लिहा.",
  "aiaic.contact.next": "पुढे",
  "aiaic.contact.read_back": "हा तुमचा नंबर आहे का?",
  "aiaic.contact.give": "हो, हा नंबर AIAIC ला द्या",
  "aiaic.contact.change_it": "नाही, बदला",
  "aiaic.contact.never_asked":
    "AIAIC कडून कोणीही तुम्हाला ओटीपी, पिन किंवा पासवर्ड मागणार नाही, फोनवर तुमच्या बँकेची किंवा यूपीआयची माहिती मागणार नाही, किंवा पैसे पाठवायला, किंवा तुमच्या यूपीआय अॅपमध्ये आलेली पैसे भरण्याची विनंती मंजूर करायला सांगणार नाही.",
  "aiaic.contact.saved": "तुमची निवड AIAIC कडे पोहोचली.",
  "aiaic.contact.line": "AIAIC चा नंबर: {line} ({days}, {hours}).",
  "aiaic.contact.help_line":
    "तुमचा नंबर देणे थांबवण्यासाठी किंवा खरेदीदाराची तक्रार करण्यासाठी तुम्ही {line} वरही फोन करू शकता ({days}, {hours}).",
  "aiaic.contact.why_not.path_off_here": "या विक्रीसाठी AIAIC हे देत नाही.",
  "aiaic.contact.why_not.buyer_is_a_person":
    "हा खरेदीदार स्वतःसाठी खरेदी करणारी व्यक्ती आहे: त्यांच्याशी संपर्काचा कोणताही मार्ग AIAIC ठेवत नाही, म्हणून AIAIC मार्फत तुमच्यासोबत माल उचलणे किंवा पैसे देणे कोणीही ठरवू शकत नाही.",
  "aiaic.contact.why_not.buyer_has_no_business_phone":
    "या खरेदीदाराचा, AIAIC ने तपासलेला आणि तुम्हाला दाखवता येईल असा व्यवसायाचा फोन नंबर नाही.",
  "aiaic.contact.why_not.buyer_shown_to_enough_farmers_today":
    "AIAIC एका खरेदीदाराचा नंबर दररोज फक्त काही शेतकऱ्यांना दाखवते, आणि आजची मर्यादा पूर्ण झाली आहे. AIAIC ची व्यक्ती निवडा, किंवा उद्या पुन्हा पाहा.",
  "aiaic.contact.why_not.other": "या विक्रीसाठी हे दिले जात नाही.",
  "aiaic.contact.why_not_choose.order_closed":
    "ही विक्री संपली आहे किंवा रद्द झाली आहे: तिच्यासाठी काहीही निवडायचे नाही.",
  "aiaic.contact.why_not_choose.contact_path_off":
    "या विक्रीसाठी AIAIC तुमच्याशी संपर्काचा मार्ग देत नाही.",
  "aiaic.contact.why_not_choose.contact_not_configured":
    "या विक्रीसाठी AIAIC तुमच्याशी संपर्काचा मार्ग देत नाही.",
  "aiaic.contact.why_not_choose.aiaic_not_offered": "या विक्रीसाठी कोणताही मार्ग दिला जात नाही.",
  "aiaic.contact.why_not_choose.other": "या विक्रीसाठी आत्ता काहीही निवडता येत नाही.",
  "aiaic.contact.state.off":
    "AIAIC मार्फत या विक्रीबद्दल तुमच्याशी कोणीही संपर्क करू शकत नाही: AIAIC तुमचा फोन नंबर किंवा पत्ता कोणालाही देत नाही.",
  "aiaic.contact.state.none":
    "माल उचलणे आणि पैसे देणे कसे ठरवायचे ते तुम्ही निवडलेले नाही. तुम्ही निवडेपर्यंत AIAIC मार्फत या विक्रीबद्दल तुमच्याशी कोणीही संपर्क करू शकत नाही.",
  "aiaic.contact.state.with_buyer":
    "तुम्ही खरेदीदाराला स्वतः फोन करायचे निवडले. खरेदीदाराचा व्यवसायाचा नंबर: {phone}. माल उचलणे आणि पैसे देणे ठरवण्यासाठी खरेदीदाराला फोन करा.",
  "aiaic.contact.state.with_buyer_practice":
    "तुम्ही खरेदीदाराला स्वतः फोन करायचे निवडले. ही सरावाची विक्री आहे: AIAIC तिच्यासाठी खरेदीदाराचा कोणताही नंबर दाखवत नाही.",
  "aiaic.contact.state.with_buyer_no_number":
    "तुम्ही खरेदीदाराला स्वतः फोन करायचे निवडले. AIAIC आत्ता या विक्रीसाठी खरेदीदाराचा कोणताही नंबर दाखवत नाही.",
  "aiaic.contact.buyer_keeps_it":
    "तुम्ही या खरेदीदाराला फोन केला असल्यास, तुमचा नंबर खरेदीदाराकडे आहे: AIAIC तो परत घेऊ शकत नाही. त्यांनी त्रास दिल्यास खाली तक्रार करा.",
  "aiaic.contact.state.aiaic_waiting":
    "AIAIC ची व्यक्ती तुम्हाला {hint} ने संपणाऱ्या तुमच्या नंबरवर फोन करेल.",
  "aiaic.contact.state.aiaic_tried":
    "AIAIC च्या व्यक्तीने {day} रोजी तुम्हाला फोन करण्याचा प्रयत्न केला, पण संपर्क झाला नाही. तुमचा नंबर {hint} ने संपतो: तो चुकीचा असल्यास बदला.",
  "aiaic.contact.state.aiaic_talking": "AIAIC ची व्यक्ती {day} रोजी तुमच्याशी बोलली.",
  "aiaic.contact.state.aiaic_arranged": "AIAIC च्या मदतीने ठरले: माल {day} रोजी उचलला जाईल.",
  "aiaic.contact.state.aiaic_arranged_no_day": "AIAIC च्या मदतीने ठरले.",
  "aiaic.contact.state.aiaic_gave_up":
    "AIAIC ला {hint} ने संपणाऱ्या तुमच्या नंबरवर संपर्क करता आला नाही. नंबर तपासा, किंवा पुन्हा निवडा.",
  "aiaic.contact.state.aiaic_practice":
    "तुम्ही AIAIC ची व्यक्ती निवडली. ही सरावाची विक्री आहे: AIAIC तिच्यासाठी कोणताही नंबर ठेवत नाही, आणि कोणीही फोन करत नाही.",
  "aiaic.contact.call_code":
    "AIAIC कडून खरा फोन करणारा आधी तुम्हाला हे चार अंक सांगतो: {code}. फोन करणाऱ्याने ते सांगितले नाहीत, तर तो AIAIC नाही: फोन ठेवा.",
  "aiaic.contact.seen.none": "AIAIC च्या कर्मचाऱ्यांनी तुमचा नंबर पाहिलेला नाही.",
  "aiaic.contact.seen.one": "AIAIC च्या कर्मचाऱ्यांनी तुमचा नंबर एकदा पाहिला, {day} रोजी.",
  "aiaic.contact.seen.many":
    "AIAIC च्या कर्मचाऱ्यांनी तुमचा नंबर {n} वेळा पाहिला, शेवटचा {day} रोजी.",
  "aiaic.contact.state.number_unreadable.aiaic_arranges":
    "या विक्रीसाठीचा तुमचा नंबर वाचता आला नाही. संपर्कासाठी तो पुन्हा लिहा.",
  "aiaic.contact.state.number_unreadable.with_buyer":
    "AIAIC आत्ता या खरेदीदाराचा नंबर दाखवू शकत नाही. माल उचलणे आणि पैसे देणे कसे ठरवायचे ते पुन्हा निवडा.",
  "aiaic.contact.state.other":
    "या विक्रीबद्दल तुमच्याशी संपर्क कसा होतो, हे AIAIC कडे अशा प्रकारे आहे ज्यासाठी या अॅपकडे शब्द नाहीत.",
  "aiaic.contact.ended.stopped":
    "तुम्ही {day} रोजी या विक्रीसाठी तुमचा नंबर देणे थांबवले. AIAIC तिच्यासाठी तुमचा कोणताही नंबर ठेवत नाही.",
  "aiaic.contact.ended.order_called_off":
    "ही विक्री रद्द झाली, म्हणून AIAIC तिच्यासाठी तुमचा कोणताही नंबर ठेवत नाही.",
  "aiaic.contact.ended.sale_over":
    "ही विक्री संपली: AIAIC आता तुमचा नंबर कोणालाही दाखवत नाही, आणि तो आपल्या नोंदींमधून काढून टाकते.",
  "aiaic.contact.ended.buyer_number_removed":
    "AIAIC ने या खरेदीदाराचा नंबर दाखवणे थांबवले. माल उचलणे आणि पैसे देणे कसे ठरवायचे ते पुन्हा निवडा.",
  "aiaic.contact.ended.number_unreadable":
    "या विक्रीसाठीचा तुमचा नंबर वाचता आला नाही, म्हणून हे संपले. संपर्कासाठी पुन्हा निवडा.",
  "aiaic.contact.ended.other": "या विक्रीबद्दल तुमच्याशी संपर्काची पद्धत संपली आहे.",
  "aiaic.contact.ended.practice":
    "या सरावाच्या विक्रीबद्दल तुमच्याशी संपर्काची पद्धत संपली आहे. AIAIC ने तिच्यासाठी कोणताही नंबर ठेवला नव्हता.",
  "aiaic.contact.stop": "माझा नंबर देणे थांबवा",
  "aiaic.contact.stopped":
    "तुम्ही तुमचा नंबर देणे थांबवले. AIAIC ने तो आपल्या नोंदींमधून काढून टाकला आहे.",
  "aiaic.contact.stopped_practice":
    "तुम्ही हे थांबवले. ही सरावाची विक्री आहे: AIAIC ने तिच्यासाठी कोणताही नंबर ठेवला नव्हता.",
  "aiaic.contact.not_sharing": "या विक्रीसाठी तुम्ही तुमचा नंबर देत नाही आहात.",
  "aiaic.contact.report": "खरेदीदाराची तक्रार करा",
  "aiaic.contact.report.title": "या खरेदीदाराबद्दल तक्रार करा",
  "aiaic.contact.report.why": "काय झाले?",
  "aiaic.contact.report.reason.calls_too_often": "खूप वेळा फोन करतात",
  "aiaic.contact.report.reason.calls_about_other_things":
    "या विक्रीशिवाय इतर गोष्टींसाठी फोन किंवा संदेश करतात",
  "aiaic.contact.report.reason.pressure_on_the_sale": "किंमत किंवा विक्री बदलण्यासाठी दबाव आणतात",
  "aiaic.contact.report.reason.abuse_or_threat": "वाईट बोलतात किंवा धमकी देतात",
  "aiaic.contact.report.reason.asked_for_otp_or_money": "ओटीपी, पिन किंवा पैसे मागितले",
  "aiaic.contact.report.reason.buyer_not_answering": "खरेदीदाराचा नंबर उत्तर देत नाही",
  "aiaic.contact.report.reason.other": "दुसरे काहीतरी",
  "aiaic.contact.report.speak_q": "तुमच्या तक्रारीबद्दल AIAIC या खरेदीदाराशी बोलू शकते का?",
  "aiaic.contact.report.keep_only": "नाही: फक्त माझी तक्रार नोंदवून ठेवा",
  "aiaic.contact.report.may_speak": "हो: AIAIC या खरेदीदाराशी बोलू शकते",
  "aiaic.contact.report.speak_note":
    "AIAIC खरेदीदाराशी बोलले, तर ही तक्रार तुमची आहे असा अंदाज खरेदीदार लावू शकतो. AIAIC तुमचे नाव, तुमचे गाव किंवा तुमचा नंबर खरेदीदाराला कधीही देत नाही.",
  "aiaic.contact.report.stop_too": "माझा नंबर देणेही थांबवा",
  "aiaic.contact.report.send": "तक्रार पाठवा",
  "aiaic.contact.report.close": "बंद करा",
  "aiaic.contact.report.danger": "तुम्हाला आत्ता धोका असल्यास, {emergency} वर फोन करा.",
  "aiaic.contact.report.done": "तुमची तक्रार AIAIC कडे पोहोचली. AIAIC ची व्यक्ती ती पाहील.",
  "aiaic.contact.report.done_keep_only": "AIAIC याबद्दल या खरेदीदाराशी बोलणार नाही.",
  "aiaic.contact.report.not_kept":
    "गेल्या एका दिवसातील या विक्रीबद्दलच्या तुमच्या तक्रारी AIAIC कडे आधीच आहेत, म्हणून ही ठेवली गेली नाही.",
  "aiaic.contact.report.stopped_too": "तुम्ही तुमचा नंबर देणे थांबवले.",
  "aiaic.contact.refused.contact_path_off":
    "या विक्रीसाठी संपर्काची तुमची निवड AIAIC घेत नाही. काहीही ठेवले नाही.",
  "aiaic.contact.refused.contact_not_configured":
    "या विक्रीसाठी संपर्काची तुमची निवड AIAIC घेत नाही. काहीही ठेवले नाही.",
  "aiaic.contact.refused.with_buyer_not_offered":
    "खरेदीदाराला स्वतः फोन करणे या विक्रीसाठी दिले जात नाही: {why}",
  "aiaic.contact.refused.aiaic_not_offered":
    "AIAIC च्या व्यक्तीने फोन करणे या विक्रीसाठी दिले जात नाही: {why}",
  "aiaic.contact.refused.order_closed":
    "ही विक्री संपली आहे किंवा रद्द झाली आहे: तिच्यासाठी काहीही निवडायचे नाही.",
  "aiaic.contact.refused.notice_changed":
    "तुमच्या नंबरबद्दलचे AIAIC चे शब्द बदलले आहेत: ते खाली पुन्हा वाचा, मग पुन्हा निवडा. काहीही ठेवले नाही.",
  "aiaic.contact.refused.phone_not_a_mobile_number":
    "हा 10 अंकी मोबाईल नंबर दिसत नाही. तपासून पुन्हा लिहा.",
  "aiaic.contact.refused.number_required":
    "AIAIC च्या व्यक्तीने तुम्हाला फोन करण्यासाठी 10 अंकी मोबाईल नंबर लागतो. तो पुन्हा लिहा.",
  "aiaic.contact.refused.read_back_required":
    'दाखवलेला नंबर तपासा, मग "हो, हा नंबर AIAIC ला द्या" दाबा.',
  "aiaic.contact.refused.no_number_for_this_choice":
    "या निवडीसाठी AIAIC तुमचा कोणताही नंबर घेत नाही.",
  "aiaic.contact.refused.number_on_a_rehearsal":
    "ही सरावाची विक्री आहे: AIAIC तिच्यासाठी कोणताही नंबर ठेवत नाही. काहीही ठेवले नाही.",
  "aiaic.contact.refused.too_many_changes":
    "गेल्या एका दिवसात हे खूप वेळा बदलले: एका दिवसाने पुन्हा प्रयत्न करा. तुमचा नंबर देणे तुम्ही कधीही थांबवू शकता.",
  "aiaic.contact.refused.reason_not_for_this_choice":
    "हे कारण तुम्ही खरेदीदाराला स्वतः फोन करायचे निवडले असेल तेव्हाच लागू होते.",
  "aiaic.contact.refused.order_not_found": "ही विक्री आता इथे नाही.",
  // push 3, lane LOC-ANN (14 Dec 2026): her location, the button, her searches
  "aiaic.location.button": "फोटो आणि माझ्या ठिकाणापासून सुरू करा",
  "aiaic.location.button_lead":
    "तुमच्या पिकाचा फोटो आणि तुमचा फोन आत्ता कुठे आहे, यावरून हा फॉर्म भरला जातो. तुम्ही प्रत्येक गोष्ट तपासता, आणि तपासल्याशिवाय काहीही वापरले जात नाही.",
  "aiaic.location.photo.title": "तुमच्या पिकाचा फोटो",
  "aiaic.location.photo.lead":
    "तुमच्या पिकाचा एक फोटो काढा किंवा निवडा. तो फक्त तुमचे पीक ओळखण्यासाठी तपासला जातो.",
  "aiaic.location.photo.skip": "फोटोशिवाय पुढे जा",
  "aiaic.location.photo.taken": "फोटो घेतला: तुमचे ठिकाण ठरल्यावर तो तपासला जाईल.",
  "aiaic.location.place.title": "तुमचे ठिकाण",
  "aiaic.location.place.reading": "तुमच्या ठिकाणाबद्दल AIAIC ची सूचना वाचत आहोत…",
  "aiaic.location.place.asking": "तुमचा फोन कुठे आहे ते विचारत आहोत…",
  "aiaic.location.place.finding": "तुमचा जिल्हा आणि तालुका शोधत आहोत…",
  "aiaic.location.confirm.title": "हे तुमचे ठिकाण आहे का?",
  "aiaic.location.confirm.district": "जिल्हा",
  "aiaic.location.confirm.taluka": "तालुका",
  "aiaic.location.confirm.pick_district": "तुमचा जिल्हा निवडा",
  "aiaic.location.confirm.pick_taluka": "तुमचा तालुका निवडा",
  "aiaic.location.confirm.yes": "हे ठिकाण वापरा",
  "aiaic.location.check.title": "फोटोवरून तुमचे पीक",
  "aiaic.location.result.title": "काय सापडले",
  "aiaic.location.result.crop": "पीक",
  "aiaic.location.result.place": "ठिकाण",
  "aiaic.location.result.found": "सापडले",
  "aiaic.location.result.failed": "सापडले नाही",
  "aiaic.location.result.skipped": "वगळले",
  "aiaic.location.crop.found": "पीक सापडले: {name}, तुम्ही खात्री केल्याप्रमाणे.",
  "aiaic.location.crop.off": "पीक सापडले नाही: फोटो तपासणी आत्ता उपलब्ध नाही.",
  "aiaic.location.crop.unreadable": "पीक सापडले नाही: फोटो वाचता आला नाही.",
  "aiaic.location.crop.not_sure": "पीक सापडले नाही: हे कोणते पीक आहे याची तपासणीला खात्री नव्हती.",
  "aiaic.location.crop.myself": "पीक वगळले: तुम्ही ते स्वतः निवडायचे ठरवले.",
  "aiaic.location.crop.no_photo": "पीक वगळले: तुम्ही फोटोशिवाय पुढे गेलात.",
  "aiaic.location.place.found": "ठिकाण सापडले: {place}, तुम्ही खात्री केल्याप्रमाणे.",
  "aiaic.location.place.not_shared": "ठिकाण सापडले नाही: तुमच्या फोनने त्याचे ठिकाण सांगितले नाही.",
  "aiaic.location.place.too_long":
    "ठिकाण सापडले नाही: तुमच्या फोनला ते कुठे आहे हे सांगायला खूप वेळ लागला.",
  "aiaic.location.place.could_not_tell":
    "ठिकाण सापडले नाही: तुमचा फोन ते कुठे आहे हे सांगू शकला नाही.",
  "aiaic.location.place.cannot_ask":
    "ठिकाण सापडले नाही: हे पान तुमच्या फोनला ते कुठे आहे हे विचारू शकत नाही.",
  "aiaic.location.place.nothing_near":
    "ठिकाण सापडले नाही: या बिंदूजवळ कोणताही जिल्हा किंवा तालुका सापडला नाही.",
  "aiaic.location.place.outside":
    "ठिकाण सापडले नाही: हा बिंदू महाराष्ट्र आणि मध्य प्रदेशाच्या बाहेर आहे.",
  "aiaic.location.place.unavailable": "ठिकाण सापडले नाही: ठिकाण शोधण्याची सेवा आत्ता उपलब्ध नाही.",
  "aiaic.location.place.not_sent":
    "ठिकाण सापडले नाही: तुमचे ठिकाण पाठवले गेले नाही, कारण हे ॲप AIAIC पर्यंत सुरक्षित नसलेल्या पत्त्यावरून पोहोचते.",
  "aiaic.location.place.myself": "ठिकाण वगळले: तुम्ही ते स्वतः निवडायचे ठरवले.",
  "aiaic.location.fill.crop": "यादीतून तुमचे पीक निवडा",
  "aiaic.location.fill.place": "तुमचा जिल्हा आणि तालुका निवडा",
  "aiaic.location.try_again": "पुन्हा प्रयत्न करा",
  "aiaic.location.fail.settings": "तुमच्या फोनला ठिकाण सांगू देण्याची पद्धत",
  "aiaic.location.fail.settings_text":
    "तुमच्या ब्राउझरच्या सेटिंग्जमध्ये साइट सेटिंग्ज, मग लोकेशन उघडा आणि या साइटला परवानगी द्या. मग बटण पुन्हा दाबा.",
  "aiaic.location.keep.continue": "पुढे जा",
  "aiaic.location.keep.saving": "तुमचे ठिकाण ठेवत आहोत…",
  "aiaic.location.keep.kept": "तुमचे ठिकाण पुढच्या वेळेसाठी ठेवले आहे.",
  "aiaic.location.keep.failed":
    "तुमचे ठिकाण ठेवता आले नाही, म्हणून काहीही ठेवले नाही. तुमचा सल्ला तोच आहे.",
  "aiaic.location.keep.again":
    "AIAIC ची सूचना बदलली आहे: ती पुन्हा वाचा, आणि तुमचे ठिकाण ठेवायचे असेल तर चौकटीत खूण करा.",
  "aiaic.location.notice.version": "सूचना {version}",
  "aiaic.location.notice.read_in_own": "मराठीत वाचा",
  "aiaic.location.notice.less": "कमी दाखवा",
  "aiaic.location.notice.failed":
    "तुमच्या ठिकाणाबद्दल AIAIC ची सूचना आत्ता वाचता आली नाही, म्हणून तुमचे ठिकाण विचारले जात नाही.",
  "aiaic.location.privacy": "या ॲपचे गोपनीयता पान",
  "aiaic.location.choose_myself": "मी स्वतः निवडेन",
  "aiaic.location.forget": "माझे ठिकाण विसरा",
  "aiaic.location.forgotten": "तुमचे ठिकाण विसरले आहे.",
  "aiaic.location.kept.title": "तुमचे ठेवलेले ठिकाण",
  "aiaic.location.kept.line": "{place}, {day} रोजी ठेवले",
  "aiaic.location.kept.phone_line": "{place}, फक्त या फोनवर ठेवले",
  "aiaic.location.consents.title": "तुमच्या ठिकाणाबद्दलच्या संमती",
  "aiaic.location.consent.line": "{purpose}: {day} रोजी संमती, सूचना {version}",
  "aiaic.location.consent.ended": "{day} रोजी संपली",
  "aiaic.location.purpose.keep_account": "माझ्या खात्यासोबत ठेवले",
  "aiaic.location.purpose.keep_phone": "या फोनवर ठेवले",
  "aiaic.location.purpose.use_once": "एकदा वापरले",
  "aiaic.location.trip.from.phone": "या फोनच्या ठिकाणापासून ({place})",
  "aiaic.location.trip.from.kept": "तुमच्या ठेवलेल्या ठिकाणापासून ({place})",
  "aiaic.location.trip.change": "बदला",
  "aiaic.location.trip.fell_back.phone":
    "या फोनचे ठिकाण या प्रवासासाठी वापरता आले नाही, म्हणून तो पूर्वीप्रमाणे तुमच्या जिल्ह्यापासून मोजला आहे.",
  "aiaic.location.trip.fell_back.kept":
    "तुमचे ठेवलेले ठिकाण या प्रवासासाठी वापरता आले नाही, म्हणून तो पूर्वीप्रमाणे तुमच्या जिल्ह्यापासून मोजला आहे.",
  "aiaic.location.your_location.phone": "या फोनचे ठिकाण",
  "aiaic.location.your_location.kept": "तुमचे ठेवलेले ठिकाण",
  "aiaic.location.trip.too_near.phone":
    "ही मंडी या फोनच्या ठिकाणीच आहे: एवढा लहान प्रवास AIAIC मोजू शकत नाही. यासाठी वाहतूकदाराला विचारा.",
  "aiaic.location.trip.too_near.kept":
    "ही मंडी तुमच्या ठेवलेल्या ठिकाणीच आहे: एवढा लहान प्रवास AIAIC मोजू शकत नाही. यासाठी वाहतूकदाराला विचारा.",
  "aiaic.transport.note.from_your_location":
    "तुमच्या ठिकाणापासून मोजले, ते ठिकाण सुमारे {rounded_m} मीटरपर्यंत कमी अचूक केलेले.",
  "aiaic.transport.note.from_your_location.phone":
    "या फोनच्या ठिकाणापासून मोजले, ते ठिकाण सुमारे {rounded_m} मीटरपर्यंत कमी अचूक केलेले.",
  "aiaic.transport.note.from_your_location.kept":
    "तुमच्या ठेवलेल्या ठिकाणापासून मोजले, ते ठिकाण सुमारे {rounded_m} मीटरपर्यंत कमी अचूक केलेले.",
  "aiaic.transport.note.near_your_location":
    "बाजार समिती तुमच्या ठिकाणाजवळ आहे: एवढ्या लहान प्रवासात तुमचे ठिकाण कमी अचूक केल्यामुळे अंतर बदलू शकते.",
  "aiaic.transport.note.near_your_location.phone":
    "बाजार समिती या फोनच्या ठिकाणाजवळ आहे: एवढ्या लहान प्रवासात ते ठिकाण कमी अचूक केल्यामुळे अंतर बदलू शकते.",
  "aiaic.transport.note.near_your_location.kept":
    "बाजार समिती तुमच्या ठेवलेल्या ठिकाणाजवळ आहे: एवढ्या लहान प्रवासात ते ठिकाण कमी अचूक केल्यामुळे अंतर बदलू शकते.",
  "aiaic.transport.note.near_your_location_warehouse":
    "गोदाम तुमच्या ठिकाणाजवळ आहे: एवढ्या लहान प्रवासात तुमचे ठिकाण कमी अचूक केल्यामुळे अंतर बदलू शकते.",
  "aiaic.transport.note.near_your_location_warehouse.phone":
    "गोदाम या फोनच्या ठिकाणाजवळ आहे: एवढ्या लहान प्रवासात ते ठिकाण कमी अचूक केल्यामुळे अंतर बदलू शकते.",
  "aiaic.transport.note.near_your_location_warehouse.kept":
    "गोदाम तुमच्या ठेवलेल्या ठिकाणाजवळ आहे: एवढ्या लहान प्रवासात ते ठिकाण कमी अचूक केल्यामुळे अंतर बदलू शकते.",
  "aiaic.refused.aiaic_location_needs_https":
    "तुमचे ठिकाण पाठवले गेले नाही: हे ॲप AIAIC पर्यंत सुरक्षित नसलेल्या पत्त्यावरून पोहोचते. यादीतून तुमचे ठिकाण निवडा.",
  "aiaic.refused.location_needs_sign_in": "तुमचे ठिकाण तुमच्या खात्यासोबत ठेवण्यासाठी साइन इन करा.",
  "aiaic.searches.sell_this": "हे पीक विका",
  "aiaic.searches.title": "तुमच्या शोधांमधून",
  "aiaic.searches.scratch": "सुरुवातीपासून सुरू करा",
  "aiaic.searches.note":
    "फक्त या फोनवर ठेवले: गेल्या 30 दिवसांतील तुमच्या शेवटच्या 10 उत्तरांचे पीक, जिल्हा, तालुका आणि राज्य, प्रत्येकाच्या दिवसासह (वेळ कधीच नाही, तुमचे ठिकाण कधीच नाही).",
  "aiaic.searches.forget": "माझे शोध विसरा",
  "aiaic.searches.forgotten": "तुमचे शोध विसरले आहेत.",
  "aiaic.location.cancel": "फॉर्मकडे परत जा",
  "aiaic.location.done.fill": "फॉर्ममध्ये भरा",
  "aiaic.location.done.to_form": "फॉर्मकडे पुढे जा",
  "aiaic.location.photo.checking_on": "फोटोवरून तपासणी चालू आहे का ते पाहत आहोत…",
  "aiaic.location.photo.off":
    "फोटोवरून तपासणी आत्ता उपलब्ध नाही, म्हणून फोटो मागितला जात नाही. पुढे तुमचे ठिकाण.",
  "aiaic.location.check.another": "यादीतील दुसरे पीक",
  "aiaic.location.check.use_another": "हे पीक वापरा",
  "aiaic.location.crop.not_on_list":
    "पीक सापडले नाही: तपासणीने सांगितलेले पीक तुमच्या जिल्ह्याच्या यादीत नाही.",
  "aiaic.location.crop.no_list":
    "पीक सापडले नाही: जिल्हा न सापडल्याने, तपासणीने सांगितलेले पीक कोणत्याही यादीशी जुळवता आले नाही.",
  "aiaic.location.crop.too_large": "पीक सापडले नाही: फोटो पाठवण्यासाठी खूप मोठा होता.",
  "aiaic.location.confirm.state": "राज्य: {state}",
  "aiaic.location.from.aiaic_places": "सर्वात जवळचे तालुका गाव, {km} किमी",
  "aiaic.location.from.aiaic_places_plain": "सर्वात जवळचे तालुका गाव",
  "aiaic.location.from.geoapify": "नकाशा सेवेचे ठिकाण",
  "aiaic.location.from.carved_district": "नवा जिल्हा",
  "aiaic.location.from.nearest_district_centre": "सर्वात जवळचे जिल्हा मुख्यालय",
  "aiaic.location.notice.changed":
    "तुमच्या ठिकाणाविषयीची सूचना बदलली आहे, म्हणून तुमचे ठिकाण वापरले गेले नाही. ती पुन्हा वाचा: तुम्ही तिला संमती देऊ शकता, किंवा तुमचा जिल्हा आणि तालुका स्वतः निवडू शकता.",
  "aiaic.location.keep_again.place":
    "तुम्ही या फोनवर ठेवलेले ठिकाण ({place}) फोनवरून काढले गेले. ते पुन्हा ठेवायचे असल्यास, खालील सूचना वाचा आणि बॉक्सवर खूण करा.",
  "aiaic.location.kept.loading": "तुमचे ठेवलेले ठिकाण वाचत आहोत…",
  "aiaic.location.kept.failed": "तुमचे ठेवलेले ठिकाण आत्ता वाचता आले नाही.",
  "aiaic.location.kept.account": "तुमच्या AIAIC खात्यासोबत ठेवलेले: {place}.",
  "aiaic.location.kept.phone":
    "फक्त या फोनवर ठेवलेले: {place}. हा फोन वापरणारे कोणीही ते पाहू शकतात.",
  "aiaic.location.kept.days": "ठेवले: {kept}; शेवटचा वापर: {used}.",
  "aiaic.location.kept.removed": "{days} दिवस न वापरल्यास काढले जाते.",
  "aiaic.location.kept.agree_again":
    'तुमच्या ठिकाणाविषयीची सूचना बदलली आहे, म्हणून तुम्ही पुन्हा संमती देईपर्यंत तुमचे ठेवलेले ठिकाण वापरले जात नाही: "फोटो आणि माझ्या ठिकाणापासून सुरू करा" दाबा आणि ठिकाण निश्चित केल्यावर ठेवण्याचा बॉक्स निवडा, किंवा ते इथे विसरा.',
  "aiaic.location.kept.none":
    'तुमच्यासाठी कोणतेही ठिकाण ठेवलेले नाही. ठेवायचे असल्यास, "फोटो आणि माझ्या ठिकाणापासून सुरू करा" दाबा आणि ठिकाण निश्चित केल्यावर ठेवण्याचा बॉक्स निवडा.',
  "aiaic.location.kept.none_no_button": "तुमच्यासाठी कोणतेही ठिकाण ठेवलेले नाही.",
  "aiaic.location.kept.agree_again_no_button":
    "तुमच्या ठिकाणाविषयीची सूचना बदलली आहे, म्हणून तुम्ही पुन्हा संमती देईपर्यंत तुमचे ठेवलेले ठिकाण वापरले जात नाही. तुम्ही ते इथे विसरू शकता.",
  "aiaic.location.forget_failed": "तुमचे ठिकाण आत्ता विसरता आले नाही. बटण पुन्हा दाबा.",
  "aiaic.location.consent.none": "तुमच्या ठिकाणाविषयी कोणतीही संमती नोंदलेली नाही.",
  "aiaic.location.consent.version": "सूचना {version}",
  "aiaic.location.consent.when": "{language} मध्ये दाखवली; संमती: {given}; शेवटचा वापर: {used}.",
  "aiaic.location.consent.standing": "ती चालू आहे.",
  "aiaic.location.consent.ended_on": "संपली: {day}: {why}.",
  "aiaic.location.consent.why.forgotten": "तुम्ही तुमचे ठिकाण विसरायचे ठरवले",
  "aiaic.location.consent.why.swept": "न वापरल्यामुळे ते काढले गेले",
  "aiaic.location.consent.why.account_erased": "खाते पुसले गेले",
  "aiaic.location.consent.why.device_forgotten": "हा फोन विसरला गेला",
  "aiaic.location.consent.why.superseded": "तुम्ही नव्या सूचनेला संमती दिली",
  // PUSH 6 (25 Dec 2026): machine drafts for a native reader (D10).
  "aiaic.start.change": "बदला",
  "aiaic.start.district.find": "तुमचा जिल्हा शोधा",
  "aiaic.start.crop.find": "तुमचे पीक शोधा",
  "aiaic.start.crop.line": "{mandis}, नवा भाव {day}",
  "aiaic.start.crop.more": "आणखी पिके ({n})",
  "aiaic.start.crop.unknown":
    "तुमच्या जिल्ह्यातील बाजार समित्या कोणत्या पिकांचे भाव देतात ते आत्ता वाचता आले नाही, म्हणून यादीतील प्रत्येक पीक इथे आहे.",
  "aiaic.sellwhere.averages.title": "सरासरीच्या शेजारी आजचा भाव",
  "aiaic.sellwhere.averages.none": "या उत्तरासोबत सरासरी दाखवता आली नाही.",
  "aiaic.sellwhere.averages.district": "तुमचा जिल्हा: {place}",
  "aiaic.sellwhere.averages.state": "तुमचे राज्य: {place}",
  "aiaic.sellwhere.averages.average": "सरासरी",
  "aiaic.sellwhere.averages.a_quintal": "प्रति क्विंटल",
  "aiaic.sellwhere.averages.high": "सर्वाधिक",
  "aiaic.sellwhere.averages.low": "सर्वात कमी",
  "aiaic.sellwhere.averages.where_when": "{mandi} येथे, {day} रोजी",
  "aiaic.sellwhere.averages.withheld": "दाखवले नाही: खूप कमी भाव नोंदवले गेले.",
  "aiaic.sellwhere.averages.source": "स्रोत: {source}",
  "aiaic.sellwhere.averages.no_history":
    "इथे दाखवण्यासाठी महिन्यांचे किंवा वर्षांचे भाव आमच्याकडे नाहीत.",
  "aiaic.sellwhere.averages.period": "{from} ते {to} पर्यंतचे भाव",
  "aiaic.store.start_month.title": "दुसऱ्या महिन्यात साठवण सुरू केली तर",
  "aiaic.store.start_month.lead":
    "साठवण कोणत्या महिन्यात सुरू कराल तो महिना निवडा: मागील वर्षांतील त्या महिन्याचा भाव, आणि तेव्हापासून ठेवल्यावर काय झाले.",
  "aiaic.store.start_month.reading": "तो महिना वाचत आहे…",
  "aiaic.store.start_month.source": "स्रोत: {source}",
  "aiaic.store.start_month.none": "पाहण्यासाठी महिना निवडा.",
  "aiaic.fact.careful": "सावध",
  "aiaic.fact.whose": "आकडा कोणाचा: {whose}",
  "aiaic.fact.source": "स्रोत: {source}",
  "aiaic.fact.date": "तारीख: {date}",
  "aiaic.brief.title": "एका नजरेत आजचा दिवस",
  "aiaic.brief.for": "{district} मधील {crop}",
  "aiaic.brief.purpose":
    "तुमच्या जिल्ह्यासाठी आणि पिकासाठी आमच्या उत्तरांमधून: तिथल्या बाजार समित्यांनी नोंदवलेला भाव, काय करावे आणि कशाची काळजी घ्यावी, प्रत्येकाची खात्री, स्रोत आणि दिवसासह.",
  "aiaic.brief.choose":
    "तुमचा जिल्हा आणि पीक निवडा, म्हणजे इथे एका नजरेत आजचा दिवस दिसेल: भाव, काय करावे आणि कशाची काळजी घ्यावी.",
  "aiaic.brief.choose.go": "जिल्हा आणि पीक निवडा",
  "aiaic.brief.do_title": "उत्तरांमधून: काय करावे आणि काय टाळावे",
  "aiaic.brief.do": "करा",
  "aiaic.brief.careful": "सावध",
  "aiaic.brief.no_lines":
    "आज पुढे ठेवण्याइतके खात्रीचे उत्तर इथे नाही; प्रत्येक उत्तर खाली, त्याच्या खात्रीसह आहे.",
  "aiaic.brief.must_read": "कृती करण्यापूर्वी वाचा: {n} ओळी",
  "aiaic.brief.must_read.one": "कृती करण्यापूर्वी वाचा: {n} ओळ",
  "aiaic.brief.must_read.hide": "या ओळी लपवा",
  "aiaic.brief.tiles_title": "इथे तुमच्या पिकासाठी प्रत्येक उत्तर",
  "aiaic.brief.price": "{district} च्या बाजार समित्यांमध्ये {crop}",
  "aiaic.brief.price_none": "या जिल्ह्यासाठी या पिकाचा भाव आमच्याकडे नाही.",
  "aiaic.brief.a_quintal": "प्रति क्विंटल",
  "aiaic.brief.indications": "इथे {crop} बद्दल आमच्याकडे काय आहे",
  "aiaic.brief.not_answered": "इथे तुमच्या पिकासाठी उत्तर नाही",
  "aiaic.brief.risks_link": "{crop} पासून तुमच्या उत्पन्नाचे धोके",
  "aiaic.brief.failed": "एका नजरेत आजचा दिवस आत्ता वाचता आला नाही.",
  "aiaic.brief.not_offered":
    "तुमच्या जिल्ह्याच्या यादीत हे पीक नाही, म्हणून त्याचा एका नजरेतील दिवस नाही. दुसरे पीक निवडा.",
  "aiaic.risks.title": "तुमच्या उत्पन्नाचे धोके",
  "aiaic.risks.purpose":
    "या पिकातून तुमची कमाई कमी करू शकणारे भाव, हवामान, पाणी आणि साठवणीतील नुकसान, प्रत्येकाचा स्रोत आणि तारखेसह, आणि जे माहीत नाही ते.",
  "aiaic.risks.choose":
    "आधी तुमचा जिल्हा आणि पीक निवडा: मग हे पान तिथे त्या पिकापासून तुमच्या उत्पन्नाचे धोके दाखवेल.",
  "aiaic.risks.uncalibrated":
    "कृषी शास्त्रज्ञांनी हे तपासलेले नाही: नोंदी जे दाखवतात ते म्हणून वाचा, वचन म्हणून नाही.",
  "aiaic.risks.held": "इथे शोधलेल्या {of} गोष्टींपैकी {held} आमच्याकडे आहेत.",
  "aiaic.risks.not_held": "आमच्याकडे काय नाही",
  "aiaic.risks.not_offered":
    "तुमच्या जिल्ह्याच्या यादीत हे पीक नाही, म्हणून इथे त्याचे धोके दाखवले नाहीत. यादीतील पीक निवडा.",
  "aiaic.risks.link": "या पिकापासून तुमच्या उत्पन्नाचे धोके",
  "aiaic.wxstrip.title": "तुमचे पीक आणि हवामान",
  "aiaic.wxstrip.lead":
    "आधी तुमच्या पिकाचा स्वतःचा पेरणीचा काळ आणि पाण्याची गरज; त्याखाली तुमच्या जिल्ह्याचे हवामान, तिथल्या प्रत्येक पिकासाठी तेच.",
  // PUSH 10 (28 Dec 2026): paying a warehouse through AIAIC. Machine drafts for a native reader (D10).
  "aiaic.wpay.title": "AIAIC मार्फत गोदामाला पैसे द्या",
  "aiaic.wpay.intro":
    "तुम्ही यापैकी एखाद्या गोदामात तुमचे पीक साठवत असाल, तर त्याचे स्वतःचे साठवणूक शुल्क इथे भरू शकता. AIAIC त्यात काहीही जोडत नाही.",
  "aiaic.wpay.practice_said": "सराव: पैसे हलत नाहीत.",
  "aiaic.wpay.practice_line":
    "हे सरावाचे खाते आहे: इथे तुम्ही काहीही दाबले तरी पैसे घेतले किंवा पाठवले जात नाहीत. आजवर करता तसे गोदामाला पैसे स्वतः द्या.",
  "aiaic.wpay.not_open":
    "AIAIC अजून गोदामाचे पैसे घेत नाही किंवा पाठवत नाही: फक्त सराव चालतो. आजवर करता तसे गोदामाला पैसे स्वतः द्या.",
  "aiaic.wpay.not_open_list": "प्रत्येक गोदामाचे स्वतःचे शुल्क, त्याने AIAIC ला सांगितले तसे:",
  "aiaic.wpay.not_on_server":
    "AIAIC अजून इथे गोदामाचे पैसे घेत नाही. आजवर करता तसे गोदामाला पैसे स्वतः द्या.",
  "aiaic.wpay.none":
    "इथे अजून कोणतेही गोदाम AIAIC मार्फत पैसे घेत नाही. आजवर करता तसे गोदामाला पैसे स्वतः द्या.",
  "aiaic.wpay.reading": "पैसे देता येतील ती गोदामे वाचत आहे…",
  "aiaic.wpay.flow": "गोदामाला पैसे देणे, एकेक टप्पा",
  "aiaic.wpay.step.warehouse": "कोणते गोदाम",
  "aiaic.wpay.step.quantity": "तिथे किती साठवता",
  "aiaic.wpay.step.months": "किती महिन्यांसाठी",
  "aiaic.wpay.step.notice": "वाचा आणि मान्य करा",
  "aiaic.wpay.step.check": "तपासा आणि भरा",
  "aiaic.wpay.choose": "तुम्ही पीक जिथे साठवता ते गोदाम निवडा.",
  "aiaic.wpay.choice": "{name}, {district}: {fee}",
  "aiaic.wpay.choice_plain": "{name}: {fee}",
  "aiaic.wpay.fee.quintal": "दर क्विंटलला दरमहा {rate}",
  "aiaic.wpay.fee.bag": "दर पोत्याला ({kg} किलो) दरमहा {rate}",
  "aiaic.wpay.fee.bag_plain": "दर पोत्याला दरमहा {rate}",
  "aiaic.wpay.per.quintal": "दर क्विंटलला {rate}",
  "aiaic.wpay.per.bag": "दर पोत्याला {rate}",
  "aiaic.wpay.handling.once": "हाताळणी: {rate}, एकदाच",
  "aiaic.wpay.handling.none": "हाताळणी: गोदाम काहीही घेत नाही",
  "aiaic.wpay.handling.not_stated": "हाताळणी: गोदामाने सांगितलेले नाही. गोदामाला विचारा.",
  "aiaic.wpay.charged.at_deposit": "माल ठेवताना ते शुल्क घेते.",
  "aiaic.wpay.charged.monthly": "ते दर महिन्याला शुल्क घेते.",
  "aiaic.wpay.charged.at_withdrawal": "माल काढताना ते शुल्क घेते.",
  "aiaic.wpay.stated.tariff_card": "त्याच्या दरपत्रकावर सांगितले ({day})",
  "aiaic.wpay.stated.written_word": "लेखी सांगितले ({day})",
  "aiaic.wpay.stated.receipt": "त्याच्या पावतीवर सांगितले ({day})",
  "aiaic.wpay.stated.other": "AIAIC ला सांगितले ({day})",
  "aiaic.wpay.wdra.found":
    "डब्ल्यूडीआरएच्या यादीत ही नोंदणी या नावाने आहे: {name}, {until} पर्यंत वैध (वखार विकास व नियामक प्राधिकरणाच्या {list} च्या यादीची AIAIC कडील प्रत)",
  "aiaic.wpay.wdra.found_lapsed":
    "डब्ल्यूडीआरएच्या यादीत ही नोंदणी या नावाने आहे: {name}, {until} पर्यंत वैध, म्हणून आज वैध नाही (वखार विकास व नियामक प्राधिकरणाच्या {list} च्या यादीची AIAIC कडील प्रत)",
  "aiaic.wpay.wdra.found_plain":
    "डब्ल्यूडीआरएच्या यादीत ही नोंदणी या नावाने आहे: {name} (वखार विकास व नियामक प्राधिकरणाच्या {list} च्या यादीची AIAIC कडील प्रत)",
  "aiaic.wpay.wdra.not_in_copy":
    "डब्ल्यूडीआरए क्रमांक {wh_id}: वखार विकास व नियामक प्राधिकरणाच्या {list} च्या यादीच्या AIAIC कडील प्रतीत नाही. त्या प्रतीत फक्त संस्थांची गोदामे आहेत.",
  "aiaic.wpay.wdra.not_in_copy_plain":
    "डब्ल्यूडीआरए क्रमांक {wh_id}: वखार विकास व नियामक प्राधिकरणाच्या यादीच्या AIAIC कडील प्रतीत नाही. त्या प्रतीत फक्त संस्थांची गोदामे आहेत.",
  "aiaic.wpay.wdra.none": "या गोदामाचा डब्ल्यूडीआरए क्रमांक दिलेला नाही.",
  "aiaic.wpay.wdra.same_operator": "ही नोंदणी याच गोदामाची आहे, हे AIAIC च्या टीमने तपासले.",
  "aiaic.wpay.qty.quintal": "तिथे किती क्विंटल साठवता?",
  "aiaic.wpay.qty.bag": "तिथे {kg} किलोची किती पोती साठवता?",
  "aiaic.wpay.qty.bag_plain": "तिथे किती पोती साठवता?",
  "aiaic.wpay.qty.hint_quintal": "वरील टप्प्यांतील तुमचे प्रमाण; वेगळे प्रमाण साठवत असाल तर बदला.",
  "aiaic.wpay.qty.hint_bag": "हे गोदाम पोत्यानुसार शुल्क घेते: पोत्यांची संख्या द्या.",
  "aiaic.wpay.qty.error_number": "आकडा द्या, उदाहरणार्थ 12.5.",
  "aiaic.wpay.qty.error_whole": "पोत्यांची पूर्ण संख्या द्या, उदाहरणार्थ 20.",
  "aiaic.wpay.qty.error_range": "0.01 ते 1,00,000 मधील आकडा द्या.",
  "aiaic.wpay.bags": "{n} पोती ({kg} किलोची)",
  "aiaic.wpay.bags.one": "1 पोते ({kg} किलोचे)",
  "aiaic.wpay.bags_plain": "{n} पोती",
  "aiaic.wpay.bags_plain.one": "1 पोते",
  "aiaic.wpay.months.ask": "आता किती महिन्यांचे पैसे भरता?",
  "aiaic.wpay.months.hint": "कमी महिने म्हणजे कमी रक्कम. तुम्हाला परवडेल तेवढेच भरा.",
  "aiaic.wpay.months.best":
    "वरच्या उत्तरानुसार साठवणुकीसाठी {months} सर्वोत्तम: तुमच्यासाठी निवडले आहे. हवे तर बदला.",
  "aiaic.wpay.fee_above":
    "या गोदामाचा दर, क्विंटलला महिन्याला {its}, वरचे उत्तर ज्या क्विंटलला महिन्याला {answer} दराने काढले त्यापेक्षा जास्त आहे: इथे साठवल्यास उत्तरात सांगितल्यापेक्षा कमी फायदा होऊ शकतो.",
  "aiaic.wpay.months.one": "1 महिना",
  "aiaic.wpay.months.n": "{n} महिने",
  "aiaic.wpay.agree": "मी हे वाचले आणि मला मान्य आहे.",
  "aiaic.wpay.agree_first": "आधी मान्य असल्याची खूण करा.",
  "aiaic.wpay.agreed": "तुम्ही सूचना मान्य केली",
  "aiaic.wpay.no_notice":
    "AIAIC ची सूचना आली नाही, म्हणून आता काहीही भरता येत नाही. नंतर पुन्हा प्रयत्न करा.",
  "aiaic.wpay.part.warehouse": "गोदाम",
  "aiaic.wpay.part.quantity": "प्रमाण",
  "aiaic.wpay.part.months": "महिने",
  "aiaic.wpay.part.notice": "तुमची संमती",
  "aiaic.wpay.part.amount": "भरायचे",
  "aiaic.wpay.sum.storage": "साठवणूक: {amount} ({fee} × {quantity} × {months})",
  "aiaic.wpay.sum.handling": "हाताळणी: {amount} ({rate} × {quantity}, एकदाच)",
  "aiaic.wpay.sum.nothing_added": "AIAIC यात कोणतेही कमिशन किंवा कर जोडत नाही.",
  "aiaic.wpay.check.months_paid_now":
    "तुम्ही निवडलेल्या सर्व महिन्यांचे पैसे बटण दाबताच एकदम दिले जातात. गोदामाला पैसे दिल्यानंतर न वापरलेल्या महिन्यांचे पैसे इथे परत मिळत नाहीत.",
  "aiaic.wpay.sum.reading": "AIAIC रक्कम काढत आहे…",
  "aiaic.wpay.sum_why.whole_bags_only":
    "हे गोदाम पोत्यानुसार शुल्क घेते: पोत्यांची पूर्ण संख्या द्या.",
  "aiaic.wpay.sum_why.other": "AIAIC ने यासाठी रक्कम दिली नाही: प्रमाण आणि महिने तपासा.",
  "aiaic.wpay.press.practice": "{amount} भरण्याचा सराव करा",
  "aiaic.wpay.press.real": "{amount} भरा",
  "aiaic.wpay.press.practice_plain": "भरण्याचा सराव करा",
  "aiaic.wpay.press.real_plain": "भरा",
  "aiaic.wpay.done.practice":
    "सराव: काहीही घेतले किंवा पाठवले गेले नाही. तुमची नोंद खाली आहे, आणि तुमच्या पेमेंट पानावरही.",
  "aiaic.wpay.done.real":
    "AIAIC तुमचे पैसे गोदामासाठी राखून ठेवते. तुमची नोंद खाली आहे, आणि तुमच्या पेमेंट पानावरही.",
  "aiaic.wpay.to_payments": "तुमचे पेमेंट पान उघडा",
  "aiaic.wpay.receipt.title": "तुमच्या पैशांची AIAIC कडील नोंद",
  "aiaic.wpay.receipt.ref": "{day} ची नोंद, AIAIC संदर्भ",
  "aiaic.wpay.receipt.what": "{crop} · {quantity} · {months}",
  "aiaic.wpay.receipt.not_theirs":
    "ही AIAIC ची नोंद आहे, गोदामाची पावती नाही: तुमच्या मालासाठी गोदामाची स्वतःची पावती जपून ठेवा.",
  "aiaic.wpay.receipt.practice_fallback":
    "हे पैसे देणे नाही: आजवर करता तसे गोदामाला पैसे स्वतः द्या.",
  "aiaic.wpay.line.paid_practice": "सरावाची नोंद झाली: {day}",
  "aiaic.wpay.line.paid": "तुम्ही AIAIC ला पैसे दिले: {day}",
  "aiaic.wpay.line.deposit_warehouse": "गोदामाने तुमचे {quantity} जमा झाल्याची नोंद केली: {day}",
  "aiaic.wpay.line.deposit_team": "AIAIC च्या टीमने तुमचे {quantity} जमा झाल्याची नोंद केली: {day}",
  "aiaic.wpay.line.deposit_waits": "गोदामात तुमचा माल जमा झाल्याची नोंद: अजून नाही.",
  "aiaic.wpay.line.word": "तुम्ही माल ठेवल्याचे सांगितले: {day}",
  "aiaic.wpay.line.word_before": "तुम्ही माल ठेवल्याचे सांगितले, गोदामाच्या नोंदीआधी: {day}",
  "aiaic.wpay.line.deposit_short":
    'गोदामाने नोंदवलेला माल: {quantity}, तुम्ही पैसे दिलेल्या प्रमाणापेक्षा ({paid}) कमी. हे बरोबर नसल्यास "अडचण आहे" दाबा.',
  "aiaic.wpay.line.confirm_waits":
    'अजून खात्री झालेली नाही: माल तिथे पोहोचला की "मी माल ठेवला" दाबा.',
  "aiaic.wpay.line.paid_out_practice": "गोदामाला पैसे दिल्याची नोंद (सराव: पैसे हलले नाहीत): {day}",
  "aiaic.wpay.line.paid_out": "गोदामाला पैसे दिले: {day}",
  "aiaic.wpay.line.paid_out_waits": "गोदामाला अजून पैसे दिलेले नाहीत.",
  "aiaic.wpay.line.cancelled": "तुम्ही हे रद्द केले: {day}. यासाठी गोदामाला काहीही दिले जात नाही.",
  "aiaic.wpay.problem.open":
    "तुम्ही अडचण सांगितली: {kind}. AIAIC च्या टीमने ती अजून सोडवलेली नाही.",
  "aiaic.wpay.problem.settled": "तुमची अडचण ({kind}) AIAIC च्या टीमने सोडवली: {day}",
  "aiaic.wpay.problem.kind.not_received": "गोदामाला माल मिळाला नाही",
  "aiaic.wpay.problem.kind.quantity_differs": "प्रमाण वेगळे आहे",
  "aiaic.wpay.problem.kind.fee_differs": "शुल्क वेगळे आहे",
  "aiaic.wpay.problem.kind.other": "दुसरे काही",
  "aiaic.wpay.word.deposited": "मी माल ठेवला",
  "aiaic.wpay.word.deposited_note":
    "माल गोदामात पोहोचल्यावरच दाबा: तुमच्या सांगण्यावर AIAIC ची टीम गोदामाला पैसे देऊ शकते.",
  "aiaic.wpay.word.deposited_ask": "तुमचा माल आता गोदामात आहे का?",
  "aiaic.wpay.word.deposited_yes": "होय, माल तिथे आहे",
  "aiaic.wpay.word.not_yet": "अजून नाही",
  "aiaic.wpay.word.problem": "अडचण आहे",
  "aiaic.wpay.word.problem_ask": "काय अडचण आहे?",
  "aiaic.wpay.word.problem_who":
    "तुम्ही इथे निवडलेले फक्त AIAIC ची टीम वाचते: तुम्ही काय सांगितले ते गोदामाला सांगितले जात नाही.",
  "aiaic.wpay.word.problem_paid":
    "गोदामाला आधीच पैसे दिले आहेत: तुम्ही सांगितलेले AIAIC ची टीम वाचते.",
  "aiaic.wpay.word.cancel": "हे पैसे देणे रद्द करा",
  "aiaic.wpay.word.cancel_ask": "हे पैसे देणे रद्द करायचे? यासाठी गोदामाला काहीही दिले जाणार नाही.",
  "aiaic.wpay.word.cancel_practice": "सराव: परत द्यायचे पैसे नाहीत.",
  "aiaic.wpay.word.cancel_real": "तुमचे पैसे तुम्हाला परत मिळतात.",
  "aiaic.wpay.word.cancel_yes": "होय, रद्द करा",
  "aiaic.wpay.word.keep": "ठेवा",
  "aiaic.wpay.word.said": "नोंदवले.",
  "aiaic.wpay.mine.title": "AIAIC मार्फत गोदामांचे पैसे",
  "aiaic.wpay.mine.title_practice": "गोदामांच्या सरावाच्या पैशांच्या नोंदी",
  "aiaic.wpay.mine.not_read": "गोदामांना दिलेल्या पैशांची माहिती आत्ता वाचता आली नाही.",
  "aiaic.wpay.refused.consent_required": "आधी मान्य असल्याची खूण करा. काहीही ठेवले गेले नाही.",
  "aiaic.wpay.refused.whole_bags_only":
    "हे गोदाम पोत्यानुसार शुल्क घेते: पोत्यांची पूर्ण संख्या द्या. काहीही ठेवले गेले नाही.",
  "aiaic.wpay.refused.amount_out_of_range":
    "ही रक्कम AIAIC एका वेळी घेते त्या मर्यादेबाहेर आहे (₹1 ते ₹10,00,000). काहीही ठेवले गेले नाही.",
  "aiaic.wpay.refused.warehouse_not_found":
    "हे गोदाम आता AIAIC मार्फत पैसे देण्यासाठी उपलब्ध नाही. काहीही ठेवले गेले नाही.",
  "aiaic.wpay.refused.warehouse_not_taking_payments":
    "हे गोदाम आता AIAIC मार्फत पैसे घेत नाही: आजवर करता तसे स्वतः पैसे द्या, किंवा दुसरे निवडा. काहीही ठेवले गेले नाही.",
  "aiaic.wpay.refused.practice_and_real_never_meet":
    "सरावाचे खाते फक्त सरावाच्या गोदामाला पैसे देते. काहीही ठेवले गेले नाही.",
  "aiaic.wpay.refused.warehouse_payments_off":
    "AIAIC अजून गोदामाचे पैसे घेत नाही किंवा पाठवत नाही: फक्त सराव चालतो. आजवर करता तसे गोदामाला पैसे स्वतः द्या. काहीही ठेवले गेले नाही.",
  "aiaic.wpay.refused.warehouse_payments_not_ready":
    "AIAIC अजून गोदामाचे पैसे घेत नाही किंवा पाठवत नाही: फक्त सराव चालतो. आजवर करता तसे गोदामाला पैसे स्वतः द्या. काहीही ठेवले गेले नाही.",
  "aiaic.wpay.refused.warehouse_fee_not_stated":
    "या गोदामाने सांगितलेले शुल्क AIAIC कडे नाही, म्हणून AIAIC मार्फत पैसे देता येत नाहीत. काहीही ठेवले गेले नाही.",
  "aiaic.wpay.refused.payment_already_held":
    "या गोदामासाठी तुमचे एक पैसे देणे आधीच राखून ठेवलेले आहे (खाली): पुन्हा भरण्याआधी ते रद्द करा, किंवा गोदामाला पैसे मिळेपर्यंत थांबा. काहीही ठेवले गेले नाही.",
  "aiaic.wpay.refused.payment_not_found": "हे पैसे देणे आता इथे नाही.",
  "aiaic.wpay.refused.payment_cancelled":
    "हे पैसे देणे रद्द झाले: यासाठी गोदामाला काहीही दिले जात नाही.",
  "aiaic.wpay.refused.already_said": "तुम्ही माल ठेवल्याचे आधीच सांगितले आहे.",
  "aiaic.wpay.refused.word_before_record":
    "तुम्ही आधीच सांगितले आहे. गोदामाने तुमच्या मालाची नोंद केल्यावर पुन्हा सांगा.",
  "aiaic.wpay.refused.already_paid_out": "या पैशांसाठी गोदामाला आधीच पैसे दिले आहेत.",
  "aiaic.wpay.refused.cannot_cancel_paid":
    "या पैशांसाठी गोदामाला आधीच पैसे दिले आहेत, म्हणून इथे रद्द करता येत नाही. मदत टॅबवर AIAIC च्या टीमला सांगा.",
  "aiaic.wpay.refused.problem_kind_required": "अडचण कोणती ते निवडा.",
  // PUSH 13 (1 Jan 2027): crop pictures and her own photo. Machine drafts for a native reader (D10); फोटो is a borrowed
  // word (D10_borrowed_words_D2.md: छायाचित्र the native choice).
  "aiaic.pic.sample": "नमुना चित्र",
  "aiaic.pic.sample_legend": "नमुना चित्र पीक कसे दिसते ते दाखवते; ते तुमचे स्वतःचे पीक नाही.",
  "aiaic.pic.yours": "तुमचा फोटो",
  "aiaic.pic.alt_yours": "या पिकाचा तुमचा फोटो",
  "aiaic.pic.none_held": "चित्र उपलब्ध नाही",
  "aiaic.pic.not_loaded": "चित्र दिसले नाही",
  "aiaic.pic.credits": "चित्रांचे श्रेय ({n})",
  "aiaic.pic.public_domain": "सार्वजनिक मालकीचे",
  "aiaic.pic.author_unnamed": "(चित्राच्या पानावर लेखकाचे नाव नाही)",
  "aiaic.pic.change.resized": "आकार लहान केला",
  "aiaic.pic.change.cropped": "4:3 मध्ये कापून आकार लहान केला",
  "aiaic.pic.add": "तुमचा फोटो जोडा",
  "aiaic.pic.add_lead":
    "हवे असल्यास: तुमच्या पिकाचा फोटो खरेदीदारांना पीक दाखवतो. फोटोशिवायही माल विक्रीसाठी ठेवता येतो.",
  "aiaic.pic.q": "हा फोटो तुमच्या मालासोबत दाखवायचा, म्हणजे खरेदीदारांना पीक दिसेल?",
  "aiaic.pic.yes": "हो, दाखवा",
  "aiaic.pic.not_now": "आत्ता नको",
  "aiaic.pic.what": "याचा अर्थ काय",
  "aiaic.pic.again":
    "तुम्ही होय म्हटल्यानंतर फोटोबद्दलचे AIAIC चे शब्द बदलले: ते वाचा आणि पुन्हा निवडा.",
  "aiaic.pic.not_now_done":
    "तुमच्या मालासोबत नमुना चित्र दिसेल. हा फोन 30 दिवस पुन्हा विचारणार नाही.",
  "aiaic.pic.will_show": "तुमचा फोटो तुमच्या मालासोबत दिसेल.",
  "aiaic.pic.dont_add": "हा फोटो जोडू नका",
  "aiaic.pic.dont_add_done": "हा फोटो तुमच्या मालासोबत जाणार नाही: खरेदीदारांना नमुना चित्र दिसेल.",
  "aiaic.pic.only_you": "हा फोटो फक्त तुम्हाला दिसतो: तो तुमच्या फोनवरच राहतो.",
  "aiaic.pic.sending": "तुमचा फोटो मालाला जोडत आहे...",
  "aiaic.pic.added": "तुमचा फोटो मालाला जोडला.",
  "aiaic.pic.failed":
    "तुमचा फोटो मालाला जोडला गेला नाही. तुमचा माल नमुना चित्रासह विक्रीसाठी ठेवला आहे.",
  "aiaic.pic.refused.photo_type_not_taken":
    "या प्रकारचा फोटो वापरता येत नाही: कॅमेरा बटणाने फोटो काढा.",
  "aiaic.pic.refused.photo_too_large":
    "हा फोटो खूप मोठा आहे (12 एमबीपेक्षा जास्त): कॅमेरा बटणाने नवा फोटो काढा.",
  "aiaic.pic.refused.photo_too_many_pixels":
    "हा फोटो खूप मोठा आहे (40 मेगापिक्सेलपेक्षा जास्त): कॅमेरा बटणाने नवा फोटो काढा.",
  "aiaic.pic.refused.photo_not_readable": "हा फोटो वाचता आला नाही: कॅमेरा बटणाने नवा फोटो काढा.",
  "aiaic.pic.refused.photo_too_small":
    "हा फोटो दाखवण्यासाठी खूप लहान आहे: कॅमेरा बटणाने नवा फोटो काढा.",
  "aiaic.pic.refused.photo_busy": "आत्ता खूप फोटो वाचले जात आहेत: एका मिनिटाने पुन्हा प्रयत्न करा.",
  "aiaic.pic.refused.photo_too_many":
    "तुम्ही थोड्या वेळात खूप फोटो पाठवले आहेत: काही मिनिटे थांबा, मग पुन्हा प्रयत्न करा.",
  "aiaic.pic.refused.photo_consent_needed":
    "फोटो दाखवण्यासाठी तुमचे होय आत्ता नोंदलेले नाही, म्हणून काहीही ठेवले नाही.",
  "aiaic.pic.line.shown_both":
    "खरेदीदारांना, आणि तुमच्या विक्रीवरील AIAIC च्या भागीदारांना, तुमचा फोटो दिसतो.",
  "aiaic.pic.line.shown_buyers": "खरेदीदारांना तुमचा फोटो दिसतो.",
  "aiaic.pic.line.shown_partners": "तुमच्या विक्रीवरील AIAIC च्या भागीदारांना तुमचा फोटो दिसतो.",
  "aiaic.pic.line.waiting": "खरेदीदारांना दिसण्याआधी तुमचा फोटो AIAIC च्या तपासणीची वाट पाहत आहे.",
  "aiaic.pic.line.team_only": "तुमचा फोटो आत्ता फक्त तुम्हाला आणि AIAIC च्या टीमला दिसतो.",
  "aiaic.pic.line.sample": "खरेदीदारांना पिकाचे नमुना चित्र दिसते.",
  "aiaic.pic.not_fit.shows_a_person":
    "AIAIC च्या टीमने तुमचा फोटो काढला: त्यात एखादी व्यक्ती दिसते असे वाटते. फक्त पिकाचा फोटो तुम्ही जोडू शकता.",
  "aiaic.pic.not_fit.house_or_number":
    "AIAIC च्या टीमने तुमचा फोटो काढला: त्यात घर किंवा वाहनाचा क्रमांक दिसतो असे वाटते. फक्त पिकाचा फोटो तुम्ही जोडू शकता.",
  "aiaic.pic.not_fit.another_crop":
    "AIAIC च्या टीमने तुमचा फोटो काढला: त्यात दुसरे पीक दिसते असे वाटते. या मालाच्या पिकाचा फोटो तुम्ही जोडू शकता.",
  "aiaic.pic.not_fit.not_clear":
    "AIAIC च्या टीमने तुमचा फोटो काढला: त्यात पीक स्पष्ट दिसत नाही. अधिक स्पष्ट फोटो तुम्ही जोडू शकता.",
  "aiaic.pic.add_another": "दुसरा फोटो जोडा",
  "aiaic.pic.remove": "हा फोटो काढा",
  "aiaic.pic.removed": "तुमचा फोटो या मालावरून काढला. आता खरेदीदारांना नमुना चित्र दिसते.",
  "aiaic.pic.stop": "माझे फोटो दाखवणे थांबवा",
  "aiaic.pic.stopped":
    "तुमचे फोटो आता दाखवले जात नाहीत, आणि AIAIC ते हटवते. आधी ज्या खरेदीदाराने एखादा पाहिला, त्याच्या तो लक्षात राहू शकतो.",
  "aiaic.pic.on_phone_only": "पीक तपासणीतील तुमचा फोटो, या विक्रीसाठी या फोनवर ठेवलेला.",
  "aiaic.share.photo.title": "तुमच्या मालासोबत तुमच्या पिकाचे फोटो",
  "aiaic.share.photo.on": "तुमच्या पिकाचे फोटो: मालासोबत दाखवले जातात",
  "aiaic.share.photo.off": "तुमच्या पिकाचे फोटो: दाखवले जात नाहीत",
  "aiaic.share.photo.how":
    "विक्रीच्या पानावर तुम्ही फोटो जोडता; तुमच्या होकाराने तो त्या मालासोबत दिसतो.",
  "aiaic.share.photo.q": "तुमच्या पिकाचे फोटो मालासोबत दाखवायचे?",
  "aiaic.share.photo.yes": "माझे फोटो माझ्या मालासोबत दाखवा",
  "aiaic.share.photo.done_on": "तुमचे फोटो आता तुमच्या मालासोबत दिसतात.",
  "aiaic.share.photo.on_held": "तुम्ही होय म्हटले, पण तुमचे फोटो आत्ता दाखवले जात नाहीत:",
  "aiaic.share.why.photo_switched_off":
    "AIAIC च्या टीमने खरेदीदार आणि भागीदारांसाठी शेतकऱ्यांचे फोटो बंद केले आहेत.",
  "aiaic.share.why.photo_not_open_yet":
    "शेतकऱ्याचे फोटो दाखवणे अजून सुरू झालेले नाही: वकील आणि मराठी व हिंदीचे मूळ वाचक यांनी हे शब्द वाचल्यावर AIAIC ते सुरू करते.",
};

export const AIAIC_HI: Dict = {
  "aiaic.kit.why": "क्यों?",
  "aiaic.face.sure": "कितना भरोसा: {band}",
  "aiaic.face.other_warnings": "कदम उठाने से पहले दूसरे उत्तरों की {n} चेतावनियाँ पढ़ें",
  "aiaic.face.other_warnings.one": "कदम उठाने से पहले दूसरे उत्तरों की {n} चेतावनी पढ़ें",
  // 28 Oct 2026: talukas, ways, the offer weighed, her money from AIAIC, her own sign-in to sell
  "aiaic.taluka.label": "आपका तालुका (दूरी के लिए)",
  "aiaic.taluka.whole_district": "पूरा ज़िला",
  "aiaic.taluka.help":
    "दूरी और ढुलाई आपके तालुका के मुख्य स्थान से नापी जाती है; सलाह आपके ज़िले की ही रहती है।",
  "aiaic.ways.title": "माल ले जाने के आपके तरीके",
  "aiaic.ways.cheapest": "सबसे सस्ता",
  "aiaic.ways.per_q": "प्रति क्विंटल {range}",
  "aiaic.ways.alone": "अकेले गाड़ी किराए पर",
  "aiaic.ways.alone_tip": "आपका माल उसमें {pct}% भरता है।",
  "aiaic.ways.shared": "गाड़ी साझा करें",
  "aiaic.ways.shared_tip":
    "दूसरे किसानों के माल से गाड़ी भरने पर वज़न के हिसाब से आपका हिस्सा: समूह बिक्री में जुड़ें या AIAIC से अपना माल दूसरों के साथ भेजने को कहें।",
  "aiaic.ways.when_half": "आधी भरी हो तो: {range}",
  "aiaic.ways.buyer_collects": "खरीदार माल उठाता है",
  "aiaic.ways.buyer_collects_tip":
    "खरीदार की गाड़ी आपके खेत या गाँव से माल ले जाती है: आपको ढुलाई का खर्च नहीं।",
  "aiaic.ways.aiaic": "AIAIC इंतज़ाम करता है (अनुरोध पर)",
  "aiaic.ways.aiaic_tip":
    "ऑर्डर के अनुसार माल आप पहुँचाते हैं तो अपनी बिक्री के पेज पर AIAIC से माँगें: AIAIC के साथ काम करने वाला ट्रांसपोर्टर, उस कीमत पर जो आपके भुगतान से पहले AIAIC पक्की करता है। साझा दर तभी लागू है जब दूसरा माल उसी दिन उसी रास्ते जाए।",
  "aiaic.ways.aiaic_tip_sale":
    "आपका अपना वाहन, AIAIC के साथ काम करने वाले ट्रांसपोर्टर के साथ, उस कीमत पर जो आपके भुगतान से पहले AIAIC पक्की करता है।",
  "aiaic.compare.button": "मंडी से तुलना करें",
  "aiaic.compare.hide": "तुलना छिपाएँ",
  "aiaic.compare.reading": "हिसाब लगा रहे हैं…",
  "aiaic.compare.verdict.offer_more":
    "आपकी यात्रा के बाद, पास की सबसे अच्छी मंडी से यह ऑफ़र आपको प्रति क्विंटल {low} – {high} ज़्यादा देता है।",
  "aiaic.compare.verdict.mandi_more":
    "आपकी यात्रा के बाद, पास की सबसे अच्छी मंडी इस ऑफ़र से प्रति क्विंटल {low} – {high} ज़्यादा देती है।",
  "aiaic.compare.verdict.about_the_same": "आपकी यात्रा के बाद, पास की सबसे अच्छी मंडी जितना ही।",
  "aiaic.compare.verdict.trip_not_measured":
    "इस ऑफ़र के लिए आपकी यात्रा नापी नहीं गई: यह ध्यान में रखकर तुलना करें।",
  "aiaic.compare.verdict.no_mandi_price":
    "पास की किसी मंडी ने हाल में इस फ़सल का भाव नहीं दिया: तुलना के लिए कुछ नहीं।",
  "aiaic.compare.verdict.prices_too_old":
    "पास की मंडियों के नए भाव {days} दिन पुराने हैं: तुलना के लिए बहुत पुराने। मंडी से मौजूदा भाव पूछें।",
  "aiaic.compare.offer": "यह ऑफ़र, आपके हाथ में",
  "aiaic.compare.mandi": "पास की सबसे अच्छी मंडी",
  "aiaic.compare.per_q": "प्रति क्विंटल, यात्रा के बाद",
  "aiaic.compare.modal": "मंडी भाव {rs} ({day})",
  "aiaic.compare.trip.buyer_collects": "खरीदार माल उठाता है: आपको यात्रा नहीं।",
  "aiaic.compare.trip.she_delivers": "आप पहुँचाते हैं: {km} किमी।",
  "aiaic.compare.trip.not_measured": "इस ऑफ़र के लिए आपकी यात्रा नापी नहीं गई।",
  "aiaic.compare.saved": "खरीदार के माल उठाने से आपकी {km} किमी यात्रा बचती है।",
  "aiaic.compare.saved_least": "खरीदार के माल उठाने से आपके खेत से यात्रा बचती है (नापी नहीं)।",
  "aiaic.compare.mandi_least":
    "वहाँ तक आपके खेत से सफ़र पता नहीं: केवल कम से कम सफ़र खर्च जोड़ा गया है।",
  "aiaic.compare.commission": "आपको देना AIAIC का कमीशन: प्रति क्विंटल {rs}",
  "aiaic.compare.commission_gst": "आपको देना AIAIC का कमीशन और उस पर जीएसटी: प्रति क्विंटल {rs}",
  "aiaic.compare.verdict.depends_on_sharing":
    "यह गाड़ी साझा करने पर निर्भर है: अकेले गाड़ी लेने और साझा करने के जवाब आपके माल के लिए अलग आते हैं। दोनों नीचे दिए हैं।",
  "aiaic.compare.alone.offer_more":
    "अकेले गाड़ी लेने पर: यह ऑफ़र आपको प्रति क्विंटल {low} – {high} ज़्यादा देता है।",
  "aiaic.compare.alone.mandi_more":
    "अकेले गाड़ी लेने पर: सबसे अच्छी मंडी आपको प्रति क्विंटल {low} – {high} ज़्यादा देती है।",
  "aiaic.compare.alone.about_the_same": "अकेले गाड़ी लेने पर: लगभग बराबर।",
  "aiaic.compare.shared.offer_more":
    "गाड़ी साझा करने पर: यह ऑफ़र आपको प्रति क्विंटल {low} – {high} ज़्यादा देता है।",
  "aiaic.compare.shared.mandi_more":
    "गाड़ी साझा करने पर: सबसे अच्छी मंडी आपको प्रति क्विंटल {low} – {high} ज़्यादा देती है।",
  "aiaic.compare.shared.about_the_same": "गाड़ी साझा करने पर: लगभग बराबर।",
  "aiaic.compare.assumes_alone": "यह मानकर निकाला कि आप अकेले गाड़ी लेते हैं।",
  "aiaic.compare.if_shared": "आपका माल दूसरों के साथ जाए तो: प्रति क्विंटल {v}",
  "aiaic.compare.trip.least_fare_only":
    "आपके खेत से सफ़र पता नहीं (शुरुआत और अंत एक ही जगह): केवल कम से कम सफ़र खर्च जोड़ा गया है।",
  "aiaic.compare.for_her.offer": "आपके {q} क्विंटल के लिए यह ऑफ़र आपको {v} ज़्यादा देता है।",
  "aiaic.compare.for_her.mandi":
    "आपके {q} क्विंटल के लिए सबसे अच्छी मंडी आपको {v} ज़्यादा देती है।",
  "aiaic.ways.aiaic_shared": "दूसरा माल उसी दिन उसी रास्ते जाए तो: {range}",
  "aiaic.compare.notes":
    "मंडी के खर्च और माल चढ़ाना नहीं जोड़ा गया; मंडी भाव उस दिन का दर्ज भाव है, वादा नहीं।",
  "aiaic.money.fixed": "खरीदार के लिंक भरने पर इस बिक्री के लिए तय।",
  "aiaic.money.now": "आज के AIAIC शुल्क के अनुसार; खरीदार का लिंक इसे तय करता है।",
  "aiaic.money.price": "आपकी तय कीमत",
  "aiaic.money.commission": "AIAIC का कमीशन ({pct}%)",
  "aiaic.money.gst": "कमीशन पर जीएसटी ({pct}%)",
  "aiaic.money.to_you": "आपको",
  "aiaic.money.step.buyer_paid": "खरीदार पैसे भरता है",
  "aiaic.money.step.sending": "AIAIC आपके पैसे भेजता है",
  "aiaic.money.step.reached": "वे आपके बैंक में पहुँचते हैं",
  "aiaic.money.status.requesting": "{rs} भेज रहे हैं…",
  "aiaic.money.status.queued":
    "AIAIC ने {rs} आपको भेजने के लिए कहा है: ये अभी आप तक नहीं पहुँचे हैं।",
  "aiaic.money.status.pending": "{rs} पुष्टि की प्रतीक्षा में है: ये अभी आप तक नहीं पहुँचे हैं।",
  "aiaic.money.status.processing": "{rs} आपकी ओर आ रहे हैं।",
  "aiaic.money.status.processed": "{rs} आपके बैंक में पहुँचे।",
  "aiaic.money.status.reversed":
    "{rs} AIAIC के पास वापस आ गए: ये आपके बैंक में नहीं हैं। यह AIAIC के लोगों की सूची में है।",
  "aiaic.money.status.failed": "{rs} भेजना नहीं हुआ। यह AIAIC के लोगों की सूची में है।",
  "aiaic.money.status.rejected": "{rs} भेजना नहीं हुआ। यह AIAIC के लोगों की सूची में है।",
  "aiaic.money.status.cancelled": "{rs} भेजना रोका गया।",
  "aiaic.money.status.no_answer": "{rs} भेजे गए या नहीं, AIAIC जाँच रहा है।",
  "aiaic.money.status.recorded": "AIAIC की टीम के अनुसार {rs} बैंक ट्रांसफ़र से भेजे गए।",
  "aiaic.money.status.other": "आपकी बिक्री के पैसे के बारे में नई जानकारी है: देखने के लिए खोलें।",
  "aiaic.dest.title": "AIAIC आपके पैसे कहाँ भेजे?",
  "aiaic.dest.kind.upi_id": "यूपीआई आईडी",
  "aiaic.dest.kind.bank_account": "बैंक खाता",
  "aiaic.dest.upi": "आपकी यूपीआई आईडी (जैसे नाम@बैंक)",
  "aiaic.dest.upi_one_lakh":
    "आपकी राशि ₹1,00,000 या ज़्यादा है: यूपीआई आईडी पर यह एक भुगतान में नहीं आ सकती। इसके बजाय बैंक खाता दें।",
  "aiaic.dest.name": "बैंक में दर्ज नाम",
  "aiaic.dest.name_rule": "केवल अंग्रेज़ी अक्षर (A-Z) और खाली जगह, जैसा आपकी पासबुक पर छपा है।",
  "aiaic.dest.account": "खाता संख्या",
  "aiaic.dest.ifsc": "आईएफ़एससी (11 अक्षर और अंक)",
  "aiaic.dest.agree": "ऊपर की सूचना मैंने पढ़ी और मुझे मंज़ूर है।",
  "aiaic.dest.save": "मेरे पैसे कहाँ जाएँ, सहेजें",
  "aiaic.dest.step.details": "आपकी यूपीआई आईडी या बैंक खाता",
  "aiaic.dest.step.notice": "AIAIC की सूचना",
  "aiaic.dest.step.check": "जाँचें, फिर सहेजें",
  "aiaic.dest.no_notice":
    "AIAIC की सूचना इस पेज पर नहीं आई, इसलिए यहाँ कुछ भी सहेजा नहीं जा सकता। यह पेज फिर से खोलें।",
  "aiaic.dest.change": "बदलें",
  "aiaic.dest.remove": "हटाएँ",
  "aiaic.dest.remove_ask":
    "अपनी UPI आईडी या बैंक खाता AIAIC और {provider} से हटाएँ? इसके बाद AIAIC वहाँ नया पैसा नहीं भेजता।",
  "aiaic.dest.remove_ask_any":
    "अपनी UPI आईडी या बैंक खाता AIAIC से हटाएँ? इसके बाद AIAIC वहाँ नया पैसा नहीं भेजता।",
  "aiaic.dest.remove_yes": "हाँ, हटाएँ",
  "aiaic.dest.keep": "रहने दें",
  "aiaic.dest.removed": "हटा दिया। {provider} ने इन्हें मिटा दिया।",
  "aiaic.dest.removed_any": "हटा दिया। भुगतान कंपनी ने इन्हें मिटा दिया।",
  "aiaic.dest.removed_pending":
    "यहाँ से हटा दिया। AIAIC का व्यक्ति {provider} से इन्हें मिटाने का काम पूरा करेगा।",
  "aiaic.dest.removed_pending_any":
    "यहाँ से हटा दिया। AIAIC का व्यक्ति भुगतान कंपनी से इन्हें हटाने का काम पूरा करेगा।",
  "aiaic.money.test": "सिर्फ़ जाँच: असली पैसा नहीं भेजा गया।",
  "aiaic.problem.sign_in_to_sell":
    "बेचने के लिए साइन इन करें: आपकी बिक्री और आपके पैसे आपके हैं, इसलिए बेचने के लिए अपना खाता चाहिए। साइन इन करने पर आपके ऑफ़र और बिक्री की खबरें (नया ऑफ़र, जवाब के लिए और समय, हर कदम) हर पन्ने के ऊपर दिखती हैं।",
  "aiaic.sign_in_to_sell.go": "साइन इन करें",
  "aiaic.refused.upi_id_not_valid": "यूपीआई आईडी नाम@बैंक जैसी होती है।",
  "aiaic.refused.account_name_not_valid": "बैंक में जैसा है वैसा नाम लिखें।",
  "aiaic.refused.account_name_letters_only":
    "नाम केवल अंग्रेज़ी अक्षरों और खाली जगह में लिखें, जैसा आपके बैंक खाते पर है।",
  "aiaic.refused.ifsc_not_valid": "आईएफ़एससी 11 अक्षर और अंकों का होता है।",
  "aiaic.refused.account_number_not_valid": "खाता संख्या जाँचें।",
  "aiaic.refused.destination_kind_not_valid": "यूपीआई आईडी या बैंक खाता चुनें।",
  "aiaic.refused.destination_exists": "आपका विवरण पहले से दिया है: बदलने के लिए 'बदलें' दबाएँ।",
  "aiaic.refused.test_keys_rehearsal_farmers_only":
    "यह प्रणाली परीक्षण मोड में है: यहाँ असली पेमेंट विवरण नहीं लिया जाता।",
  "aiaic.refused.live_keys_no_rehearsal":
    "यह अभ्यास खाता है: इसके लिए असली पेमेंट विवरण नहीं लिया जाता।",
  "aiaic.refused.cashfree_payouts_not_configured":
    "AIAIC अभी यहाँ पेमेंट विवरण नहीं ले सकता: संभव होने पर टीम आपसे पूछेगी।",
  "aiaic.refused.cashfree_live_not_approved":
    "AIAIC अभी यहाँ पेमेंट विवरण नहीं ले सकता: संभव होने पर टीम आपसे पूछेगी।",
  "aiaic.refused.cashfree_refused":
    "Cashfree ने यह विवरण स्वीकार नहीं किया: जाँचकर फिर कोशिश करें।",
  "aiaic.refused.cashfree_no_answer": "Cashfree ने जवाब नहीं दिया: थोड़ी देर बाद फिर कोशिश करें।",
  "aiaic.refused.cashfree_ip_not_allowlisted":
    "Cashfree ने अभी AIAIC का सर्वर स्वीकार नहीं किया (AIAIC की टीम को बदलनी एक सेटिंग): आपकी जानकारी नहीं ली गई। बाद में फिर कोशिश करें।",
  "aiaic.refused.cashfree_details_already_registered":
    "Cashfree के पास यह जानकारी AIAIC के किसी दूसरे रिकॉर्ड में पहले से है: कुछ नया नहीं बनाया गया। AIAIC के किसी व्यक्ति से इसकी जाँच करने को कहें।",
  "aiaic.refused.destination_being_made":
    "आपकी जानकारी अभी दी जा रही है: एक मिनट बाद फिर कोशिश करें।",
  "aiaic.refused.destination_ended_while_asked":
    "आपकी जानकारी दी जाते समय ही हटा दी गई: वह हटी ही रहेगी।",
  "aiaic.refused.no_destination": "आपकी कोई UPI आईडी या बैंक खाता रखा नहीं है।",
  "aiaic.refused.taluka_not_known": "सूची से अपना तालुका चुनें।",
  // a group sale and her sale's journey (AIAIC sections 25 and 27, 27 Oct 2026)
  "aiaic.refused.pool_full":
    "खरीदार को अब इस ऑफ़र से कम चाहिए: यह अब स्वीकार नहीं हो सकता। AIAIC की टीम आपसे कम मात्रा माँग सकती है।",
  "aiaic.refused.pool_closed": "समूह बिक्री बंद हो गई: यह ऑफ़र अब स्वीकार नहीं हो सकता।",
  "aiaic.refused.pool_filled":
    "दूसरे किसानों ने खरीदार की माँग पहले भर दी: यह ऑफ़र अब स्वीकार नहीं हो सकता।",
  "aiaic.refused.pool_resized": "समूह बिक्री ने आपसे दूसरी मात्रा माँगी: उसका नया ऑफ़र देखें।",
  "aiaic.group.chip": "समूह बिक्री",
  "aiaic.group.status.closed": "तय हुई",
  "aiaic.group.status.cancelled": "रद्द",
  "aiaic.group.title": "एक खरीदार को {crop} {qty} चाहिए, कई किसानों से मिलकर",
  "aiaic.group.joined": "अब तक जुड़ा: {farmers} किसानों से {joined} · अभी चाहिए: {left}",
  "aiaic.group.where": "उपज यहाँ सौंपनी है: {place}, {district}",
  "aiaic.group.when": "संग्रह का दिन: {day}",
  "aiaic.group.pay_not_said": "खरीदार ने नहीं बताया कि वह कितनी जल्दी भुगतान करेगा।",
  "aiaic.group.pay_same_day": "खरीदार कहता है कि वह उसी दिन भुगतान करता है।",
  "aiaic.group.pay_within": "खरीदार कहता है कि उपज पहुँचने के {days} दिनों में भुगतान करता है।",
  "aiaic.group.buyer_price": "खरीदार का दाम",
  "aiaic.group.yours": "आपका लॉट: {qty}, कुल {amount}",
  "aiaic.group.mandi_title": "आपके ज़िले का मंडी भाव",
  "aiaic.group.mandi_line": "{day} को {low} से {high} ({source})",
  "aiaic.group.mandi_none": "आपके ज़िले की किसी मंडी ने इस फ़सल का भाव हाल में नहीं बताया।",
  "aiaic.group.mandi_middle": "भाव बताने वाली {n} मंडियों का बीच का भाव",
  "aiaic.group.note":
    "अपने लॉट का फ़ैसला आपका: हाँ या ना कहें। जुड़ने पर यह आपकी अपनी बिक्री बनती है, भुगतान आपको ही मिलता है। संग्रह स्थल तक लॉट लाने का आपका खर्च खरीदार के दाम में नहीं है।",
  "aiaic.group.near_title": "आपके पास की समूह बिक्री",
  "aiaic.group.near_how":
    "जुड़ने के लिए उस फ़सल की अपनी उपज बिक्री के लिए दर्ज करें: फिर AIAIC की टीम आपके लॉट को न्योता दे सकती है, और आप उसके ऑफ़र को हाँ या ना कहते हैं।",
  "aiaic.group.near_line":
    "अभी चाहिए: {target} में से {left} · उपज यहाँ सौंपनी है: {place}, {district}",
  "aiaic.group.km": "लगभग {km} किमी दूर",
  "aiaic.group.near_list": "मेरा {crop} बिक्री के लिए दर्ज करें",
  "aiaic.journey.title": "आपकी बिक्री, कदम दर कदम",
  "aiaic.journey.agreed": "बिक्री तय हुई",
  "aiaic.journey.stage.aggregation": "संग्रह हुआ",
  "aiaic.journey.stage.quality_grading": "श्रेणी तय हुई",
  "aiaic.journey.stage.storage": "भंडारण हुआ",
  "aiaic.journey.stage.processing": "प्रसंस्करण हुआ",
  "aiaic.journey.stage.pickup": "उपज उठाई गई",
  "aiaic.journey.stage.in_transit": "रास्ते में",
  "aiaic.journey.stage.delivered": "पहुँच गई",
  "aiaic.journey.stage.delivery_exception": "पहुँचाने में समस्या",
  "aiaic.journey.stage.reconciliation": "मात्रा तय हुई",
  "aiaic.journey.status.pending": "इंतज़ार में",
  "aiaic.journey.status.failed": "नहीं हुआ",
  "aiaic.journey.status.corrected": "गलती से दर्ज: AIAIC की टीम ने सुधारा",
  "aiaic.journey.status.other": "AIAIC के दर्ज किए अनुसार",
  "aiaic.step.correction.wrong_order": "यह गलत बिक्री पर दर्ज हुआ",
  "aiaic.step.correction.did_not_happen": "यह हुआ नहीं था",
  "aiaic.step.correction.wrong_stage": "कोई और चरण दर्ज होना था",
  "aiaic.journey.practice": "अभ्यास",
  "aiaic.journey.none_yet": "बिक्री तय होने के बाद का कोई कदम अभी दर्ज नहीं है।",
  "aiaic.journey.f.collection_point": "{v} पर",
  "aiaic.journey.f.quantity_q": "{v}",
  "aiaic.journey.f.grade": "श्रेणी {v}",
  "aiaic.journey.f.weight_q": "तौल {v}",
  "aiaic.journey.f.rejected_q": "{v} नहीं लिया गया",
  "aiaic.journey.f.sampled": "नमूना जाँचा गया",
  "aiaic.journey.f.tested_on": "{v} को जाँचा गया",
  "aiaic.journey.f.tested_at_apmc": "{v} पर जाँचा गया",
  "aiaic.journey.f.facility": "{v} पर",
  "aiaic.journey.f.stored_from": "{v} से",
  "aiaic.journey.f.stored_to": "{v} तक",
  "aiaic.journey.f.process": "{v}",
  "aiaic.journey.f.input_q": "{v} अंदर गया",
  "aiaic.journey.f.output_q": "{v} बाहर आया",
  "aiaic.journey.f.expected_on": "{v} को अपेक्षित",
  "aiaic.journey.f.received_q": "{v} मिला",
  "aiaic.journey.f.delivered_q": "{v} पहुँचा",
  "aiaic.journey.f.accepted_q": "{v} स्वीकार",
  "aiaic.journey.f.loss": "प्रसंस्करण में {v} कमी ({pct}%)",
  "aiaic.journey.facility_kind.warehouse": "गोदाम",
  "aiaic.journey.facility_kind.cold_storage": "शीतगृह",
  "aiaic.journey.facility_kind.farm_store": "खेत का भंडार",
  "aiaic.journey.facility_kind.other": "दूसरा भंडार",
  "aiaic.journey.kind.delay": "देरी",
  "aiaic.journey.kind.damage": "नुकसान",
  "aiaic.journey.kind.shortage": "कमी",
  "aiaic.journey.kind.quality_rejection": "गुणवत्ता के कारण नामंज़ूर",
  "aiaic.journey.kind.dispute": "विवाद",
  "aiaic.journey.kind.other": "दूसरी समस्या",
  "aiaic.chip.practice": "अभ्यास",
  "aiaic.chip.test": "परीक्षण",
  "aiaic.chip.local": "नमूना भंडार",
  "aiaic.local.line": "यहाँ की बिक्री इस ऐप के अपने नमूना भंडार में रखी जाती है, AIAIC में नहीं।",
  "aiaic.practice.tip": "अभ्यास खाता: असली पैसा नहीं, असली उपज नहीं।",
  "aiaic.loading": "AIAIC से पढ़ रहे हैं…",
  "aiaic.retry": "फिर से कोशिश करें",
  "aiaic.refresh": "नए ऑफ़र देखें",
  "aiaic.not_refreshed": "अभी नई जानकारी नहीं आ सकी: AIAIC ने आख़िरी बार जो बताया, वही दिख रहा है।",
  "aiaic.back": "वापस",
  "aiaic.choose": "चुनें…",
  // AIAIC's analysis on Get my advice (its farmer app's words)
  "aiaic.signals.title": "{district} में {crop}: इस फ़सल के बारे में यहाँ हमारे पास क्या है",
  "aiaic.signals.more": "इस फ़सल के बारे में और ({n})",
  "aiaic.signals.less": "कम दिखाएँ",
  "aiaic.signals.caution": "सावधान:",
  "aiaic.signals.none_held": "इस फ़सल के बारे में यहाँ और कुछ हमारे पास नहीं है।",
  "aiaic.signals.not_offered":
    "यह फ़सल इस ज़िले की सूची में नहीं है, इसलिए इसके बारे में यहाँ कुछ भी हमारे पास नहीं है।",
  "aiaic.read.failed": "लोड नहीं हुआ। {why}",
  "aiaic.read.part": "यह हिस्सा अभी उपलब्ध नहीं है। ऐप का बाकी हिस्सा चल रहा है।",
  "aiaic.read.timeout": "जवाब समय पर नहीं आया। कृपया फिर कोशिश करें।",
  "aiaic.price.title": "{crop}: इस ज़िले का भाव, पिछले {days} दिन",
  "aiaic.price.key_line": "ज़िले का भाव (उसकी मंडियों के भावों का बीच का)",
  "aiaic.price.key_band": "इस महीने की सामान्य सीमा, {years}",
  "aiaic.price.gaps": "रेखा में टूट का मतलब है उस दिन कोई भाव नहीं।",
  "aiaic.price.days": "{of} में से {n} दिन भाव के साथ",
  "aiaic.price.newest": "सबसे नया {day} ({n} दिन पुराना)",
  "aiaic.price.newest.one": "सबसे नया {day} ({n} दिन पुराना)",
  "aiaic.price.failed": "इस ज़िले के सहेजे गए भाव पढ़े नहीं जा सके। {why}",
  "aiaic.compare.source": "स्रोत: {name}, {date}",
  "aiaic.compare.source_text": "स्रोत: {text}",
  "aiaic.src.agmarknet_daily_prices": "एगमार्कनेट मंडी भाव",

  "aiaic.problem.aiaic_not_connected": "यह ऐप AIAIC की बिक्री सेवा से जुड़ा नहीं है।",
  "aiaic.problem.aiaic_setting_missing":
    "इस सर्वर पर AIAIC पूरा जुड़ा नहीं है: {setting} नहीं दिया गया।",
  "aiaic.problem.aiaic_sign_in_needs_https":
    "यह ऐप साइन इन करे, उससे पहले AIAIC का पता https से शुरू होना चाहिए ({setting})।",
  "aiaic.problem.aiaic_sign_in_refused":
    "AIAIC ने इस सर्वर का साइन इन स्वीकार नहीं किया ({setting})।",
  "aiaic.problem.aiaic_sign_in_locked":
    "गलत कोशिशों के बाद AIAIC ने साइन इन रोक दिया है। कुछ मिनट बाद फिर से कोशिश करें।",
  "aiaic.problem.aiaic_account_not_a_farmer": "इस सर्वर पर दिया गया AIAIC खाता किसान का नहीं है।",
  "aiaic.problem.aiaic_account_not_practice":
    "इस सर्वर पर दिया गया AIAIC खाता असली किसान का है। अतिथि के लिए बिक्री की स्क्रीन सिर्फ़ AIAIC का अभ्यास खाता इस्तेमाल करती हैं।",
  "aiaic.problem.aiaic_unavailable": "AIAIC अभी जवाब नहीं दे रहा। कुछ भी नहीं बदला।",
  "aiaic.problem.aiaic_answer_lost":
    "AIAIC का जवाब वापस नहीं आया, इसलिए पता नहीं कि यह AIAIC तक पहुँचा या नहीं। फिर से दबाने से पहले यह पन्ना फिर से देखें।",
  "aiaic.problem.phone_offline":
    "इस फ़ोन में अभी नेटवर्क नहीं है। नेटवर्क वापस आने पर फिर से दबाएँ।",
  "aiaic.problem.kept": "इस पन्ने पर आपके जवाब रखे हुए हैं।",
  "aiaic.problem.person": "किसी व्यक्ति से बात करनी है? हमारे सहायता नंबर पर फ़ोन करें: {phone}",
  "aiaic.problem.aiaic_timed_out":
    "AIAIC को जवाब देने में बहुत देर लगी। थोड़ी देर बाद फिर से कोशिश करें।",
  "aiaic.problem.aiaic_answer_unreadable": "AIAIC का जवाब पढ़ा नहीं जा सका। फिर से कोशिश करें।",
  "aiaic.problem.aiaic_busy": "यहाँ से अभी बहुत अनुरोध आए हैं। एक मिनट रुककर फिर से कोशिश करें।",
  "aiaic.problem.aiaic_server_busy":
    "सर्वर अभी दूसरे लोगों के अनुरोधों में व्यस्त है, इसलिए यह अनुरोध शुरू नहीं हुआ। थोड़ी देर में फिर से कोशिश करें।",
  // push 4b (25 Oct 2026): her account, the Help tab, and the refusals they meet
  "nav.help": "मदद",
  "aiaic.problem.aiaic_signed_out":
    "आप साइन आउट हो गए। अपनी बिक्री देखने के लिए फिर से साइन इन करें।",
  "aiaic.account.sign_in": "साइन इन",
  "aiaic.account.sign_out": "साइन आउट",
  "aiaic.account.guest": "अतिथि",
  "aiaic.account.signed_in_as": "{name} के रूप में साइन इन",
  "aiaic.account.signed_out_note":
    "इस फ़ोन पर आप साइन आउट हो गए। अपना खाता इस्तेमाल करने के लिए फिर से साइन इन करें।",
  "aiaic.account.title_signin": "साइन इन",
  "aiaic.account.intro_signin": "आप अतिथि के रूप में भी आगे बढ़ सकते हैं: सलाह वही मिलती है।",
  "aiaic.account.title_register": "पंजीकरण",
  "aiaic.account.intro_register": "हर पंजीकरण को AIAIC की टीम मंज़ूरी देती है।",
  "aiaic.account.username": "उपयोगकर्ता नाम",
  "aiaic.account.username_hint": "3 से 64 अक्षर या अंक, बिना जगह के (. _ - चलेगा)",
  "aiaic.account.password": "पासवर्ड",
  "aiaic.account.password_hint": "कम से कम 8 अक्षर",
  "aiaic.account.password_again": "पासवर्ड फिर से",
  "aiaic.account.show_password": "पासवर्ड दिखाएँ",
  "aiaic.account.hide_password": "पासवर्ड छिपाएँ",
  "aiaic.account.name": "आपका नाम (चाहें तो)",
  "aiaic.account.state": "आपका राज्य",
  "aiaic.account.district": "आपका ज़िला",
  "aiaic.account.choose_district": "अपना ज़िला चुनें",
  "aiaic.account.notice_title": "पंजीकरण में क्या रखा जाता है",
  "aiaic.account.notice":
    "AIAIC आपका उपयोगकर्ता नाम, आपका पासवर्ड (सिर्फ़ बदले हुए, गुप्त रूप में), दिया हो तो आपका नाम, आपका राज्य, ज़िला और भाषा रखता है। आपके खाते के तहत यह भी रखा जाता है कि आप इस ऐप में क्या पूछते हैं, आपने भंडारण और ढुलाई के कौन से कार्ड देखे, आपके मदद के प्रश्न और आपकी बिक्री। AIAIC की टीम (उसके प्रशासक और समीक्षक) यह सब एक ही रिकॉर्ड में देखती है, पंजीकरण मंज़ूर करती है, आपके प्रश्नों के जवाब देती है और अपने डैशबोर्ड से आपके लिए सलाह जाँच सकती है। यह आपके खाता मिटाने तक रखा जाता है: ऐप में (ऊपर आपका नाम, फिर 'मेरा खाता मिटाएँ') या संपर्क पेज पर दिए शिकायत अधिकारी को लिखकर, जो शिकायतें भी सुनते हैं। अगर AIAIC ने रखने की अवधि तय की है, तो उससे पुराने रिकॉर्ड AIAIC की टीम हटा भी सकती है। आप भारत के डेटा संरक्षण बोर्ड से भी शिकायत कर सकते हैं।",
  "aiaic.account.agree": "मैंने यह पढ़ लिया है और मुझे मंज़ूर है",
  "aiaic.account.submit_register": "पंजीकरण करें",
  "aiaic.account.submit_signin": "साइन इन करें",
  "aiaic.account.no_account": "अभी खाता नहीं है?",
  "aiaic.account.have_account": "पहले से पंजीकरण किया है?",
  "aiaic.account.as_guest": "अतिथि के रूप में आगे बढ़ें",
  "aiaic.account.busy": "कृपया रुकें…",
  "aiaic.account.kept":
    "आपने यहाँ जो लिखा, वह यह पेज बंद करने तक रखा जाता है। आपका पासवर्ड कभी नहीं रखा जाता: उसे फिर से लिखें।",
  "aiaic.account.registered_title": "पंजीकरण भेजा गया",
  "aiaic.account.registered":
    "आपका पंजीकरण AIAIC की टीम की मंज़ूरी की प्रतीक्षा में है। मंज़ूरी मिलने पर आप साइन इन कर सकते हैं।",
  "aiaic.account.awaiting_title": "मंज़ूरी की प्रतीक्षा",
  "aiaic.account.awaiting":
    "आपका पंजीकरण अभी AIAIC की टीम के पास प्रतीक्षा में है। कृपया बाद में फिर से कोशिश करें।",
  "aiaic.account.rejected_title": "पंजीकरण मंज़ूर नहीं",
  "aiaic.account.rejected": "आपका पंजीकरण मंज़ूर नहीं हुआ।",
  "aiaic.account.rejected_reason": "दिया गया कारण: {reason}",
  "aiaic.account.register_again": "फिर से पंजीकरण करें",
  "aiaic.account.approved_notice": "आपका पंजीकरण मंज़ूर हो गया। स्वागत है!",
  "aiaic.account.reply_notice": "AIAIC की टीम ने आपके प्रश्न का उत्तर दिया।",
  "aiaic.account.open": "खोलें",
  "aiaic.account.dismiss": "ठीक है",
  "aiaic.account.code.wrong_credentials": "उपयोगकर्ता नाम या पासवर्ड सही नहीं है।",
  "aiaic.account.code.too_many_tries": "बहुत कोशिशें हो गईं। कुछ मिनट रुककर फिर से कोशिश करें।",
  "aiaic.account.code.not_a_farmer": "यह ऐप किसानों के लिए है: यह खाता किसान का नहीं है।",
  "aiaic.account.code.invalid_username":
    "उपयोगकर्ता नाम 3 से 64 अक्षर या अंकों का, बिना जगह के हो (. _ - चलेगा)।",
  "aiaic.account.code.password_too_short": "पासवर्ड में कम से कम 8 अक्षर होने चाहिए।",
  "aiaic.account.code.password_too_long": "पासवर्ड बहुत लंबा है।",
  "aiaic.account.code.password_mismatch": "दोनों पासवर्ड एक जैसे नहीं हैं।",
  "aiaic.account.code.name_too_long": "नाम बहुत लंबा है (अधिकतम 80 अक्षर)।",
  "aiaic.account.code.place_not_held": "सूची से अपना ज़िला चुनें।",
  "aiaic.account.code.username_taken": "यह उपयोगकर्ता नाम पहले से लिया गया है। कृपया दूसरा चुनें।",
  "aiaic.account.code.consent_required": "कृपया सूचना पढ़ें और उसे मंज़ूर करें।",
  "aiaic.account.code.notice_changed": "सूचना बदल गई है। कृपया ऐप फिर से खोलें और उसे मंज़ूर करें।",
  "aiaic.account.code.registrations_paused":
    "पंजीकरण अभी रुका हुआ है। कृपया बाद में फिर से कोशिश करें।",
  "aiaic.account.code.aiaic_unavailable": "AIAIC अभी उत्तर नहीं दे रहा। कृपया फिर से कोशिश करें।",
  "aiaic.account.code.phone_offline":
    "इस फ़ोन में अभी नेटवर्क नहीं है। आपने जो लिखा वह यहीं है: नेटवर्क वापस आने पर फिर से दबाएँ।",
  "aiaic.account.code.aiaic_sign_in_needs_https": "इस सर्वर पर अभी साइन इन उपलब्ध नहीं है।",
  "aiaic.account.code.aiaic_answer_unreadable":
    "AIAIC का उत्तर पढ़ा नहीं जा सका। कृपया फिर से कोशिश करें।",
  "aiaic.account.code.session_not_kept":
    "आपका साइन इन इस फ़ोन पर रखा नहीं जा सका। कृपया फिर से कोशिश करें।",
  "aiaic.account.code.not_accepted": "यह स्वीकार नहीं हुआ। कृपया जो लिखा उसे जाँचें।",
  "aiaic.account.code.other": "यह नहीं हो पाया। कृपया फिर से कोशिश करें।",
  "nav.help.title": "मदद",
  "aiaic.help.title": "मदद",
  "aiaic.help.intro": "AIAIC की टीम से पूछें। टीम यहीं उत्तर देती है।",
  "aiaic.help.ask": "प्रश्न पूछें",
  "aiaic.help.topic": "किस बारे में है?",
  "aiaic.help.topic.price": "भाव",
  "aiaic.help.topic.storage": "भंडारण",
  "aiaic.help.topic.transport": "परिवहन",
  "aiaic.help.topic.sale": "बिक्री",
  "aiaic.help.topic.payment": "भुगतान",
  "aiaic.help.topic.crop": "फ़सल",
  "aiaic.help.topic.app": "ऐप",
  "aiaic.help.topic.other": "अन्य",
  "aiaic.help.text": "आपका प्रश्न",
  "aiaic.help.text_hint":
    "अपने शब्दों में (अधिकतम 2000 अक्षर)। कृपया बैंक खाता, आधार या पैन नंबर न लिखें।",
  "aiaic.help.send": "भेजें",
  "aiaic.help.sent": "भेज दिया। AIAIC की टीम यहीं उत्तर देगी।",
  "aiaic.help.mine": "आपके प्रश्न",
  "aiaic.help.none": "आपने अभी तक कुछ नहीं पूछा।",
  "aiaic.help.status.open": "उत्तर की प्रतीक्षा",
  "aiaic.help.status.answered": "उत्तर दिया",
  "aiaic.help.status.closed": "बंद",
  "aiaic.help.team": "AIAIC की टीम",
  "aiaic.help.you": "आप",
  "aiaic.help.write_again": "फिर से लिखें",
  "aiaic.help.back": "आपके सभी प्रश्न",
  "aiaic.help.guest_note":
    "आप ऐप अतिथि के रूप में इस्तेमाल कर रहे हैं: AIAIC आपके प्रश्न आपके नाम के तहत नहीं, बल्कि इस फ़ोन की पहचान संख्या के तहत रखता है, और जवाब इसी फ़ोन पर दिखाता है। AIAIC की टीम उन्हें, इस फ़ोन से पूछी गई बातों के साथ पढ़ती है। साइन इन करने के बाद पूछे गए प्रश्न आपके खाते के साथ रहते हैं।",
  "aiaic.help.code.sign_in_or_device": "यह फ़ोन पहचाना नहीं जा सका। कृपया ऐप फिर से खोलें।",
  "aiaic.help.code.farmers_only": "प्रश्न किसानों के खातों के लिए हैं।",
  "aiaic.help.code.query_not_found": "यह प्रश्न नहीं मिला।",
  "aiaic.help.crisis_note":
    "आपका संदेश AIAIC की टीम को नहीं भेजा गया और रखा भी नहीं गया, ताकि वह निजी रहे। टेली-मानस (14416) मुफ़्त है, किसी भी समय जवाब देता है, और वहाँ के काउंसलर मदद के लिए प्रशिक्षित हैं। अपनी खेती या बिक्री के बारे में आप यहाँ टीम से अब भी पूछ सकते हैं।",
  "aiaic.help.back_to_form": "मदद पर वापस",
  "aiaic.help.loading": "आपके प्रश्न पढ़ रहे हैं…",
  "aiaic.help.code.aiaic_unavailable":
    "टीम की सेवा अभी नहीं मिल सकी। कृपया अपना नेटवर्क जाँचें और फिर कोशिश करें।",
  "aiaic.help.code.unavailable":
    "टीम की सेवा अभी नहीं मिल सकी। कृपया अपना नेटवर्क जाँचें और फिर कोशिश करें।",
  "aiaic.help.code.busy":
    "पिछले एक घंटे में यहाँ से बहुत संदेश भेजे गए, इसलिए भेजना कुछ समय के लिए रोका गया है। कृपया बाद में फिर कोशिश करें।",
  "aiaic.help.code.aiaic_signed_out":
    "आप साइन आउट हो गए, इसलिए आपका संदेश नहीं भेजा गया। कृपया फिर से साइन इन करके उसे भेजें।",
  "aiaic.help.code.signed_in":
    "आप साइन इन हैं: आपके प्रश्न आपके खाते के हैं। उन्हें हटाने के लिए अपना खाता मिटाएँ।",
  "aiaic.help.forget_title": "इस फ़ोन के प्रश्न",
  "aiaic.help.forget_text":
    "आपके प्रश्न और टीम के जवाब आपके नाम के तहत नहीं, इस फ़ोन की पहचान संख्या के तहत रखे गए हैं। आप उन्हें हटवा सकते हैं।",
  "aiaic.help.forget": "इस फ़ोन के प्रश्न भूल जाएँ",
  "aiaic.help.forget_confirm": "अपने प्रश्न और टीम के जवाब AIAIC से हटाएँ? यह वापस नहीं हो सकता।",
  "aiaic.help.forget_yes": "हाँ, हटाएँ",
  "aiaic.help.forget_no": "रहने दें",
  "aiaic.help.forgotten":
    "हो गया। इस फ़ोन के प्रश्न हटा दिए गए हैं, और फ़ोन को नई पहचान संख्या मिल गई है।",
  "aiaic.account.code.busy":
    "यहाँ से कम समय में बहुत ज़्यादा कोशिशें हुईं, इसलिए यह कुछ समय के लिए रोका गया है। कृपया थोड़ा रुककर (एक घंटे तक) फिर कोशिश करें।",
  "aiaic.account.code.password_required": "कृपया अपना पासवर्ड टाइप करें।",
  "aiaic.account.code.not_signed_in": "आप साइन इन नहीं हैं।",
  "aiaic.account.code.aiaic_signed_out": "आप साइन आउट हो गए। कृपया फिर से साइन इन करें।",
  "aiaic.account.notice_privacy": "पूरी गोपनीयता नीति पढ़ें",
  "aiaic.account.rejected_next":
    "आप अतिथि के रूप में सारी सलाह अब भी इस्तेमाल कर सकते हैं। फिर से पंजीकरण के लिए नया उपयोगकर्ता नाम चुनें। कारण पूछना हो तो मदद टैब पर AIAIC की टीम को लिखें।",
  "aiaic.account.ask_help": "मदद टैब पर पूछें",
  "aiaic.account.erase": "मेरा खाता मिटाएँ",
  "aiaic.account.erase_confirm":
    "अपना खाता मिटाएँ? आपका खाता, आपके मदद के प्रश्न और आपके देखे कार्ड हटा दिए जाएँगे। AIAIC के पुराने जवाब आपसे बिना किसी जुड़ाव के रखे जाते हैं, और आपकी बिक्री आपके नाम के बिना बिक्री के रिकॉर्ड के रूप में रहती है। यह वापस नहीं हो सकता।",
  "aiaic.account.erase_yes": "हाँ, मिटाएँ",
  "aiaic.account.erase_no": "रद्द करें",
  "aiaic.account.erased": "आपका खाता मिटा दिया गया है।",
  // PUSH 8 (27 Dec 2026): her trading history deleted by herself. Machine drafts for a native reader (D10).
  "aiaic.account.history": "मेरा बिक्री का इतिहास मिटाएँ",
  "aiaic.account.history.confirm": "अपना बिक्री का इतिहास मिटाएँ?",
  "aiaic.account.history.money_none":
    "आपका पैसा: AIAIC के पास आपका कोई पैसा नहीं है और किसी ख़रीदार से पैसा आना बाक़ी नहीं है, इसलिए उसमें कुछ नहीं बदलता।",
  "aiaic.account.history.goes":
    "मिटेगा: बिक्री के लिए रखे आपके लॉट: {listings}; उन पर आए ऑफ़र: {offers}; आपका नाम, फ़ोन नंबर और तालुका।",
  "aiaic.account.history.goes_wpay": "पूरी तरह मिटाए जाने वाले गोदामों के अभ्यास भुगतान: {n}।",
  "aiaic.account.history.stays":
    "आपके नाम के बिना रखा जाएगा: आपकी बिक्री: {orders}; बिक्री, परिवहन या ख़रीदार के लिए अभी ज़रूरी आपके लॉट: {lots}। हर बिक्री का रिकॉर्ड क़ानून और ख़रीदार के लिए ज़रूरी है।",
  "aiaic.account.history.rehearsal":
    "यह अभ्यास खाता है: आपकी अभ्यास बिक्री ({orders}) पूरी मिटा दी जाएगी, कोई नहीं रखी जाएगी।",
  "aiaic.account.history.stays_none": "रखने लायक आपकी कोई बिक्री नहीं है।",
  "aiaic.account.history.account_stays": "आपका खाता बना रहता है: आप अब भी साइन इन कर सकते हैं।",
  "aiaic.account.history.yes": "हाँ, मिटाएँ",
  "aiaic.account.history.waits":
    "आपके पैसे को छुआ नहीं जाता: सब कुछ पहले की तरह चलता रहेगा। आपकी कोई बिक्री, उसका पैसा या उसका परिवहन अभी पूरा नहीं हुआ है: उसके पूरा होने पर आपका इतिहास मिटाया जा सकता है। कुछ भी नहीं मिटाया गया।",
  "aiaic.account.history.nothing": "AIAIC के पास आपका बिक्री का कोई इतिहास नहीं है।",
  "aiaic.account.history.waits_money":
    "किसी बिक्री का आपका पैसा अभी आप तक नहीं पहुँचा है: वह पहले की तरह आप तक आएगा।",
  "aiaic.account.history.waits_goes_on":
    "आपके पैसे को छुआ नहीं जाता: सब कुछ पहले की तरह चलता रहेगा।",
  "aiaic.account.history.waits_sale": "आपकी कोई बिक्री अभी पूरी नहीं हुई है।",
  "aiaic.account.history.waits_paid": "ख़रीदार ने अभी पूरा पैसा नहीं दिया है।",
  "aiaic.account.history.waits_sending": "वह पैसा अभी AIAIC के पास है या भेजा जा रहा है।",
  "aiaic.account.history.waits_trip": "आपके लॉट का परिवहन अभी रास्ते में है।",
  "aiaic.account.history.waits_then":
    "यह पूरा होने पर आपका बिक्री का इतिहास मिटाया जा सकता है। कुछ भी नहीं मिटाया गया।",
  "aiaic.account.history.done": "आपका बिक्री का इतिहास मिटा दिया गया है।",
  "aiaic.account.history.done_money":
    "आपके पैसे में कुछ नहीं बदला: AIAIC के पास आपका कोई पैसा नहीं था और किसी ख़रीदार से पैसा आना बाक़ी नहीं था।",
  "aiaic.account.history.done_goes":
    "मिटाया गया: बिक्री के लिए रखे आपके लॉट: {listings}; उन पर आए ऑफ़र: {offers}; आपका नाम, फ़ोन नंबर और तालुका।",
  "aiaic.account.history.done_wpay": "मिटाए गए गोदामों के अभ्यास भुगतान: {n}।",
  "aiaic.account.history.done_kept":
    "आपके नाम के बिना रखा गया: आपकी बिक्री: {orders}; बिक्री, परिवहन या ख़रीदार के लिए अभी ज़रूरी आपके लॉट: {lots}। हर बिक्री का रिकॉर्ड क़ानून और ख़रीदार के लिए ज़रूरी है।",
  "aiaic.account.history.done_rehearsal":
    "यह अभ्यास खाता है: आपकी अभ्यास बिक्री ({orders}) पूरी मिटा दी गई; कोई नहीं रखी गई।",
  "aiaic.refused.history_waits_for_a_sale":
    "आपके पैसे को छुआ नहीं जाता: सब कुछ पहले की तरह चलता रहेगा। आपकी कोई बिक्री, उसका पैसा या उसका परिवहन अभी पूरा नहीं हुआ है: उसके पूरा होने पर आपका इतिहास मिटाया जा सकता है। कुछ भी नहीं मिटाया गया।",
  "aiaic.help.code.topic_not_known": "किस बारे में है, वह चुनें।",
  "aiaic.help.code.text_required": "कृपया अपना प्रश्न लिखें।",
  "aiaic.help.code.text_too_long": "कृपया अधिकतम 2000 अक्षर लिखें।",
  "aiaic.help.code.place_not_held": "सूची से अपना ज़िला चुनें।",
  "aiaic.help.code.too_many_open":
    "आपके कई प्रश्न उत्तर की प्रतीक्षा में हैं। कृपया पहले उत्तरों की प्रतीक्षा करें।",
  "aiaic.help.code.too_many_messages": "यह बातचीत लंबी हो गई है: कृपया नया प्रश्न पूछें।",
  "aiaic.problem.other": "यह नहीं हुआ ({code})।",

  "aiaic.refused.offer_not_open":
    "यह ऑफ़र अब खुला नहीं है: इसे स्वीकार, अस्वीकार या वापस लिया जा चुका है।",
  "aiaic.refused.offer_expired": "इस ऑफ़र का आख़िरी दिन बीत गया: अब इसे स्वीकार नहीं किया जा सकता।",
  "aiaic.refused.listing_not_open": "आप अब इसे नहीं बेच रहे: यह बिक गया या वापस लिया गया।",
  "aiaic.refused.lot_on_its_trip":
    "इस लॉट का कुछ हिस्सा अपनी ही यात्रा से मंडी या गोदाम जा रहा है: वह यात्रा चलते रहने तक वह AIAIC से नहीं बिकता। पहले वह यात्रा रद्द करें (माल उठाए जाने से पहले), या उससे आगे बचा हुआ माल ही बेचें।",
  "aiaic.refused.consent_withdrawn":
    "आपने इस बिक्री के लिए सहमति वापस ले ली: इस पर आगे कुछ नहीं होता।",
  "aiaic.refused.district_required": "पहले ज़िला चुनें।",
  "aiaic.refused.offer_not_found": "यह ऑफ़र अब यहाँ नहीं है।",
  "aiaic.refused.listing_not_found": "यह बिक्री अब यहाँ नहीं है।",
  "aiaic.refused.order_not_found": "यह बिक्री अब यहाँ नहीं है।",
  "aiaic.reached.ask":
    "AIAIC की टीम ने आपका पैसा हाथ से किए गए बैंक ट्रांसफ़र से भेजा। आपके बैंक में आ जाने पर आप यहाँ ऐसा कह सकते हैं।",
  "aiaic.reached.note":
    "यह आपका अपना शब्द है: AIAIC इसे आपके बैंक से नहीं जाँचता, और इससे कोई पैसा नहीं हिलता।",
  "aiaic.reached.press": "पैसा मुझे मिल गया",
  "aiaic.reached.said":
    "आपने कहा कि पैसा आपको मिल गया ({day}): आपका अपना शब्द, AIAIC द्वारा न जाँचा गया।",
  "aiaic.reached.off":
    'AIAIC की टीम ने यहाँ यह कहना बंद किया है: AIAIC की टीम ने बैंक ट्रांसफ़र जैसा दर्ज किया, वैसे आपकी बिक्री "भेजा गया" दिखाती है।',
  "aiaic.refused.no_hand_transfer":
    "केवल AIAIC की टीम द्वारा हाथ से किया गया बैंक ट्रांसफ़र ही आपके शब्द की प्रतीक्षा करता है: इस बिक्री का सबसे नया भुगतान वैसा नहीं है।",
  "aiaic.refused.her_word_off": "AIAIC की टीम ने यहाँ यह कहना बंद किया है।",
  "aiaic.refused.not_found": "यह AIAIC के पास नहीं है।",
  "aiaic.refused.made_before_consent_withdrawn":
    "यह आपकी सहमति वापस लेने से पहले माँगा गया था, इसलिए अब नहीं किया जाता।",
  "aiaic.refused.quantity_above_what_is_left":
    "ऑफ़र आपके पास बेचने को बचे माल से ज़्यादा के लिए है।",
  "aiaic.refused.quantity_below_minimum_lot": "ऑफ़र आपकी बताई न्यूनतम बिक्री से कम माल के लिए है।",
  "aiaic.refused.amount_below_one_paisa": "इस ऑफ़र की रक़म दर्ज करने लायक नहीं है।",
  "aiaic.refused.idempotency_key_reused": "कृपया फिर से कोशिश करें।",
  "aiaic.refused.invalid": "आपकी लिखी एक संख्या स्वीकार नहीं होती: मात्रा और कीमत जाँचें।",
  "aiaic.refused.price_far_from_market":
    "आपकी कीमत आपके ज़िले के मंडी भावों से बहुत दूर है: इसे जाँचें, और सही हो तो बताएँ।",
  "aiaic.refused.lot_sold": "आपका माल बिक गया: यह ऑफ़र अब नहीं लिया जा सकता।",
  "aiaic.refused.practice_and_real_mixed":
    "यह खाता और इसका बिक्री का रिकॉर्ड मेल नहीं खाते (एक अभ्यास का, एक असली): कुछ भी दर्ज नहीं हुआ।",
  "aiaic.refused.crop_not_recognised": "AIAIC इस फ़सल को नहीं पहचानता: सूची में से एक चुनें।",
  "aiaic.refused.account_not_found": "AIAIC का खाता नहीं मिला। कुछ भी नहीं लिखा गया।",
  "aiaic.refused.farmers_only": "यह किसान का पेज है: यहाँ दिया गया AIAIC खाता किसान का नहीं है।",
  "aiaic.refused.payout_consent_required": "पहले निशान लगाएँ कि आपने पढ़ लिया है और आप सहमत हैं।",
  "aiaic.refused.payment_not_configured": "इस सर्वर पर कोई भुगतान सेवा जुड़ी नहीं है।",
  "aiaic.refused.unknown_notice_version":
    "आपके पढ़ते समय सूचना बदल गई: नई सूचना पढ़ें, फिर दोबारा सहमति दें।",
  "aiaic.refused.no_sale_record":
    "पहले अपनी उपज बिक्री के लिए दर्ज करें: फिर बता सकते हैं कि पैसा कहाँ जाए।",
  "aiaic.refused.live_payments_not_approved": "इस सर्वर पर असली भुगतान की मंज़ूरी नहीं है।",
  "aiaic.refused.answer_not_kept":
    "भुगतान कंपनी ने जवाब दिया, पर AIAIC उसे रख नहीं सका: फिर से कोशिश करें।",
  "aiaic.refused.direct_payment_not_approved":
    "भुगतान के बारे में आपकी बात इस सर्वर पर नहीं ली जाती।",
  "aiaic.refused.payment_route_is_link":
    "इस बिक्री का पैसा उसके पेमेंट लिंक के ज़रिए जाता है: आप तक क्या पहुँचा, यह AIAIC बताता है।",
  "aiaic.refused.link_still_possible":
    "AIAIC अभी भी इस बिक्री के लिए खरीदार का भुगतान लिंक बना सकता है: कुछ भी दर्ज नहीं हुआ।",
  "aiaic.refused.not_handed_over_yet": "आपका माल सौंपने के बाद भुगतान के बारे में पूछा जाएगा।",
  "aiaic.refused.order_closed": "यह बिक्री रद्द हुई।",
  "aiaic.refused.mandi_not_held": "ऐसी कोई मंडी AIAIC के पास नहीं है: सूची में से एक चुनें।",
  "aiaic.refused.mandi_not_placed": "इस मंडी की जगह मालूम नहीं: दूसरी चुनें।",
  "aiaic.refused.too_near_to_measure": "यह मंडी इतनी पास है कि सफ़र नापा नहीं जा सकता।",
  "aiaic.refused.mandi_ambiguous": "इस नाम की दो मंडियाँ हैं: सूची में से एक चुनें।",
  "aiaic.refused.district_not_held": "यह ज़िला AIAIC के पास नहीं है।",
  "aiaic.refused.no_rate_for_state": "इस राज्य के लिए ढुलाई की दरें नहीं हैं।",
  "aiaic.refused.state_not_held": "AIAIC महाराष्ट्र और मध्य प्रदेश के लिए है।",
  "aiaic.refused.refused": "AIAIC ने इसे स्वीकार नहीं किया।",

  "aiaic.field.account_number": "खाता संख्या",
  "aiaic.field.ifsc": "IFSC",
  "aiaic.field.upi_id": "UPI आईडी",
  "aiaic.field.destination": "बैंक खाता या UPI आईडी",

  "aiaic.crisis.title": "कृपया आज किसी से बात करें",
  "aiaic.crisis.lead": "मदद मुफ़्त और गोपनीय है। आप किसी भी समय फ़ोन कर सकते हैं।",

  "aiaic.sell.title": "मेरी उपज बेचें",
  "aiaic.sell.state": "राज्य",
  "aiaic.sell.state.mh": "महाराष्ट्र",
  "aiaic.sell.state.mp": "मध्य प्रदेश",
  "aiaic.sell.district": "बिक्री का ज़िला",
  "aiaic.sell.crop": "फ़सल",
  "aiaic.sell.quantity": "कितना",
  "aiaic.sell.quantity.other": "दूसरी मात्रा",
  "aiaic.sell.quintals": "{n} क्विंटल",
  "aiaic.sell.quintals.one": "1 क्विंटल",
  "aiaic.sell.grade": "दर्जा",
  "aiaic.sell.grade.none": "दर्जा तय नहीं",
  "aiaic.sell.price": "आपकी कीमत, प्रति क्विंटल (₹)",
  "aiaic.sell.price.reading": "ज़िले के मंडी भाव पढ़ रहे हैं…",
  "aiaic.sell.price.low": "सबसे कम",
  "aiaic.sell.price.middle": "बीच का",
  "aiaic.sell.price.high": "सबसे ज़्यादा",
  "aiaic.sell.price.yours": "आपकी",
  "aiaic.sell.price.source": "{n} मंडियाँ · {source} · {day}",
  "aiaic.sell.price.none":
    "इस ज़िले की किसी मंडी में हाल में इस फ़सल का भाव नहीं आया: अपनी कीमत लिखें।",
  "aiaic.sell.total": "कुल",
  "aiaic.sell.consent":
    "दर्ज करने से इस बिक्री का रिकॉर्ड AIAIC में रहता है (ज़िला, फ़सल, मात्रा, कीमत; आपका फ़ोन नंबर कभी नहीं)।",
  "aiaic.sell.submit": "बिक्री के लिए दर्ज करें",
  "aiaic.sell.notice.sell-1":
    "दर्ज करके आप मानते हैं कि AIAIC इस बिक्री का रिकॉर्ड रखता है (आपका ज़िला, फ़सल, मात्रा और कीमत; आपका फ़ोन नंबर कभी नहीं)। आप इसे कभी भी वापस ले सकते हैं।",
  "aiaic.sell.notice.sell-2":
    "दर्ज करके आप मानते हैं कि AIAIC इस बिक्री का रिकॉर्ड रखता है (आपका ज़िला, फ़सल, मात्रा और कीमत; आपका फ़ोन नंबर कभी नहीं)। AIAIC के साथ पंजीकृत खरीदार आपके लॉट की फ़सल, मात्रा, दिन और ज़िला देखते हैं, आपका फ़ोन नंबर कभी नहीं; AIAIC की टीम उन्हें उसकी तहसील, उसका ग्रेड या आपकी माँगी कीमत भी दिखा सकती है, और AIAIC द्वारा नियुक्त साझेदार उसका ज़िला और तहसील देखते हैं। आप इसे कभी भी वापस ले सकते हैं।",
  "aiaic.sell.notice.changed":
    "दर्ज करने के लिए AIAIC के शब्द बदल गए हैं। नीचे इन्हें फिर से पढ़ें, फिर दर्ज करने के लिए दबाएँ।",
  "aiaic.sell.notice.unknown":
    "दर्ज करने से पहले AIAIC जो शब्द पढ़ने को कहता है वे इस ऐप में नहीं हैं, इसलिए यहाँ दर्ज करना बंद है। आपके जवाब रखे गए हैं।",
  "aiaic.sell.saving": "दर्ज कर रहे हैं…",
  "aiaic.sell.done": "दर्ज हो गया। खरीदारों के ऑफ़र ऑर्डर में दिखेंगे।",
  "aiaic.sell.kept": "आपके पहले के उत्तर इस फ़ोन पर रखे गए हैं। हर उत्तर जाँचें।",
  "aiaic.sell.far.ask":
    "{price} प्रति क्विंटल की कीमत {day} को मंडियों के बताए भावों से बहुत दूर है: {low} से {high}। क्या आपकी कीमत सही है?",
  "aiaic.sell.far.yes": "हाँ, {price} पर दर्ज करें",
  "aiaic.sell.far.change": "नहीं, मेरी कीमत बदलें",
  "aiaic.sell.see_offers": "ऑफ़र देखें",
  "aiaic.sell.another": "और माल दर्ज करें",
  "aiaic.sell.step.list": "आपकी बिक्री के चरण",
  "aiaic.sell.step.where": "आपकी उपज कहाँ है?",
  "aiaic.sell.step.crop": "कौन सी फ़सल?",
  "aiaic.sell.step.quantity": "कितना बेचेंगे?",
  "aiaic.sell.step.grade": "इसका दर्जा, अगर आप जानते हैं",
  "aiaic.sell.step.price": "आपकी कीमत, प्रति क्विंटल",
  "aiaic.sell.step.check": "जाँचें और दर्ज करें",
  "aiaic.sell.list_named": "{crop}, {qty}, {price} प्रति क्विंटल: बिक्री के लिए दर्ज करें",
  "aiaic.sell.price.use": "यह कीमत रखें",
  "aiaic.sell.price.hint":
    "इस ज़िले के मंडी भावों के बीच के भाव से भरा गया है। आप इसे बदल सकते हैं।",
  "aiaic.sell.price.range": "अपनी कीमत 0 से ज़्यादा और ₹10,00,000 प्रति क्विंटल तक, अंकों में दें।",
  "aiaic.sell.price.source_no_n": "{source} · {day}",
  "aiaic.sell.price.failed":
    "ज़िले के मंडी भाव पढ़े नहीं जा सके: अपनी कीमत लिखें, या फिर से कोशिश करें।",
  "aiaic.sell.far.held": "पहले ऊपर, अपनी कीमत वाले सवाल का जवाब दें।",

  "aiaic.lots.title": "बिक्री के लिए मेरी उपज",
  "aiaic.lots.empty": "अभी कुछ भी दर्ज नहीं।",
  "aiaic.lots.left": "{qty} में से {left} क्विंटल बचा",
  "aiaic.lots.offers": "खुले ऑफ़र: {n}",
  "aiaic.lots.status.open": "ऑफ़र के लिए खुला",
  "aiaic.lots.status.sold": "बिक गया",
  "aiaic.lots.status.withdrawn": "वापस लिया",
  "aiaic.lots.price": "{price} प्रति क्विंटल",
  "aiaic.lots.stop": "इसे बेचना बंद करें",
  "aiaic.lots.stop.confirm": "यह माल बेचना बंद करें? इसके खुले ऑफ़र भी बंद हो जाएँगे।",
  "aiaic.lots.stop.yes": "हाँ, बंद करें",
  "aiaic.lots.stop.trip":
    "इस लॉट के लिए यात्रा माँगी गई है: इसकी बिक्री रोकने पर वह यात्रा रद्द हो जाती है, अगर माल उठाया नहीं गया है।",
  "aiaic.lots.stop.trip_called_off": "इसके साथ इसकी यात्रा भी रद्द हो गई।",
  "aiaic.lots.stop.trip_refund_owed":
    "उस यात्रा के लिए आपने भुगतान किया था: वह आपको लौटाना है यह AIAIC की टीम को बताया गया है, और टीम Cashfree के डैशबोर्ड में धनवापसी करती है।",
  "aiaic.lots.details": "विवरण देखें",
  "aiaic.lot.listed_on": "{day} को लिस्ट किया",
  "aiaic.problem.listing_not_found": "यह लिस्टिंग आपकी लिस्टिंग में नहीं है।",

  "aiaic.offers.title": "आपके लिए ऑफ़र",
  "aiaic.offers.empty":
    "अभी कोई ऑफ़र नहीं। अपनी उपज बिक्री के लिए दर्ज करें (मेरी उपज बेचें): उस पर खरीदारों के ऑफ़र यहाँ दिखते हैं।",
  "aiaic.offer.from": "{district} का {kind}",
  "aiaic.demand.title": "माल खोज रहे खरीदार",
  "aiaic.demand.intro":
    "{district} के लिए AIAIC की टीम द्वारा साझा किए गए खरीदार। अपना माल AIAIC पर बिक्री के लिए रखें, तो वे आपको ऑफर दे सकते हैं।",
  "aiaic.demand.any_crop": "कोई भी फ़सल",
  "aiaic.demand.up_to": "प्रति क्विंटल {price} तक देंगे",
  "aiaic.demand.qty_range": "{min} से {max} क्विंटल",
  "aiaic.demand.qty_up_to": "{max} क्विंटल तक",
  "aiaic.demand.qty_from": "कम से कम {min} क्विंटल",
  "aiaic.demand.needed_by": "{day} तक चाहिए",
  "aiaic.demand.needed_from": "{day} से चाहिए",
  "aiaic.demand.sell": "{crop} बिक्री के लिए रखें",
  "aiaic.demand.sell_any": "अपना माल बिक्री के लिए रखें",
  "aiaic.demand.not_offer":
    "यह वह है जो खरीदार ने AIAIC को बताया, ऑफर नहीं। भाव तभी तय होता है जब आप कोई ऑफर स्वीकार करें, और खरीदार का नाम उसके ऑफर में दिखता है।",
  "aiaic.pooled.at": "{place} पर माल इकट्ठा किया गया",
  "aiaic.pooled.at_with_one": "{place} पर 1 और किसान के माल के साथ इकट्ठा किया गया",
  "aiaic.pooled.at_with": "{place} पर {n} और किसानों के माल के साथ इकट्ठा किया गया",
  "aiaic.pooled.only": "इस बिक्री के लिए माल इकट्ठा किया गया",
  "aiaic.pooled.with_one": "1 और किसान के माल के साथ इकट्ठा किया गया",
  "aiaic.pooled.with": "{n} और किसानों के माल के साथ इकट्ठा किया गया",
  "aiaic.pooled.total": "कुल {q} क्विंटल",
  "aiaic.gplan.title": "समूह बिक्री योजना",
  "aiaic.gplan.intro":
    "AIAIC की टीम आपका माल ({crop}) {n} और किसानों के माल के साथ बेचने की योजना बना रही है ({day} के भाव)।",
  "aiaic.gplan.intro_alone":
    "AIAIC की टीम योजना बना रही है कि आपका माल ({crop}) कहाँ बेचा जाए ({day} के भाव)।",
  "aiaic.gplan.goes": "{q} क्विंटल {mandi} में, प्रति क्विंटल {price}",
  "aiaic.gplan.keep": "आपके {q} क्विंटल से ढुलाई और शुल्क के बाद लगभग {kept} बचेंगे।",
  "aiaic.gplan.not_sent": "आपके {q} क्विंटल योजना की गाड़ियों में नहीं हैं।",
  "aiaic.gplan.note": "यह योजना है, ऑफर नहीं: इसमें भाव तय नहीं होता और कुछ भी बिकता नहीं।",
  "aiaic.gplan.join": "समूह बिक्री में शामिल हों",
  "aiaic.gplan.decline": "इस बार नहीं",
  "aiaic.gplan.you_joined": "आपने शामिल होना चुना। आप जवाब बदल सकते हैं।",
  "aiaic.gplan.you_declined": "आपने इस बार नहीं कहा। आप जवाब बदल सकते हैं।",
  "aiaic.gplan.closed": "यह बिक्री सूची बंद है: जवाब देने को कुछ नहीं है।",
  "aiaic.offer.chip.open": "खुला",
  "aiaic.offer.chip.expired": "अवधि ख़त्म",
  "aiaic.offer.chip.accepted": "स्वीकार किया",
  "aiaic.offer.chip.rejected": "आपने ना कहा",
  "aiaic.offer.chip.withdrawn": "बंद",
  "aiaic.offer.your_price": "आपकी कीमत: {price}",
  "aiaic.offer.open_until": "{day} तक खुला",
  "aiaic.offer.accept": "यह ऑफ़र स्वीकार करें",
  "aiaic.offer.reject": "ना कहें",
  "aiaic.offer.see": "ऑफ़र देखें",
  "aiaic.offer.confirm.title": "यह ऑफ़र स्वीकार करें?",
  "aiaic.offer.confirm.final":
    "आपके हाँ कहते ही बिक्री तय हो जाती है और इस ऐप में वापस नहीं ली जा सकती।",
  "aiaic.offer.confirm.yes": "हाँ, स्वीकार करें",
  "aiaic.offer.reject.confirm": "इस ऑफ़र को ना कहें?",
  "aiaic.offer.reject.yes": "हाँ, ना कहें",
  "aiaic.offer.became_sale": "बिक्री देखें",

  "aiaic.sales.title": "मेरी बिक्री",
  "aiaic.sales.empty":
    "अभी कोई बिक्री तय नहीं हुई। खरीदार का ऑफ़र स्वीकार करने पर बिक्री यहाँ दिखती है।",
  "aiaic.sale.agreed": "{amount} तय",
  "aiaic.sale.ref": "ऑर्डर {ref}",
  "aiaic.sale.open": "बिक्री देखें",
  "aiaic.sale.cancelled": "यह बिक्री रद्द हुई।",
  "aiaic.sale.cancel_reason.buyer_called_off": "खरीदार ने इसे रद्द किया।",
  "aiaic.sale.cancel_reason.sold_elsewhere": "आपने माल कहीं और बेचा।",
  "aiaic.sale.cancel_reason.no_transport": "ढुलाई उपलब्ध नहीं थी।",
  "aiaic.sale.cancel_reason.quality_did_not_match": "गुणवत्ता मेल नहीं खाई।",
  "aiaic.sale.next.buyer_collects": "आगे: खरीदार आपके खेत से माल उठाएगा।",
  "aiaic.sale.next.farmer_delivers": "आगे: आप माल खरीदार के अहाते तक पहुँचाएँगे।",
  "aiaic.sale.next.collection_point": "आगे: आप संग्रह केंद्र पर माल सौंपेंगे।",
  "aiaic.sale.next.as_written": "आगे: खरीदार के अपने शब्दों के अनुसार माल सौंपना।",
  "aiaic.sale.next.delivered": "आगे: खरीदार तक पहुँचाना।",
  "aiaic.sale.next.reconciliation": "आगे: खरीदार के साथ मात्राएँ जाँची जाएँगी।",

  "aiaic.buyer.processor": "प्रसंस्करण करने वाला",
  "aiaic.buyer.wholesaler": "थोक व्यापारी",
  "aiaic.buyer.distributor": "वितरक",
  "aiaic.buyer.reseller": "व्यापारी",
  "aiaic.buyer.retailer": "दुकान",
  "aiaic.buyer.consumer": "खरीदार",
  "aiaic.buyer.named": "खरीदार: {name}",

  "aiaic.terms.buyer_collects": "खरीदार 3 दिन में आपके खेत से माल ले जाएगा",
  "aiaic.terms.farmer_delivers": "माल खरीदार के अहाते तक आपको पहुँचाना है",
  "aiaic.terms.collection_point": "संग्रह केंद्र पर माल दिया जाएगा",
  "aiaic.terms.as_written": "खरीदार की अपनी शर्तें",

  "aiaic.step.agreed": "तय हुआ",
  "aiaic.step.paid": "खरीदार ने भुगतान किया",
  "aiaic.step.handover": "माल सौंपा",
  "aiaic.step.delivered": "पहुँचा",
  "aiaic.step.money": "आपको पैसा",
  "aiaic.step.state.done": "हो गया",
  "aiaic.step.state.now": "अभी",
  "aiaic.step.state.todo": "आगे",
  "aiaic.step.state.stopped": "रुका",
  "aiaic.step.state.told": "बताया गया, AIAIC ने नहीं देखा",
  "aiaic.step.state.unseen": "AIAIC के बाहर, AIAIC ने नहीं देखा",
  "aiaic.step.together": "एक साथ: {a} और {b}।",

  "aiaic.pay.title": "भुगतान",
  "aiaic.pay.no_link": "अभी भुगतान लिंक नहीं: माल सौंपने से पहले खरीदार के साथ भुगतान तय करें।",
  "aiaic.pay.link_being_made":
    "AIAIC अभी खरीदार के लिए भुगतान लिंक बना रहा है। यह पेज उसे थोड़ी देर में दिखाएगा।",
  "aiaic.pay.link_by_aiaic":
    "अभी भुगतान लिंक नहीं: AIAIC इसे खरीदार के लिए बनाता है, और बनते ही यह पेज इसे दिखाएगा।",
  "aiaic.pay.state.not_connected": "अभी भुगतान नहीं",
  "aiaic.pay.state.link_created": "खरीदार को लिंक भेजा: अभी भुगतान नहीं हुआ",
  "aiaic.pay.state.partially_paid": "खरीदार ने कुछ भाग भरा",
  "aiaic.pay.state.paid": "खरीदार ने भुगतान किया (भुगतान कंपनी के अनुसार)",
  "aiaic.pay.state.link_expired": "बिना भुगतान लिंक की अवधि ख़त्म",
  "aiaic.pay.state.link_cancelled": "लिंक रद्द किया गया",
  "aiaic.pay.not_onward":
    "यह लिंक AIAIC के भुगतान खाते में पैसा भरता है, आपके नहीं: यह आपका पैसा आगे नहीं भेजता।",
  "aiaic.pay.refund_owed":
    "खरीदार को {amount} लौटाने बाकी हैं, AIAIC के भुगतान खाते से, आपसे नहीं।",
  "aiaic.pay.refund_part_recorded":
    "AIAIC की टीम ने खरीदार के रिफ़ंड का कुछ हिस्सा दर्ज किया है, जो पेमेंट कंपनी के डैशबोर्ड में {day} को किया गया (टीम का रिकॉर्ड)। बाकी रकम खरीदार को लौटानी बाकी है।",
  "aiaic.pay.refund_recorded":
    "AIAIC की टीम ने खरीदार का पूरा रिफ़ंड दर्ज किया है, जो पेमेंट कंपनी के डैशबोर्ड में {day} को किया गया (टीम का रिकॉर्ड)। खरीदार को और कुछ लौटाना बाकी नहीं है।",

  "aiaic.money.title": "आपका पैसा",
  "aiaic.money.got": "मुझे पैसा मिल गया",
  "aiaic.money.not_yet": "अभी नहीं",
  "aiaic.farmer.money.direct.ask":
    "क्या खरीदार ने आपको पैसा दिया? पहले अपने बैंक का संदेश या UPI ऐप देखें।",
  "aiaic.farmer.money.direct.said_got":
    "आपने बताया कि आपको {day} को {amount} मिले। AIAIC ने यह भुगतान ख़ुद नहीं देखा।",
  "aiaic.farmer.money.direct.said_got_any":
    "आपने बताया कि आपको पैसा मिल गया। AIAIC ने यह भुगतान ख़ुद नहीं देखा।",
  "aiaic.farmer.money.direct.said_not_yet":
    "आपने बताया कि पैसा नहीं आया। यह AIAIC के लोगों की सूची में है।",
  "aiaic.farmer.money.direct.buyer_says":
    "खरीदार कहते हैं कि उन्होंने {amount} दिए। अपने बैंक का संदेश या UPI ऐप देखें।",
  "aiaic.farmer.money.direct.buyer_says_any":
    "खरीदार कहते हैं कि उन्होंने पैसा दिया। अपने बैंक का संदेश या UPI ऐप देखें।",

  "aiaic.payments.title": "भुगतान",
  "aiaic.payments.agreed": "तय",
  "aiaic.payments.paid": "खरीदारों ने भरा",
  "aiaic.payments.sent": "आपको भेजा",
  "aiaic.payments.settled": "आपके बैंक में",
  "aiaic.payments.each": "हर बिक्री",
  "aiaic.payments.empty":
    "अभी कोई बिक्री नहीं। खरीदार का ऑफ़र स्वीकार करने पर उस बिक्री का पैसा यहाँ दिखता है।",
  "aiaic.payments.source":
    "भरा और बैंक में: सिर्फ़ भुगतान कंपनी के कहने पर। भेजा: AIAIC का आपको भेजा पैसा, या AIAIC की टीम का दर्ज किया बैंक ट्रांसफ़र।",

  "aiaic.storage.title": "भंडारण करें या अभी बेचें: पास के गोदाम",
  "aiaic.storage.km": "{km} किमी",
  "aiaic.storage.net": "भंडारण, नुकसान और ढुलाई के बाद",
  "aiaic.storage.details": "हर गोदाम, यह कैसे चुना गया, स्रोत",
  "aiaic.storage.map": "नक्शे पर गोदाम",
  "aiaic.glance.title": "आपका जवाब एक नज़र में",
  "aiaic.glance.sell_at": "यहाँ बेचें",
  "aiaic.glance.store_at": "भंडारण की जगह",
  "aiaic.glance.trip": "ढुलाई प्रति क्विंटल {range} ({q} क्विंटल)",
  "aiaic.glance.no_sell": "इस जवाब में कोई मंडी नहीं चुनी गई",
  "aiaic.glance.no_store": "AIAIC से अभी भंडारण का जवाब नहीं",
  "aiaic.taluka.failed": "तालुकों की सूची पढ़ी नहीं जा सकी: पूरा ज़िला माना गया है।",
  "aiaic.refused.crop_required": "पहले फ़सल चुनें।",
  "aiaic.refused.quantity_out_of_range": "0 से ज़्यादा और 100,000 क्विंटल तक की संख्या दें।",
  "aiaic.store.title": "रखें या अभी बेचें",
  "aiaic.store.home": "रखें या अभी बेचें?",
  "aiaic.store.home_tip": "महीने के अनुसार भाव, पास के गोदाम, बर्बादी और शीतगृह",

  // HER GUIDED HOME, `/today` (Crowe EOD, 16 Nov 2026): DRAFTS for a native reader; the lane and waiting words are AIAIC's
  // website's own Hindi (`trade.lane.*`)
  "aiaic.today.title": "आज आप क्या करना चाहेंगे?",
  "aiaic.today.entry_tip": "बेचना, आपके सौदे, आपका पैसा और मदद",
  "aiaic.today.guest":
    "अपने सौदे यहाँ देखने के लिए साइन इन करें। मेहमान के रूप में इस ऐप में बिक्री सिर्फ़ अभ्यास है।",
  "aiaic.today.mine.title": "आपके सौदे और माल, अभी की स्थिति",
  "aiaic.today.mine.empty": "अभी आपके लिए कुछ भी रुका नहीं है।",
  "aiaic.today.mine.more": "सब कुछ ऑर्डर और ऑफ़र में देखें",
  "aiaic.today.problem.kept": "नीचे के विकल्प खुलते हैं, और कोई व्यक्ति मदद कर सकता है।",
  "aiaic.today.problem.person": "किसी व्यक्ति से पूछें",
  "aiaic.today.needs_you": "आपकी ज़रूरत है",
  "aiaic.today.offer.title": "खरीदार ने ऑफ़र दिया",
  "aiaic.today.offer.line": "{crop} {qty}, क्विंटल पर {price}: कुल {total}",
  "aiaic.today.offer.answer": "ऑफ़र का जवाब दें",
  "aiaic.today.lot.title": "बिक्री के लिए रखा: खरीदारों का इंतज़ार",
  "aiaic.today.lot.line": "{crop} {qty}, आपका भाव क्विंटल पर {price}",
  "aiaic.today.lot.line_no_price": "{crop} {qty}",
  "aiaic.today.lot.see": "माल देखें",
  "aiaic.today.sale.title": "बिक्री: {crop} {qty}",
  "aiaic.today.sale.group": "समूह बिक्री का हिस्सा: इसके अपने कदम बिक्री के पेज पर हैं।",
  "aiaic.today.progress.now": "{total} में से चरण {n}: {step}",
  "aiaic.today.progress.beside": "{total} में से चरण {n}: {step}। साथ ही, चरण {m}: {also}।",
  "aiaic.today.progress.all_done": "सभी {total} चरण पूरे",
  "aiaic.today.progress.step.agreed": "बिक्री तय करना",
  "aiaic.today.progress.step.paid": "खरीदार का भुगतान",
  "aiaic.today.progress.step.handover": "आपका माल सौंपना",
  "aiaic.today.progress.step.delivered": "खरीदार तक पहुँचाना",
  "aiaic.today.progress.step.money": "आपका पैसा",
  "aiaic.today.state.order": "ऑर्डर",
  "aiaic.today.state.payment": "खरीदार का भुगतान",
  "aiaic.today.state.delivery": "पहुँचाना",
  "aiaic.today.state.money": "आपका पैसा",
  "aiaic.today.lane.called_off": "रद्द",
  "aiaic.today.lane.disputed": "समस्या बताई गई",
  "aiaic.today.lane.reconciled": "मात्राएँ जाँची गईं",
  "aiaic.today.lane.delivered": "पहुँच गया",
  "aiaic.today.lane.on_the_way": "रास्ते में",
  "aiaic.today.lane.being_readied": "तैयार हो रहा है",
  "aiaic.today.lane.agreed": "तय",
  "aiaic.today.lane.since": "{day} से",
  "aiaic.today.waiting.farmer": "आपका इंतज़ार",
  "aiaic.today.waiting.buyer": "खरीदार का इंतज़ार",
  "aiaic.today.waiting.team": "AIAIC की टीम का इंतज़ार",
  "aiaic.today.waiting.partner_aggregator": "एकत्रीकरण करने वाले का इंतज़ार",
  "aiaic.today.waiting.partner_processor": "प्रसंस्करण करने वाले का इंतज़ार",
  "aiaic.today.waiting.partner_warehouse": "गोदाम का इंतज़ार",
  "aiaic.today.waiting.partner_transporter": "परिवहनकर्ता का इंतज़ार",
  "aiaic.today.waiting.partner_adhtiya": "आढ़तिया का इंतज़ार",
  "aiaic.today.delivery.none": "कोई कदम दर्ज नहीं",
  "aiaic.today.stage.aggregation": "संग्रह केंद्र पर इकट्ठा किया",
  "aiaic.today.stage.quality_grading": "जाँच और श्रेणी तय",
  "aiaic.today.stage.storage": "गोदाम में",
  "aiaic.today.stage.processing": "प्रसंस्करण हुआ",
  "aiaic.today.stage.pickup": "माल उठाया गया",
  "aiaic.today.stage.in_transit": "रास्ते में",
  "aiaic.today.stage.delivered": "पहुँच गया",
  "aiaic.today.stage.delivery_exception": "समस्या बताई गई",
  "aiaic.today.stage.reconciliation": "मात्राएँ जाँची गईं",
  "aiaic.today.stage.other": "दूसरा कदम",
  "aiaic.today.step.done": "हो गया",
  "aiaic.today.step.pending": "चल रहा है",
  "aiaic.today.step.failed": "नहीं हो पाया",
  "aiaic.today.step.corrected": "गलती से दर्ज, AIAIC की टीम ने सुधारा",
  "aiaic.today.step.other": "AIAIC के दर्ज किए अनुसार",
  "aiaic.today.step.practice": "अभ्यास का कदम",
  "aiaic.today.known.provider_reference": "सेवा देने वाले के संदर्भ नंबर से",
  "aiaic.today.known.document_reference": "दस्तावेज़ के नंबर से",
  "aiaic.today.known.operator_observed": "AIAIC की टीम ने देखा",
  "aiaic.today.known.partner_observed": "साझेदार ने दर्ज किया",
  "aiaic.today.known.buyer_confirmed": "खरीदार ने खुद बताया",
  "aiaic.today.money.reached": "आपके बैंक में (भुगतान कंपनी के अनुसार)",
  "aiaic.today.money.sent": "आपको भेजा गया: आपके बैंक की ओर जा रहा है",
  "aiaic.today.money.held": "AIAIC के पास आपका पैसा है",
  "aiaic.today.money.buyer_paid": "खरीदार ने भुगतान किया",
  "aiaic.today.money.not_paid": "खरीदार ने भुगतान नहीं किया",
  "aiaic.today.money.stopped": "इस बिक्री पर पैसा नहीं चलता",
  "aiaic.today.money.refund_owed":
    "खरीदार के भुगतान के बाद बिक्री रद्द हुई: {amount} खरीदार को वापस जाते हैं, AIAIC के भुगतान खाते से, आपसे नहीं",
  "aiaic.today.money.refund_recorded":
    "खरीदार के भुगतान के बाद बिक्री रद्द हुई: AIAIC की टीम ने {day} को खरीदार का रिफ़ंड दर्ज किया",
  "aiaic.today.money.smaller_send":
    "आपको भेजा गया, AIAIC की टीम के रिकॉर्ड के अनुसार: {day} को {rs}",
  "aiaic.today.money.gross": "तय कीमत: {amount}",
  "aiaic.today.money.transport": "परिवहन: इस बिक्री के लिए AIAIC के आँकड़ों में नहीं",
  "aiaic.today.money.none_due": "इस बिक्री से आपको कुछ नहीं मिलना है: यह रद्द हो गई।",
  "aiaic.today.money.to_her_estimate": "आपको: {amount} (आपके बैंक में पहुँचने तक अनुमान)",
  "aiaic.today.money.to_her_confirmed": "आपके बैंक में पहुँचा: {amount}",
  "aiaic.today.money.more": "पैसे का ब्योरा",
  "aiaic.today.choose.title": "क्या करना है, चुनें",
  "aiaic.today.card.sell_tip": "खरीदारों के लिए अपनी फ़सल दर्ज करें",
  "aiaic.today.card.sell_crop_tip": "{crop} से शुरुआत: आप इसे बदल सकते हैं",
  "aiaic.today.card.orders": "ऑफ़र और मेरी बिक्री",
  "aiaic.today.card.orders_tip": "खरीदार को जवाब दें, और हर बिक्री के कदम देखें",
  "aiaic.today.card.price": "आज का भाव और कहाँ बेचें",
  "aiaic.today.card.price_tip": "मंडियों के असली भावों से AIAIC का सुझाव",
  "aiaic.today.card.price_kept": "आपकी सहेजी गई फ़सल और ज़िले के लिए",
  "aiaic.today.card.price_note":
    "यह एक प्रदर्शन है, कृषि वैज्ञानिकों ने इसे नहीं जाँचा: चर्चा के लिए सुझाव, कभी आदेश नहीं।",
  "aiaic.today.card.money": "मेरा पैसा",
  "aiaic.today.card.money_tip":
    "खरीदारों ने क्या भरा, AIAIC के पास आपका क्या है, आपके बैंक में क्या पहुँचा",
  "aiaic.today.card.help": "मदद और कोई व्यक्ति",
  "aiaic.today.card.help_tip": "अपना सवाल AIAIC की टीम से पूछें",
  "aiaic.today.person.title": "किसी व्यक्ति से बात करें",
  "aiaic.today.person.team": "AIAIC की टीम से पूछें",
  "aiaic.today.person.contact": "AIAIC का फ़ोन और ई-मेल",
  "aiaic.today.resume.sell_crop": "आपने यहाँ {crop} बेचना शुरू किया था।",
  "aiaic.today.resume.sell": "आपने यहाँ बिक्री शुरू की थी।",
  "aiaic.today.resume.go": "आगे बढ़ें",
  "aiaic.today.resume.drop": "अभी नहीं",
  "aiaic.today.sale.ref": "{day} की बिक्री, संदर्भ",
  "aiaic.today.resume.kept": "इस फ़ोन पर रखा गया: {answers}।",
  "aiaic.store.open": "भंडारण का पूरा उत्तर देखें",
  "aiaic.store.step.list": "इस पेज के चरण",
  "aiaic.store.step.of": "{total} में से चरण {n}:",
  "aiaic.store.step.where": "कहाँ",
  "aiaic.store.step.crop": "फ़सल",
  "aiaic.store.step.how_much": "कितना",
  "aiaic.store.step.answer": "उत्तर",
  "aiaic.store.step.change": "बदलें",
  "aiaic.store.step.change_named": "बदलें: {step}",
  "aiaic.store.step.next": "आगे",
  "aiaic.store.step.settling": "आपकी जगह और फ़सल पढ़ी जा रही है…",
  "aiaic.store.where.other": "दूसरा ज़िला",
  "aiaic.store.where.chosen": "चुना गया ज़िला:",
  "aiaic.store.where.reading": "ज़िले पढ़े जा रहे हैं…",
  "aiaic.store.where.failed": "ज़िलों की सूची पढ़ी नहीं जा सकी।",
  "aiaic.store.where.empty": "इस राज्य के कोई ज़िले हमारे पास नहीं हैं।",
  "aiaic.store.crop.hint": "चुनते ही अगला चरण खुलता है।",
  "aiaic.store.crop.reading": "इस ज़िले की फ़सलें पढ़ी जा रही हैं…",
  "aiaic.store.crop.failed": "फ़सलों की सूची पढ़ी नहीं जा सकी।",
  "aiaic.store.crop.empty": "इस ज़िले की कोई फ़सल हमारे पास नहीं है।",
  "aiaic.store.crop.not_grown":
    "इस ज़िले में किसी फ़सल के उगाए जाने का रिकॉर्ड नहीं है: ये फ़सलें इस ज़िले के लिए हमारे पास हैं।",
  "aiaic.store.crop.more": "और फ़सलें ({n})",
  "aiaic.store.crop.less": "कम फ़सलें",
  "aiaic.store.qty.label": "कितने क्विंटल?",
  "aiaic.store.qty.other": "अन्य",
  "aiaic.store.qty.other_label": "क्विंटल",
  "aiaic.store.qty.use": "यह मात्रा इस्तेमाल करें",
  "aiaic.store.qty.range": "0 से ज़्यादा और 100,000 क्विंटल तक की संख्या दें।",
  "aiaic.store.qty.skip": "छोड़ें: उदाहरण इस्तेमाल करें",
  "aiaic.store.qty.example": "{q}, उदाहरण",
  "aiaic.store.qty.example_plain": "उदाहरण की मात्रा",
  // WHERE TO SELL (push 5, 24 Dec 2026): machine drafts for a native reader (D10).
  "aiaic.sellwhere.title": "कहाँ बेचें",
  "aiaic.sellwhere.purpose":
    "फेरे के बाद आपके हाथ में सबसे ज़्यादा छोड़ने वाली मंडी, आसपास के उस दिन के भाव और उसके कारण।",
  "aiaic.sellwhere.home_tip": "फेरे के बाद कौन सी मंडी आपके हाथ में सबसे ज़्यादा छोड़ती है",
  "aiaic.sellwhere.link": "कहाँ बेचें? मंडियों की तुलना करें",
  "aiaic.sellwhere.steps": "कहाँ बेचें के चरण",
  "aiaic.sellwhere.loading": "AIAIC से पूछ रहे हैं कि कहाँ बेचें…",
  "aiaic.sellwhere.failed": "कहाँ बेचें का जवाब नहीं मिल सका।",
  "aiaic.sellwhere.empty": "इस फ़सल और ज़िले के लिए AIAIC ने दिखाने लायक कुछ नहीं भेजा।",
  "aiaic.sellwhere.no_list": "इस बार AIAIC मंडियों की सूची नहीं बना सका; ऊपर का जवाब कायम है।",
  "aiaic.sellwhere.board.title": "{crop}: आज कहाँ बेचें",
  "aiaic.sellwhere.board.title_plain": "आज कहाँ बेचें",
  "aiaic.sellwhere.board.price": "वहाँ {price} प्रति क्विंटल, आपके खर्च से पहले",
  "aiaic.sellwhere.board.keep":
    "हमारे अनुमान से फेरे के बाद लगभग {keep} प्रति क्विंटल हाथ में बचते हैं",
  "aiaic.sellwhere.board.keep_none": "हमारे अनुमान से फेरे के बाद हाथ में कुछ नहीं बचता",
  "aiaic.sellwhere.board.list": "मेरी फ़सल बिक्री के लिए दर्ज करें",
  "aiaic.sellwhere.board.store": "इसके बजाय रखना है? भंडारण का जवाब देखें",
  "aiaic.sellwhere.chart.title": "{day} के भाव",
  "aiaic.sellwhere.chart.axis": "प्रति क्विंटल भाव, ₹0 से",
  "aiaic.sellwhere.chart.role.highest": "सबसे ऊँचा भाव",
  "aiaic.sellwhere.chart.role.nearby": "आसपास की",
  "aiaic.sellwhere.chart.role.best": "हाथ में सबसे ज़्यादा छोड़ती है",
  "aiaic.sellwhere.chart.role.lowest": "सबसे कम भाव",
  "aiaic.sellwhere.chart.beyond": "आपकी {km} किमी सीमा से आगे",
  "aiaic.sellwhere.chart.km": "{km} किमी",
  "aiaic.sellwhere.chart.key.best": "फेरे के बाद हाथ में सबसे ज़्यादा",
  "aiaic.sellwhere.chart.key.other": "उस दिन के दूसरे भाव",
  "aiaic.sellwhere.chart.key.beyond": "आपकी सीमा से आगे",
  "aiaic.sellwhere.chart.table": "सभी आँकड़े तालिका में",
  "aiaic.sellwhere.chart.col.mandi": "मंडी",
  "aiaic.sellwhere.chart.col.price": "प्रति क्विंटल भाव",
  "aiaic.sellwhere.chart.col.day": "दिन",
  "aiaic.sellwhere.list.title": "फेरे लायक मंडियाँ",
  "aiaic.sellwhere.row.price": "भाव",
  "aiaic.sellwhere.row.trip": "फेरा",
  "aiaic.sellwhere.row.keep": "हाथ में बचते",
  "aiaic.sellwhere.row.keep_nothing": "कुछ नहीं",
  "aiaic.sellwhere.row.keep_nothing_line": "फेरे के बाद कुछ नहीं बचता",
  "aiaic.sellwhere.row.no_trip": "अनुमान नहीं",
  "aiaic.sellwhere.row.no_trip.mandi_not_placed": "जगह पता नहीं",
  "aiaic.sellwhere.row.no_trip.too_near_to_measure": "नापने के लिए बहुत पास",
  "aiaic.sellwhere.km.districts": "ज़िला केंद्रों के बीच {km} किमी",
  "aiaic.sellwhere.km.own_district": "आपके ज़िले में",
  "aiaic.sellwhere.row.tag.nearest": "सबसे नज़दीकी",
  "aiaic.sellwhere.row.tag.choice": "AIAIC का जवाब",
  "aiaic.sellwhere.row.tag.best": "हाथ में सबसे ज़्यादा",
  "aiaic.sellwhere.held.below_cut_off": "हाथ में कम बचता है",
  "aiaic.sellwhere.held.beyond_limit": "सीमा से आगे",
  "aiaic.sellwhere.held.other_day": "उस दिन भाव नहीं",
  "aiaic.sellwhere.held.other_variety": "उस दिन दूसरी किस्म",
  "aiaic.sellwhere.trade.title": "क्या लंबा फेरा फ़ायदेमंद है?",
  "aiaic.sellwhere.trip_note":
    "ऊपर की सूची बताती है कि वह कहाँ से नापती है; यह कार्ड आपके दिए तालुके या जगह से फेरा नापता है, इसलिए दोनों के आँकड़े अलग हो सकते हैं।",
  "aiaic.sellwhere.details": "विवरण: AIAIC के कारण, स्रोत और सीमाएँ",
  "aiaic.sellwhere.none.title": "आपकी सीमा में तुलना के लिए कोई मंडी नहीं",
  "aiaic.sellwhere.none.nearest_title": "भाव बताने वाली सबसे नज़दीकी मंडियाँ",
  "aiaic.sellwhere.none.price_day": "{day} को {price} प्रति क्विंटल, आपके खर्च से पहले",
  "aiaic.sellwhere.none.wider": "{km} किमी तक की मंडियों की तुलना करें",
  "aiaic.sellwhere.none.wider_note":
    "लंबे फेरे का खर्च ज़्यादा होता है: उसके बाद आपके हाथ में क्या बचता है, यह जवाब बताता है।",
  "aiaic.sellwhere.limit.chosen":
    "आपकी पसंद के अनुसार {km} किमी तक की मंडियों की तुलना की गई; सामान्य सीमा {usual} किमी है।",
  "aiaic.sellwhere.limit.back": "फिर से {km} किमी",
  // THE STEP KIT'S OWN WORDS (R2-3 lane A): DRAFTS for a native reader, the hidden ones (Error:, done, now, not yet)
  // included; the same words as the website's kit (aiaic-frontend/src/i18n/kit.js), with the storage page's colon.
  "aiaic.kit.restarted":
    "पहले के उत्तर यहाँ नहीं रखे गए थे, इसलिए यह उस पहले चरण से शुरू होता है जिसे उत्तर चाहिए।",
  "aiaic.kit.step_of": "{total} में से चरण {n}:",
  "aiaic.kit.n_of": "{total} में से {n}",
  "aiaic.kit.state.open": "अभी",
  "aiaic.kit.state.done": "हो गया",
  "aiaic.kit.state.todo": "अभी नहीं",
  "aiaic.kit.state.again": "फिर से जाँचें",
  "aiaic.kit.change": "बदलें",
  "aiaic.kit.change_named": "बदलें: {step}",
  "aiaic.kit.check_again": "इससे पहले का एक उत्तर बदला है: यह चरण फिर से जाँचें।",
  "aiaic.kit.continue": "आगे बढ़ें",
  "aiaic.kit.choose": "चुनें…",
  "aiaic.kit.choose_one": "आगे बढ़ने के लिए सूची से एक चुनें।",
  "aiaic.kit.error_prefix": "त्रुटि:",
  "aiaic.kit.sending": "भेज रहे हैं…",
  "aiaic.kit.try_again_named": "फिर से कोशिश करें: {action}",
  "aiaic.kit.done_on": "हो गया: {day} को दर्ज किया गया",
  "aiaic.kit.done": "हो गया",
  "aiaic.kit.next_title": "आगे क्या होता है:",
  "aiaic.kit.title.fixed": "{question} ({total} में से {n}) - {flow} - {app}",
  "aiaic.kit.title.open": "{question} - {flow} - {app}",
  "aiaic.store.tone.good": "अच्छा संकेत",
  "aiaic.store.tone.warn": "सावधान रहें",
  "aiaic.store.plan_loading": "उत्तर पढ़ा जा रहा है…",
  "aiaic.store.plan_failed": "भंडारण का उत्तर पढ़ा नहीं जा सका।",
  "aiaic.store.plan_empty": "इस जगह और फ़सल के लिए AIAIC से दिखाने लायक कुछ नहीं आया।",
  "aiaic.store.advice_link": "इसके बजाय मेरी भंडारण सलाह देखें",
  "aiaic.store.review_note": "यह अनुवाद अभी किसी हिंदी भाषी विशेषज्ञ द्वारा जाँचा नहीं गया है।",
  "aiaic.store.details": "विवरण: हर गोदाम, यह कैसे चुना गया, स्रोत",
  "aiaic.store.map_chosen": "चुना गया गोदाम",
  "aiaic.store.map_none": "इनमें से किसी गोदाम की जगह नक्शे पर नहीं है।",
  "aiaic.store.wastage.title": "बर्बादी और ख़राबी",
  "aiaic.store.wastage.published": "संस्थानों ने क्या प्रकाशित किया है",
  "aiaic.store.cold.title": "पास के शीतगृह",
  "aiaic.store.chart.title": "भाव: महीने के अनुसार और वर्ष के अनुसार",
  "aiaic.store.chart.view": "भाव दिखाएँ",
  "aiaic.store.chart.tap": "महीने पर टैप करके उसके आँकड़े देखें",
  "aiaic.store.chart.months": "महीने",
  "aiaic.store.chart.years": "वर्ष",
  "aiaic.store.chart.usual": "सामान्य भाव",
  "aiaic.store.chart.band": "दैनिक भावों का बीच का आधा हिस्सा",
  "aiaic.store.chart.best": "आमतौर पर सबसे ऊँचा",
  "aiaic.store.chart.lowest": "आमतौर पर सबसे नीचा",
  "aiaic.store.chart.now": "ताज़ा भाव, {day}",
  "aiaic.store.chart.average": "वर्ष का औसत",
  "aiaic.store.chart.range": "सबसे नीचे महीने से सबसे ऊँचे महीने तक",
  "aiaic.store.chart.partial": "* वर्ष का कुछ हिस्सा: रिकॉर्ड वर्ष के अंत तक नहीं पहुँचते",
  "aiaic.store.chart.partial_row": "वर्ष का कुछ हिस्सा",
  "aiaic.store.chart.alt_months": "चार्ट: हर महीने का सामान्य भाव और उसकी बीच की सीमा।",
  "aiaic.store.chart.alt_years":
    "चार्ट: हर वर्ष का औसत भाव, उसके सबसे नीचे और सबसे ऊँचे महीने के साथ।",
  "aiaic.store.chart.table": "आँकड़े तालिका में",
  "aiaic.store.chart.month": "महीना",
  "aiaic.store.chart.year": "वर्ष",
  "aiaic.store.chart.low": "नीचा",
  "aiaic.store.chart.high": "ऊँचा",
  "aiaic.store.chart.highest_month": "सबसे ऊँचा महीना",
  "aiaic.store.chart.lowest_month": "सबसे नीचा महीना",
  "aiaic.store.chart.none": "इस फ़सल के यहाँ के पुराने भाव हमारे पास नहीं हैं।",
  "aiaic.store.chart.none_months": "इस फ़सल के यहाँ के महीने-वार भाव हमारे पास नहीं हैं।",
  "aiaic.store.chart.none_years": "इस फ़सल के यहाँ के वर्ष-वार भाव हमारे पास नहीं हैं।",
  "aiaic.transport.title": "ढुलाई का खर्च",
  "aiaic.transport.from": "कहाँ से",
  "aiaic.transport.to": "किस मंडी तक",
  "aiaic.transport.weight": "वज़न",
  "aiaic.transport.goods": "माल",
  "aiaic.transport.km": "{km} किमी",
  "aiaic.transport.road": "सड़क",
  "aiaic.transport.estimate": "अंदाज़ा",
  "aiaic.transport.fare": "अंदाज़न भाड़ा",
  "aiaic.transport.per_q": "{range} प्रति क्विंटल",
  "aiaic.transport.trips": "{n} फेरे",
  "aiaic.transport.capacity": "{q} क्विंटल तक",
  "aiaic.transport.sources": "दरें: {sources}",
  "aiaic.transport.undated": "तारीख़ नहीं",
  "aiaic.transport.route_type": "रास्ता {route}: ×{factor}, एक मान्यता",
  "aiaic.transport.route_type.unknown":
    "रास्ते का प्रकार मालूम नहीं: ×{low} से ×{high}, एक मान्यता",
  "aiaic.transport.route.urban_urban": "शहर से शहर",
  "aiaic.transport.route.rural_urban": "गाँव से शहर",
  "aiaic.transport.route.rural_rural": "गाँव से गाँव",
  "aiaic.transport.more": "यह अंदाज़ा कैसे निकला",
  "aiaic.transport.info_only": "सिर्फ़ जानकारी: यह भाव-पत्र नहीं, बुकिंग नहीं।",
  "aiaic.transport.loading": "खर्च निकाल रहे हैं…",
  "aiaic.transport.choose_mandi": "मंडी चुनें",
  "aiaic.transport.choose_district": "अपना ज़िला चुनें",
  "aiaic.transport.mandi_in_district": "{mandi} ({district} ज़िला)",
  "aiaic.transport.source.official": "MSRTC का भाड़ा-पत्र ({day})",
  "aiaic.transport.map": "यात्रा का नक्शा",
  "aiaic.routemap.title": "स्थानों का नक्शा",
  "aiaic.routemap.loading": "नक्शा खुल रहा है…",
  "aiaic.routemap.unavailable": "नक्शा नहीं खुला। स्थान:",
  "aiaic.routemap.km_road": "सड़क से {km} कि.मी.",
  "aiaic.routemap.km_estimate": "लगभग {km} कि.मी. (अनुमान)",
  "aiaic.transport.note.from_district_centre": "आपके खेत से नहीं, आपके ज़िले के बीच से नापा गया।",
  "aiaic.transport.note.to_mandi_town": "मंडी के कस्बे तक नापा गया।",
  "aiaic.transport.note.from_taluka_town": "{taluka} के मुख्य कस्बे से मापा गया, आपके खेत से नहीं।",
  "aiaic.transport.note.from_taluka_area": "{taluka} तालुका के बीच से मापा गया, आपके खेत से नहीं।",
  "aiaic.transport.note.taluka_not_placed":
    "{taluka} का कस्बा तय नहीं हो सका: ज़िले के बीच से मापा गया।",
  "aiaic.transport.note.near_taluka_town":
    "मंडी आपके तालुका के शुरुआती स्थान के पास है: आपके खेत से सफ़र लंबा हो सकता है।",
  "aiaic.transport.note.near_taluka_town_warehouse":
    "गोदाम आपके तालुका के शुरुआती स्थान के पास है: आपके खेत से सफ़र लंबा हो सकता है।",
  "aiaic.transport.note.loading_not_counted":
    "चढ़ाई और उतराई इन आँकड़ों में नहीं है (नीचे दिए पन्ने के अनुसार प्रति ट्रक ₹500 से 2,000)।",
  "aiaic.transport.note.season_not_counted":
    "बारिश और त्योहारों के हफ़्तों में सफ़र 20-30% महँगा हो सकता है (नीचे दिए पन्ने के अनुसार); जोड़ा नहीं गया।",
  "aiaic.transport.note.shared_needs_others":
    "साझा गाड़ी का खर्च इतना तभी होता है जब दूसरों का माल आपके माल के साथ जाए: समूह बिक्री या AIAIC का संग्रह ऐसा करवाता है।",
  "aiaic.transport.note.source": "स्रोत:",
  "aiaic.transport.note.to_mandi_area": "मंडी जिस इलाके के नाम पर है उसके बीच तक नापा गया।",
  "aiaic.transport.note.to_district_centre":
    "इस मंडी की अपनी जगह मालूम नहीं: उसके ज़िले के बीच तक नापा गया।",
  "aiaic.transport.note.distance_road": "सड़क की दूरी Geoapify से।",
  "aiaic.transport.note.distance_estimate": "सीधी रेखा ×1.3: एक अंदाज़ा।",
  "aiaic.transport.note.near_district_centre":
    "मंडी आपके ज़िले के बीच के पास है: आपके खेत से सफ़र ज़्यादा लंबा हो सकता है।",
  "aiaic.transport.note.approximate_centre": "यहाँ इस्तेमाल हुआ ज़िले का बीच अंदाज़न है।",
  "aiaic.transport.note.rates_averaged":
    "प्रति किमी: {n} छपे हुए भाड़ा-पत्रों में से बीच का भाड़ा (लंबे फेरे), कोई तय भाव नहीं।",
  "aiaic.transport.note.short_trip_band":
    "{up_to_km} किमी तक के फेरों का प्रति किमी खर्च ज़्यादा: ×{factor}।",
  "aiaic.transport.note.route_type_assumption": "रास्ते का प्रकार: ×{factor}, एक मान्यता।",
  "aiaic.transport.note.route_type_unknown_end":
    "एक छोर पर जगह का प्रकार मालूम नहीं: ×{low} से ×{high}।",
  "aiaic.transport.note.route_type_not_applied": "MSRTC का भाड़ा-पत्र हर सड़क पर एक जैसा है।",
  "aiaic.transport.note.official_rate_dated":
    "MSRTC का सरकारी भाड़ा-पत्र, यह अभी का है इसकी पुष्टि नहीं।",
  "aiaic.transport.note.rate_beyond_printed_band":
    "{up_to} किमी के आगे दर छपी नहीं: वहाँ ₹{rate} प्रति किमी लिया गया।",
  "aiaic.transport.note.return_in_high": "ऊपरी आँकड़ा: वापसी के फेरे का भाड़ा भी जोड़ा।",
  "aiaic.transport.note.minimum_per_trip_applied": "एक फेरे का न्यूनतम खर्च लागू।",
  "aiaic.transport.note.several_trips": "इस मात्रा के लिए {trips} फेरे।",
  "aiaic.transport.note.tolls_mixed": "कुछ स्रोतों की दरों में टोल शामिल है, कुछ में नहीं।",

  // 30 Oct 2026: her group sale step by step, why an offer closed, her sale's news
  "aiaic.gs.title": "आपकी समूह बिक्री, कदम दर कदम",
  "aiaic.gs.now": "अभी",
  "aiaic.gs.all_done": "सभी कदम पूरे",
  "aiaic.gs.said_no_end": "अब और कुछ नहीं करना है",
  "aiaic.gs.state.none": "आपकी बिक्री का हिस्सा नहीं",
  "aiaic.gs.step.invited": "न्योता",
  "aiaic.gs.step.answered": "आपका जवाब",
  "aiaic.gs.step.finalized": "समूह का फ़ैसला",
  "aiaic.gs.step.collection": "संग्रह",
  "aiaic.gs.step.paid": "आपका पैसा",
  "aiaic.gs.price": "खरीदार का भाव",
  "aiaic.gs.amount": "आपके लॉट के लिए {amount}",
  "aiaic.gs.mandi_short": "आपके ज़िले का मंडी भाव: {price} ({day}, {source})",
  "aiaic.gs.mandi_age": "{n} दिन पुराना",
  "aiaic.gs.mandi_age.one": "1 दिन पुराना",
  "aiaic.gs.trip_not_in_price": "संग्रह स्थल तक लॉट लाने का आपका खर्च खरीदार के दाम में नहीं है।",
  "aiaic.gs.gathered": "{target} में से {joined} ({pct}%)",
  "aiaic.gs.farmers": "{n} किसानों से · अभी चाहिए: {left}",
  "aiaic.gs.farmers.one": "1 किसान से · अभी चाहिए: {left}",
  "aiaic.gs.joined_title": "खरीदार के लिए जुड़ा",
  "aiaic.gs.left_short": "अभी चाहिए: {left}",
  "aiaic.gs.invited.until": "न्योता: {day} तक जवाब दें।",
  "aiaic.gs.invited.more_time": "और समय दिया गया: {day} तक जवाब दें।",
  "aiaic.gs.invited.done": "आपके लॉट के लिए खरीदार का ऑफ़र।",
  "aiaic.gs.answered.yes": "आपने हाँ कहा: समूह में {qty}।",
  "aiaic.gs.answered.no": "आपने मना किया। कुछ नहीं बिका; आपका लॉट आपका ही है।",
  "aiaic.gs.answered.expired":
    "जवाब देने का आखिरी दिन, {day}, बीत गया। AIAIC की टीम और समय दे सकती है।",
  "aiaic.gs.answered.waiting_until": "{day} तक स्वीकार करें या मना करें।",
  "aiaic.gs.answered.waiting": "स्वीकार करें या मना करें।",
  "aiaic.gs.answered.more_time": "और समय दिया गया: {day} तक स्वीकार करें या मना करें।",
  "aiaic.gs.finalized.done":
    "समूह तय हुआ: खरीदार को चाहिए {target} में से {joined} जुड़ा · किसान: {farmers}।",
  "aiaic.gs.finalized.called_off": "समूह बिक्री रद्द हुई। आपके लॉट से कुछ नहीं बिका।",
  "aiaic.gs.finalized.called_off_yours":
    "समूह बिक्री रद्द हुई। आपकी अपनी बिक्री तय के अनुसार बनी रहती है, अपने कदमों और भुगतान के साथ।",
  "aiaic.gs.called_off": "आपकी बिक्री रद्द हुई। {reason}",
  "aiaic.gs.called_off_plain": "आपकी बिक्री रद्द हुई।",
  "aiaic.gs.called_off_group": "समूह बिक्री रद्द हुई, और आपकी बिक्री भी। {reason}",
  "aiaic.gs.called_off_group_plain": "समूह बिक्री रद्द हुई, और आपकी बिक्री भी।",
  "aiaic.gs.finalized.waiting":
    "किसान अभी जुड़ रहे हैं: अब तक {target} में से {joined}। जवाब आने पर AIAIC की टीम फ़ैसला करती है: तय करना, और समय, और किसान या रद्द करना। आपकी अपनी बिक्री हर हाल में बनी रहती है।",
  "aiaic.gs.finalized.todo":
    "अब तक {target} में से {joined} जुड़ा। जवाब आने पर AIAIC की टीम फ़ैसला करती है: तय करना, और समय, और किसान या रद्द करना।",
  "aiaic.gs.collection.plan": "{place}, {district} में {day} को माल देना है।",
  "aiaic.gs.collection.plan_no_day": "{place}, {district} में माल देना है; दिन अभी तय नहीं।",
  "aiaic.gs.collection.bring": "अपना लॉट {day} को {place}, {district} लाएँ।",
  "aiaic.gs.collection.bring_no_day": "अपना लॉट {place}, {district} लाएँ: दिन AIAIC की टीम बताएगी।",
  "aiaic.gs.collection.done": "{place} में संग्रह हुआ।",
  "aiaic.gs.collection.done_qty": "{place} में संग्रह हुआ: {qty} तौला गया।",
  "aiaic.gs.collection.handed_over": "माल सौंपा गया।",
  "aiaic.gs.collection.not_now": "संग्रह नहीं: यह बिक्री रद्द हुई।",
  "aiaic.gs.collection.not_done":
    "संग्रह नहीं हुआ, ऐसा दर्ज है: मदद पन्ने पर AIAIC की टीम से पूछें।",
  "aiaic.gs.paid.reached": "आपका पैसा आपके बैंक में पहुँचा।",
  "aiaic.gs.paid.cancelled": "भुगतान नहीं: यह बिक्री रद्द हुई।",
  "aiaic.gs.paid.sent": "AIAIC आपके पैसे भेज रहा है।",
  "aiaic.gs.paid.buyer_paid": "खरीदार ने भुगतान किया।",
  "aiaic.gs.paid.waiting": "खरीदार के भुगतान का इंतज़ार।",
  "aiaic.gs.accept": "हाँ, {qty} के साथ जुड़ें",
  "aiaic.gs.accept_next":
    "आपका लॉट समूह बिक्री में जुड़ता है। AIAIC की टीम के समूह तय करने पर इसे {day} को {place} लाना है।",
  "aiaic.gs.accept_next_no_day":
    "आपका लॉट समूह बिक्री में जुड़ता है। AIAIC की टीम के समूह तय करने पर इसे {place} लाना है।",
  "aiaic.gs.accept_next_plain": "आपका लॉट समूह बिक्री में जुड़ता है: इससे आपकी बिक्री तय होती है।",
  "aiaic.gs.decline": "नहीं, इस बार नहीं",
  "aiaic.gs.decline_next": "कुछ नहीं बिकता। आपका लॉट आपका ही रहता है, दूसरे खरीदारों के लिए खुला।",
  "aiaic.gs.confirm_accept": "{qty} के साथ समूह बिक्री में जुड़ें?",
  "aiaic.gs.confirm_accept_yes": "हाँ, जुड़ें",
  "aiaic.gs.confirm_decline": "इस समूह बिक्री को मना करें?",
  "aiaic.gs.decline_final": "मना करने के बाद इस न्योते का इस ऐप में फिर जवाब नहीं दिया जा सकता।",
  "aiaic.gs.wait": "अभी कुछ नहीं करना है। यह पन्ना अपने आप बदलता है।",
  "aiaic.gs.give_destination": "अपना UPI आईडी या बैंक खाता दें",
  "aiaic.gs.no_facts":
    "यह ऑफ़र एक समूह बिक्री का हिस्सा है, पर AIAIC के जवाब में समूह का ब्योरा नहीं है। फिर भी इस ऑफ़र का जवाब दिया जा सकता है।",
  "aiaic.gs.record": "आपकी बिक्री पर दर्ज हर कदम ({n})",
  "aiaic.offers.closed_title": "बंद हुए ऑफ़र",
  "aiaic.offer.closed.lot_sold": "आपका लॉट दूसरे ऑफ़र को बिक गया, इसलिए यह ऑफ़र बंद हुआ।",
  "aiaic.offer.closed.listing_withdrawn": "आपका लॉट बिक्री से हटाया गया, इसलिए यह ऑफ़र बंद हुआ।",
  "aiaic.offer.closed.pool_filled":
    "दूसरे किसानों ने खरीदार की माँग पहले भर दी, इसलिए यह न्योता बंद हुआ। आपके लॉट से कुछ नहीं बिका।",
  "aiaic.offer.closed.pool_closed":
    "आपके जवाब से पहले समूह बिक्री बंद हुई, इसलिए यह न्योता बंद हुआ। आपके लॉट से कुछ नहीं बिका।",
  "aiaic.offer.closed.pool_finalized":
    "आपके जवाब से पहले समूह बिक्री तय हो गई, इसलिए यह न्योता बंद हुआ। आपके लॉट से कुछ नहीं बिका।",
  "aiaic.offer.closed.pool_called_off":
    "समूह बिक्री रद्द हुई, इसलिए यह न्योता बंद हुआ। आपके लॉट से कुछ नहीं बिका।",
  "aiaic.offer.closed.pool_resized":
    "समूह बिक्री ने आपसे दूसरी मात्रा माँगी: यह न्योता बंद हुआ, और नया आपके ऑफ़र में है।",
  "aiaic.offer.closed.other": "यह ऑफ़र बंद है।",
  "aiaic.offer.why_not.other": "यह ऑफ़र इस समय स्वीकार नहीं किया जा सकता।",
  "aiaic.notice.offer": "नया ऑफ़र, {qty}, {price} प्रति क्विंटल।",
  "aiaic.notice.more_time":
    "{qty} के ऑफ़र ({price} प्रति क्विंटल) का जवाब देने के लिए और समय: {day} तक जवाब दिया जा सकता है।",
  "aiaic.notice.more_time_no_day":
    "{qty} के ऑफ़र ({price} प्रति क्विंटल) का जवाब देने के लिए और समय।",
  "aiaic.notice.step.done": "{stage}: पूरा।",
  "aiaic.notice.step.pending": "{stage}: इंतज़ार में।",
  "aiaic.notice.step.failed": "{stage}: नहीं हुआ।",
  "aiaic.notice.step.other": "{stage}: नई खबर है।",
  "aiaic.notice.step_other": "आपकी बिक्री का एक कदम",
  "aiaic.notice.step_corrected": "{stage}: गलती से दर्ज, AIAIC की टीम ने सुधारा",
  "aiaic.notice.problem": "माल पहुँचाने में दिक्कत: {kind}।",
  "aiaic.notice.practice": "(अभ्यास)",
  "aiaic.notice.sale_ref": "बिक्री का संदर्भ",
  "aiaic.notice.cancelled": "आपकी {qty} की बिक्री रद्द हुई।",
  "aiaic.notice.cancelled_no_qty": "आपकी बिक्री रद्द हुई।",
  "aiaic.notice.lot_open_again": "आपका लॉट फिर से ऑफ़र लेता है।",
  "aiaic.share.title": "खरीदारों को आपके बारे में क्या दिखता है",
  "aiaic.share.name_on": "आपका नाम: खरीदारों को दिखता है",
  "aiaic.share.name_off": "आपका नाम: खरीदारों को नहीं दिखता",
  "aiaic.share.never_phone": "AIAIC खरीदारों को आपका फ़ोन नंबर कभी नहीं दिखाता।",
  "aiaic.share.sees.toggle": "खरीदारों को अभी क्या दिखता है ({n})",
  "aiaic.share.sees.offer_and_order_terms":
    "आपको मिले हर ऑफ़र और ऑर्डर के खरीदार को: उसकी फ़सल, मात्रा, दर्जा, कीमत और माल सौंपने का तरीका",
  "aiaic.share.sees.district": "आपका ज़िला",
  "aiaic.share.sees.state": "आपका राज्य (आपका ज़िला नहीं)",
  "aiaic.share.sees.lot_crop": "आपके लॉट की फ़सल",
  "aiaic.share.sees.lot_quantity_left": "हर लॉट में कितना माल बचा है",
  "aiaic.share.sees.lot_min_lot": "हर लॉट की कम से कम बिक्री",
  "aiaic.share.sees.lot_days": "हर लॉट के तैयार होने के दिन",
  "aiaic.share.sees.lot_taluka": "आपके लॉट की तहसील",
  "aiaic.share.sees.lot_grade": "आपने हर लॉट को दिया दर्जा",
  "aiaic.share.sees.lot_asking_price": "हर लॉट के लिए आपकी माँगी कीमत",
  "aiaic.share.sees.other": "एक और जानकारी, जिसका नाम इस ऐप के पास नहीं है",
  "aiaic.share.not_held.phone":
    "आपका फ़ोन नंबर: AIAIC के पास खरीदारों के लिए वह नहीं है, इसलिए वह कभी नहीं दिखाया जाता।",
  "aiaic.share.not_held.village":
    "आपका गाँव: AIAIC के पास वह नहीं है, इसलिए वह कभी नहीं दिखाया जाता।",
  "aiaic.share.q": "खरीदारों को अपना नाम दिखाएँ?",
  "aiaic.share.again":
    "आपके हाँ कहने के बाद AIAIC ने ये शब्द बदले। आपके फिर से हाँ कहने तक आपका नाम नहीं दिखाया जाता।",
  "aiaic.share.changed_now":
    "AIAIC ने ये शब्द अभी बदले। इन्हें पढ़ें, फिर से चुनें। कुछ भी नहीं बदला।",
  "aiaic.share.see": "खरीदारों को दिखता है",
  "aiaic.share.would_see": "खरीदारों को दिखेगा",
  "aiaic.share.practice_name": "अभ्यास का नाम, आपका अपना कभी नहीं",
  "aiaic.share.farmer_of_district": "“आपके ज़िले का एक किसान”",
  "aiaic.share.farmer_of_state": "“आपके राज्य का एक किसान”",
  "aiaic.share.yes": "मेरा नाम खरीदारों को दिखाएँ",
  "aiaic.share.no": "नहीं, नाम छिपा ही रहने दें",
  "aiaic.share.no_done": "आपका नाम छिपा ही रहता है। कुछ भी नहीं भेजा गया।",
  "aiaic.share.stop": "मेरा नाम दिखाना बंद करें",
  "aiaic.share.on_since": "{day} से दिखाया जाता है।",
  "aiaic.share.done_on": "आपके लॉट देखने वाले खरीदारों को अब आपका नाम दिखता है।",
  "aiaic.share.done_off":
    "खरीदारों को अब आपका नाम नहीं दिखता। जिस खरीदार ने उसे पहले देखा, उसे वह याद रह सकता है।",
  "aiaic.share.on_held": "आपने हाँ कहा, पर खरीदारों को अभी आपका नाम नहीं दिखता:",
  "aiaic.share.why.field_not_held":
    "AIAIC के पास आपकी ऐसी जानकारी नहीं है, इसलिए वह खरीदारों को कभी नहीं दिखाई जाती।",
  "aiaic.share.why.no_name_held":
    "आपके AIAIC खाते में कोई नाम नहीं है, इसलिए दिखाने के लिए कोई नाम नहीं है।",
  "aiaic.share.why.name_holds_a_number":
    "आपके खाते के नाम में एक नंबर है, इसलिए AIAIC उसे खरीदारों को कभी नहीं दिखाता।",
  "aiaic.share.why.switched_off": "AIAIC की टीम ने खरीदारों के लिए किसानों के नाम बंद किए हैं।",
  "aiaic.share.why.not_open_yet":
    "किसान का नाम खरीदारों को दिखाना अभी शुरू नहीं हुआ है: वकील और मराठी व हिंदी के मूल पाठकों के ये शब्द पढ़ लेने पर AIAIC इसे शुरू करता है।",
  "aiaic.share.why.grievance_contact_not_set":
    "इस चुनाव के बारे में आप किससे पूछ सकते हैं, यह AIAIC ने अभी नहीं बताया है: बताने पर यह शुरू होता है।",
  "aiaic.share.why.no_notice":
    "इस चुनाव के लिए पढ़ने के शब्द AIAIC ने नहीं भेजे, इसलिए यह अभी नहीं दी जा सकती।",
  "aiaic.share.why.other": "AIAIC अभी यह चुनाव नहीं देता।",
  "aiaic.share.reading": "खरीदारों को क्या दिखता है, यह पढ़ रहे हैं...",
  "aiaic.share.sign_in":
    "खरीदारों को आपके बारे में क्या दिखता है यह देखने और चुनने के लिए साइन इन करें।",
  "aiaic.notice.buyer_paid":
    "खरीदार ने पूरा पैसा भर दिया। AIAIC को आपके लिए {rs} मिल गए हैं। वे अभी आपके खाते में नहीं हैं।",
  "aiaic.notice.buyer_paid_no_rs":
    "खरीदार ने पूरा पैसा भर दिया। AIAIC को आपका पैसा मिल गया है। वह अभी आपके खाते में नहीं है।",
  "aiaic.notice.buyer_said_arrived": "खरीदार ने बताया कि माल पहुँच गया।",
  "aiaic.journey.buyer_said_arrived": "खरीदार ने बताया कि माल पहुँच गया",
  "aiaic.money.step.holds": "आपका पैसा AIAIC के पास है",
  "aiaic.money.holds.line":
    "खरीदार ने पैसे भर दिए। AIAIC को आपके लिए {rs} मिल गए हैं और वे AIAIC के पास हैं। वे अभी आपके खाते में नहीं हैं।",
  "aiaic.money.smaller_send":
    "AIAIC की टीम ने आपको {rs} भेजने का रिकॉर्ड दर्ज किया है, जो पेमेंट कंपनी के डैशबोर्ड से {day} को भेजे गए। यह टीम का रिकॉर्ड है: अपने बैंक का संदेश देखें।",
  "aiaic.money.smaller_send_ref": "इसका संदर्भ, अपने बैंक को बताने के लिए:",
  "aiaic.money.utr": "बैंक संदर्भ",
  "aiaic.money.holds.line_no_rs":
    "खरीदार ने पैसे भर दिए। AIAIC को आपका पैसा मिल गया है और वह AIAIC के पास है। वह अभी आपके खाते में नहीं है।",
  "aiaic.money.holds.since": "{day} से AIAIC के पास।",
  "aiaic.money.holds.waits_for.pickup": "माल उठाए जाने की नोंद होने पर AIAIC की टीम इसे भेजती है।",
  "aiaic.money.holds.waits_for.your_details":
    "नीचे अपनी UPI आईडी या बैंक खाता दें; फिर AIAIC की टीम इसे भेजती है।",
  "aiaic.money.holds.waits_for.aiaic_team": "AIAIC की टीम इसे आपको भेजेगी।",
  "aiaic.money.holds.waits_for.problem":
    "माल पहुँचाने के बारे में एक दिक्कत बताई गई है। AIAIC की टीम देख रही है; उसके सुलझने तक आपका पैसा AIAIC के पास ही रहता है।",
  "aiaic.money.holds.waits_for.aiaic_team_again":
    "पिछली बार भेजा गया पैसा आप तक नहीं पहुँचा। AIAIC की टीम इसे फिर से भेजेगी।",
  "aiaic.money.holds.waits_for.provider": "AIAIC का भुगतान प्रदाता इसे भेजने की तैयारी कर रहा है।",
  "aiaic.money.holds.waits_for.not_known":
    "AIAIC की टीम जाँच रही है; तब तक आपका पैसा AIAIC के पास ही रहता है।",
  // 29 Nov 2026, lane A2b: her trip (item 1) and the UTR refusal (item 4); the mr and hi lines are drafts
  "aiaic.trip.title": "इस बिक्री के लिए परिवहन",
  "aiaic.trip.stage.requested": "आपने AIAIC से माँगा",
  "aiaic.trip.stage.confirmed": "कीमत पक्की",
  "aiaic.trip.stage.assigned": "परिवहनकर्ता की हाँ",
  "aiaic.trip.stage.picked_up": "माल उठा लिया गया",
  "aiaic.trip.stage.in_transit": "रास्ते में",
  "aiaic.trip.stage.delivered": "पहुँच गया",
  "aiaic.trip.stage.problem": "समस्या बताई गई है",
  "aiaic.trip.stage.called_off": "रद्द",
  "aiaic.trip.stage.other": "AIAIC ने यह यात्रा बदली",
  "aiaic.trip.do.team_price":
    "AIAIC की टीम आगे कीमत पक्की करती है; उसके बाद ही आप भुगतान करते हैं।",
  "aiaic.trip.do.team_transporter": "AIAIC की टीम आगे एक परिवहनकर्ता से पूछती है।",
  "aiaic.trip.do.transporter_yes": "परिवहनकर्ता आगे हाँ या ना कहता है।",
  "aiaic.trip.do.pay": "अब यात्रा का भुगतान करें।",
  "aiaic.trip.do.hand_over": "भुगतान हो गया। तय दिन अपना माल परिवहनकर्ता को सौंपें।",
  "aiaic.trip.do.team_after_yes": "परिवहनकर्ता ने हाँ कहा; बाकी इंतज़ाम AIAIC की टीम करती है।",
  "aiaic.trip.do.paid_next": "भुगतान हो गया। माल उठाने का दिन और जगह AIAIC की टीम आगे तय करती है।",
  "aiaic.trip.do.part_paid": "कुछ भुगतान हुआ: इस यात्रा का भुगतान AIAIC की टीम आपके साथ देखती है।",
  "aiaic.trip.do.stopped":
    "परिवहनकर्ता ने हाँ कहा, पर इस समय इस यात्रा का भुगतान नहीं हो सकता, इसलिए यात्रा यहीं रुकती है।",
  "aiaic.trip.do.on_the_way": "आपका माल रास्ते में है।",
  "aiaic.trip.do.delivered": "आपका माल खरीदार तक पहुँच गया।",
  "aiaic.trip.do.problem": "AIAIC की टीम आपके साथ समस्या देखती है।",
  "aiaic.trip.do.called_off": "यह यात्रा रद्द हो गई।",
  "aiaic.trip.do.called_off_paid":
    "आपके भुगतान के बाद यह यात्रा रद्द हुई: आपने जो भरा वह AIAIC को आपको लौटाना है, और उसकी टीम Cashfree के डैशबोर्ड में धनवापसी करती है।",
  "aiaic.trip.do.other": "AIAIC ने यह यात्रा बदली: आगे क्या है, उसकी टीम बताती है।",
  "aiaic.trip.route": "{from} से {to}, {day} के लिए",
  "aiaic.trip.price": "AIAIC की पक्की कीमत: {price}",
  "aiaic.trip.estimate": "AIAIC का अनुमान: {low} से {high}। यह तय कीमत नहीं है।",
  "aiaic.trip.no_estimate.not_placed":
    "यात्रा का एक छोर कहाँ है, यह AIAIC के पास नहीं: अनुमान नहीं दिया।",
  "aiaic.trip.no_estimate.same_place": "यात्रा के दोनों छोर एक ही जगह हैं: अनुमान नहीं।",
  "aiaic.trip.no_estimate.other": "इस यात्रा का अनुमान AIAIC नहीं देता।",
  "aiaic.trip.covers.loading.in": "लदाई शामिल",
  "aiaic.trip.covers.loading.out": "लदाई शामिल नहीं",
  "aiaic.trip.covers.tolls.in": "टोल शामिल",
  "aiaic.trip.covers.tolls.out": "टोल शामिल नहीं",
  "aiaic.trip.covers.other": "इसमें क्या शामिल है: AIAIC की टीम से पूछें",
  "aiaic.trip.covers.from": "{point} से",
  "aiaic.trip.point.her_farm": "आपका खेत",
  "aiaic.trip.point.her_village": "आपका गाँव",
  "aiaic.trip.point.collection_point": "संग्रह केंद्र",
  "aiaic.trip.point.mandi": "मंडी",
  "aiaic.trip.point.other": "तय की गई दूसरी जगह",
  "aiaic.trip.transporter": "परिवहनकर्ता:",
  "aiaic.trip.arranged": "तय: {day}, {point} पर",
  "aiaic.trip.arranged_practice": "कागज़ पर तय (अभ्यास): {day}, {point} पर",
  "aiaic.trip.money.holds": "इस बिक्री पर AIAIC आपके लिए {rs} रखता है।",
  "aiaic.trip.money.left": "इस यात्रा की कीमत के बाद {rs} बचेंगे।",
  "aiaic.trip.note.trip_price_confirmed_before_pay":
    "आपके भुगतान से पहले AIAIC कीमत पक्की करता है।",
  "aiaic.trip.note.trip_is_a_vehicle_of_its_own":
    "यह कीमत आपके अपने वाहन की है: AIAIC की तय की गई हर यात्रा एक वाहन है।",
  "aiaic.trip.note.aiaic_does_not_insure_produce":
    "AIAIC माल का बीमा नहीं करता; रास्ते में कुछ गड़बड़ हो तो AIAIC की टीम आपके साथ उसे देखती है।",
  "aiaic.trip.note.transporter_takes_no_money_from_you":
    "परिवहनकर्ता को आपसे पैसे नहीं माँगने चाहिए। माँगे तो AIAIC को बताएँ।",
  "aiaic.trip.note.trip_price_above_share_of_sale":
    "इस यात्रा की कीमत इस बिक्री से आपको मिलने वाली रकम के {pct}% से ज़्यादा है।",
  "aiaic.trip.note.other":
    "AIAIC ने इस यात्रा पर एक टिप्पणी जोड़ी है जिसके लिए इस ऐप के पास शब्द नहीं हैं।",
  "aiaic.trip.payment.no_link": "इस यात्रा के लिए कुछ भी नहीं भरा गया।",
  "aiaic.trip.payment.link_being_made": "आपका लिंक बन रहा है।",
  "aiaic.trip.payment.link_created": "आपका लिंक बन गया: भुगतान नहीं हुआ।",
  "aiaic.trip.payment.partially_paid": "आंशिक भुगतान।",
  "aiaic.trip.payment.paid": "भुगतान हो गया।",
  "aiaic.trip.payment.link_expired": "आपके लिंक की अवधि खत्म हुई।",
  "aiaic.trip.payment.link_cancelled": "आपका लिंक रद्द हुआ।",
  "aiaic.trip.payment.link_refused": "Cashfree ने आपका लिंक नहीं बनाया।",
  "aiaic.trip.payment.link_not_known": "आपका लिंक बना या नहीं, AIAIC की टीम जाँचती है।",
  "aiaic.trip.payment.other": "इस यात्रा का भुगतान AIAIC की टीम देखती है।",
  "aiaic.trip.why_not.price_not_confirmed": "आपके भुगतान से पहले AIAIC कीमत पक्की करता है।",
  "aiaic.trip.why_not.trip_not_assigned": "परिवहनकर्ता के हाँ कहने पर आप भुगतान करते हैं।",
  "aiaic.trip.why_not.transport_real_not_approved":
    "असली यात्राएँ मालिक की मंज़ूरी का इंतज़ार करती हैं; अभ्यास वाली यात्राएँ अभी चलती हैं।",
  "aiaic.trip.why_not.live_keys_no_rehearsal":
    "इस सर्वर पर अभ्यास वाली यात्राओं का भुगतान नहीं होता।",
  "aiaic.trip.why_not.fee_rule_not_set":
    "इस सर्वर पर भुगतान शुल्क का नियम नहीं है: AIAIC की टीम उसे तय करती है।",
  "aiaic.trip.why_not.payment_not_configured":
    "यह सर्वर भुगतान नहीं लेता: AIAIC की टीम Cashfree जोड़ती है।",
  "aiaic.trip.why_not.live_payments_not_approved":
    "इस सर्वर पर असली भुगतान मालिक की मंज़ूरी का इंतज़ार करते हैं।",
  "aiaic.trip.why_not.test_keys_rehearsal_orders_only":
    "यह सर्वर केवल अभ्यास वाली यात्राओं के लिए परीक्षण भुगतान लेता है।",
  "aiaic.trip.why_not.trip_link_being_made": "आपका लिंक बन रहा है: एक मिनट में फिर देखें।",
  "aiaic.trip.why_not.other": "AIAIC कहता है कि इस यात्रा का भुगतान अभी नहीं हो सकता।",
  "aiaic.trip.pay.title": "यात्रा का भुगतान करें",
  "aiaic.trip.pay.press": "यात्रा के लिए {amount} भरें",
  "aiaic.trip.pay.link": "Cashfree पर {amount} भरें",
  "aiaic.trip.pay.until": "लिंक {day} तक खुला है।",
  "aiaic.trip.pay.amount": "रकम",
  "aiaic.trip.pay.phone": "आपका 10 अंकों का मोबाइल नंबर",
  "aiaic.trip.pay.phone_title": "आपका मोबाइल नंबर",
  "aiaic.trip.pay.phone_missing": "अपना 10 अंकों का मोबाइल नंबर लिखें।",
  "aiaic.trip.pay.ended": "लिंक बनते समय यात्रा खत्म हो गई: भरने को कुछ नहीं है।",
  "aiaic.trip.pay.refused_link":
    "Cashfree ने लिंक नहीं बनाया: फिर से कोशिश करने के लिए यह पेज दोबारा खोलें।",
  "aiaic.trip.pay.no_answer":
    "Cashfree ने जवाब नहीं दिया: लिंक बना या नहीं, AIAIC की टीम जाँचती है।",
  "aiaic.trip.check_title": "जाँचें, फिर एक बार दबाएँ",
  "aiaic.trip.handed.open": "मैंने माल सौंप दिया",
  "aiaic.trip.handed.ask": "क्या इस परिवहनकर्ता ने आपका माल लिया?",
  "aiaic.trip.handed.action": "हाँ, मैंने माल सौंप दिया",
  "aiaic.trip.handed.next": "AIAIC आपकी बात दर्ज करता है: इससे माल उठाने की पुष्टि होती है।",
  "aiaic.trip.handed.again": "आप यह पहले ही कह चुके हैं: AIAIC आपकी पहली बात रखता है।",
  "aiaic.trip.off.open": "रद्द करें",
  "aiaic.trip.off.title": "यह यात्रा रद्द करें",
  "aiaic.trip.off.reason": "आप इसे क्यों रद्द कर रहे हैं?",
  "aiaic.trip.off.r.not_needed_now": "अभी ज़रूरत नहीं",
  "aiaic.trip.off.r.found_my_own": "मुझे अपना परिवहन मिल गया",
  "aiaic.trip.off.r.price_too_high": "कीमत बहुत ज़्यादा है",
  "aiaic.trip.off.r.other": "कोई और कारण",
  "aiaic.trip.off.keep": "यात्रा रखें",
  "aiaic.trip.off.action": "यह यात्रा रद्द करें",
  "aiaic.trip.off.after_yes":
    "परिवहनकर्ता ने हाँ कह दी है: रद्द करने का निर्णय AIAIC की टीम लेती है और आपको बताती है।",
  "aiaic.trip.off.done": "यात्रा रद्द हो गई।",
  "aiaic.trip.off.asked":
    "आपका रद्द करने का अनुरोध AIAIC की टीम के पास है और वह निर्णय लेती है; आपको बताया जाता है।",
  "aiaic.trip.ask.open": "AIAIC से परिवहन माँगें",
  "aiaic.trip.ask.title": "AIAIC से परिवहन माँगें",
  "aiaic.trip.ask.day": "आपको यात्रा किस दिन चाहिए?",
  "aiaic.trip.ask.day.tomorrow": "कल",
  "aiaic.trip.ask.day.in_three": "तीन दिन बाद",
  "aiaic.trip.ask.day.in_a_week": "एक हफ़्ते बाद",
  "aiaic.trip.ask.day.other": "कोई और दिन",
  "aiaic.trip.ask.day_list": "दिन चुनें",
  "aiaic.trip.ask.day_range": "{from} से {to} के बीच कोई दिन चुनें।",
  "aiaic.trip.ask.close": "बंद करें",
  "aiaic.trip.ask.order": "आपकी बिक्री के लिए",
  "aiaic.trip.ask.said":
    "AIAIC का अनुमान तय कीमत नहीं है: आपके भुगतान से पहले AIAIC कीमत पक्की करता है।",
  "aiaic.trip.ask.own_vehicle":
    "AIAIC जो कीमत पक्की करता है वह आपके अपने वाहन की है: AIAIC की तय की गई हर यात्रा एक वाहन है।",
  "aiaic.trip.ask.action": "यह यात्रा AIAIC से माँगें",
  "aiaic.trip.ask.next":
    "AIAIC की टीम आगे कीमत पक्की करती है; किसी परिवहनकर्ता के हाँ कहने पर आप भुगतान करते हैं।",
  "aiaic.trip.ask.already": "आपने यह यात्रा AIAIC से पहले ही माँगी है।",
  "aiaic.trip.ask.other_side":
    "खरीदार ने इस ऑर्डर की यात्रा AIAIC से माँगी है: {stage}, {day} के लिए।",
  "aiaic.trip.refused.the_buyer_collects":
    "आपके ऑर्डर के अनुसार खरीदार माल ले जाता है: परिवहन के लिए आप कुछ नहीं भरते। खरीदार न आए तो AIAIC को बताएँ।",
  "aiaic.trip.refused.order_called_off": "यह बिक्री रद्द हुई: इसकी कोई यात्रा नहीं।",
  "aiaic.trip.refused.order_delivered": "यह बिक्री पहुँच चुकी है: इसकी कोई यात्रा नहीं।",
  "aiaic.trip.refused.order_past_pickup":
    "इस बिक्री पर आपका माल निकल चुका है: यात्रा माल उठने से पहले माँगी जाती है।",
  "aiaic.trip.refused.collection_point_not_held":
    "इस बिक्री में संग्रह केंद्र है, पर उसकी जगह AIAIC के पास नहीं: सौंपने का इंतज़ाम AIAIC की टीम करती है।",
  "aiaic.trip.refused.order_has_a_transporter":
    "AIAIC की टीम ने इस बिक्री को पहले ही परिवहनकर्ता दिया है: उसकी यात्रा के बारे में AIAIC की टीम से पूछें।",
  "aiaic.trip.refused.transport_real_not_approved":
    "असली यात्राएँ मालिक की मंज़ूरी का इंतज़ार करती हैं; अभ्यास वाली यात्राएँ अभी चलती हैं।",
  "aiaic.trip.refused.transport_paused":
    "AIAIC की टीम ने यहाँ नए परिवहन अनुरोध रोके हैं: AIAIC की टीम से पूछें।",
  "aiaic.trip.refused.wanted_on_invalid":
    "आज से उन दिनों में से कोई दिन चुनें जिनकी AIAIC अनुमति देता है।",
  "aiaic.trip.refused.shown_in_required":
    "आपने AIAIC का वाक्य किस भाषा में पढ़ा, यह AIAIC को जानना है: यह पेज फिर से खोलें और वहीं से भुगतान करें।",
  "aiaic.trip.lot.title": "इस लॉट के लिए वाहन",
  "aiaic.trip.lot.ask_open": "यह लॉट मंडी या गोदाम ले जाने के लिए AIAIC से वाहन माँगें",
  "aiaic.trip.lot.place": "माल कहाँ जाए?",
  "aiaic.trip.lot.place_reading": "AIAIC की मंडियों की सूची पढ़ रहे हैं…",
  "aiaic.trip.lot.place_none": "इस लॉट के ज़िले के पास AIAIC की सूची में कोई मंडी नहीं है।",
  "aiaic.trip.lot.place_again":
    "आपकी चुनी हुई जगह अब AIAIC की सूची में नहीं है: माल कहाँ जाए, यह फिर से चुनें।",
  "aiaic.trip.lot.place_mandis": "आपके लॉट के पास की मंडी",
  "aiaic.trip.lot.place_warehouses":
    "आपके लॉट के ज़िले का पंजीकृत गोदाम (प्राधिकरण की सूची; हर नाम सूची में छपे अनुसार)",
  "aiaic.trip.lot.practice":
    "आपका खाता अभ्यास का है: यह यात्रा अभ्यास की है, कोई वाहन नहीं आता और कोई पैसा नहीं हिलता।",
  "aiaic.trip.lot.real":
    "AIAIC असली यात्रा तभी तय करता है जब उसके मालिक ने असली यात्राएँ खोली हों: वे बंद हों तो माँगने पर AIAIC यह बताता है।",
  "aiaic.trip.lot.action": "यह यात्रा माँगें",
  "aiaic.trip.lot.arrived.open": "माल पहुँच गया",
  "aiaic.trip.lot.arrived.ask": "आपका लॉट जहाँ जाना था, वहाँ पहुँच गया",
  "aiaic.trip.lot.arrived.action": "हाँ, पहुँच गया",
  "aiaic.trip.lot.arrived.done": "AIAIC ने आपका लॉट पहुँचा हुआ दर्ज किया।",
  "aiaic.trip.lot.arrived.word_only":
    "AIAIC आपका शब्द रखता है। ट्रांसपोर्टर के माल उठाने के दर्ज होते ही पहुँचना दर्ज होता है।",
  "aiaic.trip.lot.arrived.already_delivered":
    "AIAIC आपका शब्द रखता है। आपका लॉट पहले ही पहुँचा हुआ दर्ज है।",
  "aiaic.trip.lot.arrived.kept": "AIAIC आपका शब्द रखता है।",
  "aiaic.trip.lot.arrived.again": "आपने यह पहले कहा था: AIAIC ने तभी आपका शब्द रखा।",
  "aiaic.trip.lot.problem.open": "रास्ते में दिक्कत",
  "aiaic.trip.lot.problem.kind": "क्या गड़बड़ हुई?",
  "aiaic.trip.lot.problem.action": "AIAIC की टीम को बताएँ",
  "aiaic.trip.lot.problem.done": "आपके लॉट की यात्रा की दिक्कत AIAIC की टीम को बताई गई है।",
  "aiaic.trip.refused.lot_trips_off": "AIAIC की टीम ने यहाँ लॉट की यात्राएँ बंद की हैं।",
  "aiaic.trip.refused.lot_not_open":
    "यह लॉट बिक्री के लिए खुला नहीं है, इसलिए इसके लिए यात्रा नहीं माँगी जा सकती।",
  "aiaic.trip.refused.place_not_held": "AIAIC के पास वह जगह नहीं है: AIAIC की सूची से मंडी चुनें।",
  "aiaic.trip.refused.mandi_not_held":
    "AIAIC की सूची में उस नाम की कोई मंडी नहीं है: सूची से एक चुनें।",
  "aiaic.trip.refused.mandi_ambiguous":
    "AIAIC की सूची में उस नाम की दो मंडियाँ हैं: अपने ज़िले वाली चुनें।",
  "aiaic.trip.refused.warehouse_not_held": "AIAIC की सूची में ऐसा कोई गोदाम नहीं है।",
  "aiaic.trip.refused.lot_not_found": "यह लॉट अब यहाँ नहीं है।",
  "aiaic.trip.refused.trip_not_accepted":
    "इस यात्रा के लिए किसी ट्रांसपोर्टर ने हाँ नहीं कहा है: कोई ले जाए तभी आपका लॉट पहुँच सकता है।",
  "aiaic.trip.refused.lot_on_its_trip":
    "यह लॉट अपनी ही यात्रा पर है, इसलिए अभी इसे AIAIC से बेचा नहीं जा सकता।",
  "aiaic.trip.refused.price_not_confirmed": "आपके भुगतान से पहले AIAIC कीमत पक्की करता है।",
  "aiaic.trip.refused.trip_not_assigned": "परिवहनकर्ता के हाँ कहने पर आप भुगतान करते हैं।",
  "aiaic.trip.refused.trip_called_off": "यह यात्रा रद्द हो चुकी थी।",
  "aiaic.trip.refused.already_paid":
    "इस यात्रा का भुगतान पहले ही हो चुका है: दूसरा लिंक नहीं बनता।",
  "aiaic.trip.refused.fee_rule_not_set":
    "इस सर्वर पर भुगतान शुल्क का नियम नहीं है: AIAIC की टीम उसे तय करती है।",
  "aiaic.trip.refused.payment_not_configured":
    "यह सर्वर भुगतान नहीं लेता: AIAIC की टीम Cashfree जोड़ती है।",
  "aiaic.trip.refused.live_payments_not_approved":
    "इस सर्वर पर असली भुगतान मालिक की मंज़ूरी का इंतज़ार करते हैं।",
  "aiaic.trip.refused.test_keys_rehearsal_orders_only":
    "यह सर्वर केवल अभ्यास वाली यात्राओं के लिए परीक्षण भुगतान लेता है।",
  "aiaic.trip.refused.live_keys_no_rehearsal":
    "इस सर्वर पर अभ्यास वाली यात्राओं का भुगतान नहीं होता।",
  "aiaic.trip.refused.unknown_notice_version":
    "आपके फ़ोन के बारे में AIAIC का वाक्य बदल गया है: उसे फिर पढ़ें, फिर भुगतान का बटन दबाएँ।",
  "aiaic.trip.refused.payer_phone_invalid":
    "Cashfree के पेज पर दिखने वाला 10 अंकों का मोबाइल नंबर लिखें।",
  "aiaic.trip.refused.phone_not_needed_for_practice":
    "अभ्यास वाली यात्रा के लिए फ़ोन नंबर नहीं चाहिए।",
  "aiaic.trip.refused.phone_notice_missing":
    "आपके फ़ोन के बारे में AIAIC का वाक्य इस पेज पर नहीं आया, इसलिए यहाँ भुगतान नहीं हो सकता। यह पेज फिर से खोलें।",
  "aiaic.trip.refused.trip_link_being_made": "आपका लिंक बन रहा है: एक मिनट में फिर देखें।",
  "aiaic.trip.refused.trip_not_found":
    "AIAIC को यहाँ आपकी यात्रा नहीं मिलती: अपनी बिक्री फिर से खोलें।",
  "aiaic.trip.refused.the_buyer_confirms":
    "आपकी बिक्री की यात्रा में माल पहुँचने की बात खरीदार कहता है: समस्या हो तो AIAIC की टीम को बताएँ।",
  "aiaic.trip.refused.trip_picked_up":
    "आपका माल उठा लिया गया है: कोई भी समस्या AIAIC की टीम को बताएँ।",
  "aiaic.notice.trip.confirmed": "AIAIC ने आपकी यात्रा की कीमत पक्की की।",
  "aiaic.notice.trip.assigned": "परिवहनकर्ता ने आपकी यात्रा पर हाँ कहा।",
  "aiaic.notice.trip.called_off": "आपकी यात्रा रद्द हुई।",
  "aiaic.notice.trip.why.requester_called_off": "आपके कहने पर उसे रद्द किया गया।",
  "aiaic.notice.trip.why.no_transporter": "उसे ले जाने के लिए कोई ट्रांसपोर्टर नहीं मिला।",
  "aiaic.notice.trip.why.order_called_off": "उसकी बिक्री रद्द हुई।",
  "aiaic.notice.trip.why.consent_withdrawn": "आपने AIAIC से बेचने की सहमति वापस ली।",
  "aiaic.notice.trip.why.transporter_declined": "ट्रांसपोर्टर ने मना कर दिया।",
  "aiaic.notice.trip.why.listing_withdrawn": "उसका लॉट बिक्री से हटाया गया।",
  "aiaic.notice.trip.refund_owed":
    "आपने उसके लिए जो भरा वह आपको लौटाना है: AIAIC की टीम Cashfree के डैशबोर्ड में धनवापसी करती है।",
  "aiaic.notice.trip.picked_up": "आपका माल उठा लिया गया।",
  "aiaic.notice.trip.in_transit": "आपका माल रास्ते में है।",
  "aiaic.notice.trip.delivered": "आपकी यात्रा पहुँच गई।",
  "aiaic.notice.trip.problem": "आपकी यात्रा में समस्या बताई गई है।",
  "aiaic.notice.trip.paid": "आपकी यात्रा का भुगतान हो गया।",
  "aiaic.notice.trip.other": "आपकी यात्रा बदली: देखने के लिए अपनी बिक्री खोलें।",
  "aiaic.notice.contact.farmer_reached": "AIAIC की टीम ने इस बिक्री के बारे में आपसे बात की।",
  "aiaic.notice.contact.farmer_no_answer":
    "AIAIC की टीम ने इस बिक्री के बारे में आपको फ़ोन करने की कोशिश की, पर आपसे बात नहीं हो पाई।",
  "aiaic.notice.contact.farmer_wrong_number":
    "AIAIC की टीम इस बिक्री के बारे में आपको फ़ोन नहीं कर सकी: दिया गया नंबर आप तक नहीं पहुँचा।",
  "aiaic.notice.contact.buyer_reached": "AIAIC की टीम ने इस बिक्री के बारे में खरीदार से बात की।",
  "aiaic.notice.contact.buyer_no_answer":
    "AIAIC की टीम ने इस बिक्री के बारे में खरीदार को फ़ोन किया; किसी ने जवाब नहीं दिया।",
  "aiaic.notice.contact.arranged": "AIAIC की टीम ने खरीदार के साथ माल उठाने की व्यवस्था की।",
  "aiaic.notice.contact.arranged_day":
    "AIAIC की टीम ने खरीदार के साथ {day} के लिए माल उठाने की व्यवस्था की।",
  "aiaic.notice.contact.could_not_reach":
    "AIAIC की टीम इस बिक्री के बारे में आपसे संपर्क नहीं कर सकी। इस बिक्री के लिए दिया गया अपना नंबर जाँचें।",
  "aiaic.notice.contact.report_looked_into":
    "AIAIC की टीम ने खरीदार के बारे में आपकी शिकायत जाँची।",
  "aiaic.notice.contact.outcome.buyer_spoken_to": "AIAIC की टीम ने खरीदार से बात की।",
  "aiaic.notice.contact.outcome.buyer_number_removed": "खरीदार का नंबर इस बिक्री से हटा दिया गया।",
  "aiaic.notice.contact.outcome.kept_only": "आपकी शिकायत रखी गई है।",
  "aiaic.notice.contact.outcome.nothing_found": "कुछ नहीं मिला।",
  "aiaic.notice.contact.other":
    "AIAIC की टीम ने इस बिक्री के फ़ोन के बारे में कुछ किया: देखने के लिए अपनी बिक्री खोलें।",
  "aiaic.listen.play": "सुनें",
  "aiaic.listen.stop": "रोकें",
  "aiaic.listen.no_voice": "इसे पढ़कर सुनाने के लिए इस फ़ोन में हिंदी आवाज़ नहीं है।",
  "aiaic.refused.utr_already_recorded":
    "यह बैंक संदर्भ नंबर किसी दूसरे भुगतान के लिए पहले ही दर्ज है: AIAIC की टीम इसे जाँचती है।",
  // HER CONTACT CHOICE AFTER A SALE (lane A4, 3 Dec 2026; AIAIC's contract 17e): her card's words (DRAFTS for the native reader)
  "aiaic.contact.title": "इस बिक्री के बारे में आपसे संपर्क कैसे हो",
  "aiaic.contact.ask": "माल उठाना और भुगतान कैसे तय हो? एक चुनें।",
  "aiaic.contact.open": "संपर्क का तरीका चुनें",
  "aiaic.contact.change": "संपर्क का तरीका बदलें",
  "aiaic.contact.not_now": "फ़िलहाल नहीं",
  "aiaic.contact.notice": "आपके नंबर के बारे में AIAIC के शब्द (संस्करण {version})",
  "aiaic.contact.no_notice":
    "इस बिक्री के लिए AIAIC ने आपके नंबर के बारे में शब्द नहीं भेजे, इसलिए यहाँ इस समय कुछ चुना नहीं जा सकता।",
  "aiaic.contact.opt.with_buyer": "ख़ुद खरीदार को फ़ोन करें",
  "aiaic.contact.opt.with_buyer.what":
    "AIAIC इस बिक्री पर आपको खरीदार का कारोबारी फ़ोन नंबर दिखाता है, और आपका कोई नंबर नहीं रखता। आपके फ़ोन करने पर खरीदार को आपका नंबर दिखता है, और वह नंबर खरीदार के पास रह सकता है: AIAIC उसे वापस नहीं ले सकता, न ही खरीदार को फिर कभी आपको फ़ोन करने से रोक सकता है।",
  "aiaic.contact.opt.with_buyer.go": "मुझे खरीदार का नंबर दिखाएँ",
  "aiaic.contact.opt.aiaic": "AIAIC का कोई व्यक्ति आपको फ़ोन करके तय करने में मदद करेगा",
  "aiaic.contact.opt.aiaic.what":
    "इन फ़ोन के लिए तय किए गए AIAIC के कर्मचारी ही आपका नंबर देखते हैं। वे आपको फ़ोन करते हैं, खरीदार को फ़ोन करते हैं, और माल उठाना और भुगतान तय करने में मदद करते हैं। वे आपका नंबर खरीदार को कभी नहीं देते: आपकी तय की हुई जगह और दिन, बस इतना ही वे खरीदार को बताते हैं।",
  "aiaic.contact.opt.aiaic.start": "मेरा मोबाइल नंबर लिखें",
  "aiaic.contact.opt.aiaic.practice":
    "यह अभ्यास की बिक्री है: AIAIC इसके लिए कोई नंबर नहीं रखता, और कोई फ़ोन नहीं करता।",
  "aiaic.contact.opt.aiaic.go_practice": "AIAIC का व्यक्ति चुनें (अभ्यास: कोई नंबर नहीं)",
  "aiaic.contact.number": "आपका मोबाइल नंबर (10 अंकों का)",
  "aiaic.contact.number_bad": "यह 10 अंकों का मोबाइल नंबर नहीं लगता। जाँचकर फिर से लिखें।",
  "aiaic.contact.next": "आगे",
  "aiaic.contact.read_back": "क्या यह आपका नंबर है?",
  "aiaic.contact.give": "हाँ, यह नंबर AIAIC को दें",
  "aiaic.contact.change_it": "नहीं, बदलें",
  "aiaic.contact.never_asked":
    "AIAIC से कोई भी आपसे ओटीपी, पिन या पासवर्ड नहीं माँगेगा, न फ़ोन पर आपके बैंक या यूपीआई की जानकारी माँगेगा, न पैसे भेजने को कहेगा, न आपके यूपीआई ऐप में आई भुगतान की माँग मंज़ूर करने को कहेगा।",
  "aiaic.contact.saved": "आपकी पसंद AIAIC तक पहुँच गई।",
  "aiaic.contact.line": "AIAIC का नंबर: {line} ({days}, {hours})।",
  "aiaic.contact.help_line":
    "अपना नंबर देना बंद करने या खरीदार की शिकायत करने के लिए आप {line} पर भी फ़ोन कर सकते हैं ({days}, {hours})।",
  "aiaic.contact.why_not.path_off_here": "इस बिक्री के लिए AIAIC यह नहीं देता।",
  "aiaic.contact.why_not.buyer_is_a_person":
    "यह खरीदार अपने लिए खरीदने वाला व्यक्ति है: AIAIC उनसे संपर्क का कोई ज़रिया नहीं रखता, इसलिए AIAIC के ज़रिए आपके साथ माल उठाना या भुगतान कोई तय नहीं कर सकता।",
  "aiaic.contact.why_not.buyer_has_no_business_phone":
    "इस खरीदार का ऐसा कोई कारोबारी फ़ोन नंबर नहीं है जिसे AIAIC ने जाँचा हो और आपको दिखा सके।",
  "aiaic.contact.why_not.buyer_shown_to_enough_farmers_today":
    "AIAIC एक खरीदार का नंबर हर दिन कुछ ही किसानों को दिखाता है, और आज की सीमा पूरी हो गई है। AIAIC का व्यक्ति चुनें, या कल फिर देखें।",
  "aiaic.contact.why_not.other": "इस बिक्री के लिए यह नहीं दिया जाता।",
  "aiaic.contact.why_not_choose.order_closed":
    "यह बिक्री पूरी हो गई है या रद्द हो गई है: इसके लिए कुछ चुनना नहीं है।",
  "aiaic.contact.why_not_choose.contact_path_off":
    "इस बिक्री के लिए AIAIC आपसे संपर्क का कोई तरीका नहीं देता।",
  "aiaic.contact.why_not_choose.contact_not_configured":
    "इस बिक्री के लिए AIAIC आपसे संपर्क का कोई तरीका नहीं देता।",
  "aiaic.contact.why_not_choose.aiaic_not_offered": "इस बिक्री के लिए कोई भी तरीका नहीं दिया जाता।",
  "aiaic.contact.why_not_choose.other": "इस बिक्री के लिए इस समय कुछ चुना नहीं जा सकता।",
  "aiaic.contact.state.off":
    "AIAIC के ज़रिए इस बिक्री के बारे में कोई आपसे संपर्क नहीं कर सकता: AIAIC आपका फ़ोन नंबर या पता किसी को नहीं देता।",
  "aiaic.contact.state.none":
    "माल उठाना और भुगतान कैसे तय हो, यह आपने नहीं चुना है। जब तक आप नहीं चुनते, AIAIC के ज़रिए इस बिक्री के बारे में कोई आपसे संपर्क नहीं कर सकता।",
  "aiaic.contact.state.with_buyer":
    "आपने ख़ुद खरीदार को फ़ोन करना चुना। खरीदार का कारोबारी नंबर: {phone}। माल उठाना और भुगतान तय करने के लिए खरीदार को फ़ोन करें।",
  "aiaic.contact.state.with_buyer_practice":
    "आपने ख़ुद खरीदार को फ़ोन करना चुना। यह अभ्यास की बिक्री है: AIAIC इसके लिए खरीदार का कोई नंबर नहीं दिखाता।",
  "aiaic.contact.state.with_buyer_no_number":
    "आपने ख़ुद खरीदार को फ़ोन करना चुना। AIAIC इस समय इस बिक्री के लिए खरीदार का कोई नंबर नहीं दिखा रहा।",
  "aiaic.contact.buyer_keeps_it":
    "अगर आपने इस खरीदार को फ़ोन किया है, तो आपका नंबर खरीदार के पास है: AIAIC उसे वापस नहीं ले सकता। अगर वे आपको परेशान करें, तो नीचे शिकायत करें।",
  "aiaic.contact.state.aiaic_waiting":
    "AIAIC का कोई व्यक्ति आपको {hint} पर ख़त्म होने वाले आपके नंबर पर फ़ोन करेगा।",
  "aiaic.contact.state.aiaic_tried":
    "AIAIC के किसी व्यक्ति ने {day} को आपको फ़ोन करने की कोशिश की, पर बात नहीं हो पाई। आपका नंबर {hint} पर ख़त्म होता है: ग़लत हो तो बदलें।",
  "aiaic.contact.state.aiaic_talking": "AIAIC के किसी व्यक्ति ने {day} को आपसे बात की।",
  "aiaic.contact.state.aiaic_arranged": "AIAIC की मदद से तय हुआ: माल {day} को उठाया जाएगा।",
  "aiaic.contact.state.aiaic_arranged_no_day": "AIAIC की मदद से तय हुआ।",
  "aiaic.contact.state.aiaic_gave_up":
    "AIAIC आपके {hint} पर ख़त्म होने वाले नंबर पर संपर्क नहीं कर पाया। नंबर जाँचें, या फिर से चुनें।",
  "aiaic.contact.state.aiaic_practice":
    "आपने AIAIC का व्यक्ति चुना। यह अभ्यास की बिक्री है: AIAIC इसके लिए कोई नंबर नहीं रखता, और कोई फ़ोन नहीं करता।",
  "aiaic.contact.call_code":
    "AIAIC से असली फ़ोन करने वाला पहले आपको ये चार अंक बताता है: {code}। अगर फ़ोन करने वाला इन्हें न बताए, तो वह AIAIC नहीं है: फ़ोन काट दें।",
  "aiaic.contact.seen.none": "AIAIC के कर्मचारियों ने आपका नंबर नहीं देखा है।",
  "aiaic.contact.seen.one": "AIAIC के कर्मचारियों ने आपका नंबर एक बार देखा, {day} को।",
  "aiaic.contact.seen.many": "AIAIC के कर्मचारियों ने आपका नंबर {n} बार देखा, आख़िरी बार {day} को।",
  "aiaic.contact.state.number_unreadable.aiaic_arranges":
    "इस बिक्री के लिए आपका नंबर पढ़ा नहीं जा सका। संपर्क के लिए उसे फिर से लिखें।",
  "aiaic.contact.state.number_unreadable.with_buyer":
    "AIAIC इस समय इस खरीदार का नंबर नहीं दिखा सकता। माल उठाना और भुगतान कैसे तय हो, यह फिर से चुनें।",
  "aiaic.contact.state.other":
    "इस बिक्री के बारे में आपसे संपर्क कैसे हो, यह AIAIC के पास ऐसे रूप में है जिसके लिए इस ऐप के पास शब्द नहीं हैं।",
  "aiaic.contact.ended.stopped":
    "आपने {day} को इस बिक्री के लिए अपना नंबर देना बंद किया। AIAIC इसके लिए आपका कोई नंबर नहीं रखता।",
  "aiaic.contact.ended.order_called_off":
    "यह बिक्री रद्द हो गई, इसलिए AIAIC इसके लिए आपका कोई नंबर नहीं रखता।",
  "aiaic.contact.ended.sale_over":
    "यह बिक्री पूरी हो गई: AIAIC अब आपका नंबर किसी को नहीं दिखाता, और उसे अपने रिकॉर्ड से मिटा देता है।",
  "aiaic.contact.ended.buyer_number_removed":
    "AIAIC ने इस खरीदार का नंबर दिखाना बंद कर दिया। माल उठाना और भुगतान कैसे तय हो, यह फिर से चुनें।",
  "aiaic.contact.ended.number_unreadable":
    "इस बिक्री के लिए आपका नंबर पढ़ा नहीं जा सका, इसलिए यह ख़त्म हुआ। संपर्क के लिए फिर से चुनें।",
  "aiaic.contact.ended.other": "इस बिक्री के बारे में आपसे संपर्क का तरीका ख़त्म हो गया है।",
  "aiaic.contact.ended.practice":
    "इस अभ्यास की बिक्री के बारे में आपसे संपर्क का तरीका ख़त्म हो गया है। AIAIC ने इसके लिए कोई नंबर नहीं रखा था।",
  "aiaic.contact.stop": "मेरा नंबर देना बंद करें",
  "aiaic.contact.stopped":
    "आपने अपना नंबर देना बंद किया। AIAIC ने उसे अपने रिकॉर्ड से मिटा दिया है।",
  "aiaic.contact.stopped_practice":
    "आपने इसे बंद किया। यह अभ्यास की बिक्री है: AIAIC ने इसके लिए कोई नंबर नहीं रखा था।",
  "aiaic.contact.not_sharing": "इस बिक्री के लिए आपका नंबर नहीं दिया जा रहा है।",
  "aiaic.contact.report": "खरीदार की शिकायत करें",
  "aiaic.contact.report.title": "इस खरीदार के बारे में शिकायत करें",
  "aiaic.contact.report.why": "क्या हुआ?",
  "aiaic.contact.report.reason.calls_too_often": "बहुत बार फ़ोन करते हैं",
  "aiaic.contact.report.reason.calls_about_other_things":
    "इस बिक्री के अलावा दूसरी बातों के लिए फ़ोन या संदेश करते हैं",
  "aiaic.contact.report.reason.pressure_on_the_sale": "कीमत या बिक्री बदलने के लिए दबाव डालते हैं",
  "aiaic.contact.report.reason.abuse_or_threat": "बुरा बोलते हैं या धमकी देते हैं",
  "aiaic.contact.report.reason.asked_for_otp_or_money": "ओटीपी, पिन या पैसे माँगे",
  "aiaic.contact.report.reason.buyer_not_answering": "खरीदार का नंबर जवाब नहीं देता",
  "aiaic.contact.report.reason.other": "कुछ और",
  "aiaic.contact.report.speak_q": "क्या AIAIC आपकी शिकायत के बारे में इस खरीदार से बात कर सकता है?",
  "aiaic.contact.report.keep_only": "नहीं: बस मेरी शिकायत दर्ज रखें",
  "aiaic.contact.report.may_speak": "हाँ: AIAIC इस खरीदार से बात कर सकता है",
  "aiaic.contact.report.speak_note":
    "अगर AIAIC खरीदार से बात करता है, तो खरीदार अंदाज़ा लगा सकता है कि शिकायत आपकी है। AIAIC आपका नाम, आपका गाँव या आपका नंबर खरीदार को कभी नहीं देता।",
  "aiaic.contact.report.stop_too": "मेरा नंबर देना भी बंद करें",
  "aiaic.contact.report.send": "शिकायत भेजें",
  "aiaic.contact.report.close": "बंद करें",
  "aiaic.contact.report.danger": "अगर आपको इस समय ख़तरा है, तो {emergency} पर फ़ोन करें।",
  "aiaic.contact.report.done": "आपकी शिकायत AIAIC तक पहुँच गई। AIAIC का कोई व्यक्ति इसे देखेगा।",
  "aiaic.contact.report.done_keep_only": "AIAIC इस बारे में इस खरीदार से बात नहीं करेगा।",
  "aiaic.contact.report.not_kept":
    "पिछले एक दिन की इस बिक्री के बारे में आपकी शिकायतें AIAIC के पास पहले से हैं, इसलिए यह दर्ज नहीं की गई।",
  "aiaic.contact.report.stopped_too": "आपने अपना नंबर देना बंद किया।",
  "aiaic.contact.refused.contact_path_off":
    "इस बिक्री के लिए AIAIC संपर्क की आपकी पसंद नहीं लेता। कुछ भी रखा नहीं गया।",
  "aiaic.contact.refused.contact_not_configured":
    "इस बिक्री के लिए AIAIC संपर्क की आपकी पसंद नहीं लेता। कुछ भी रखा नहीं गया।",
  "aiaic.contact.refused.with_buyer_not_offered":
    "ख़ुद खरीदार को फ़ोन करना इस बिक्री के लिए नहीं दिया जाता: {why}",
  "aiaic.contact.refused.aiaic_not_offered":
    "AIAIC के व्यक्ति का आपको फ़ोन करना इस बिक्री के लिए नहीं दिया जाता: {why}",
  "aiaic.contact.refused.order_closed":
    "यह बिक्री पूरी हो गई है या रद्द हो गई है: इसके लिए कुछ चुनना नहीं है।",
  "aiaic.contact.refused.notice_changed":
    "आपके नंबर के बारे में AIAIC के शब्द बदल गए हैं: इन्हें नीचे फिर से पढ़ें, फिर दोबारा चुनें। कुछ भी रखा नहीं गया।",
  "aiaic.contact.refused.phone_not_a_mobile_number":
    "यह 10 अंकों का मोबाइल नंबर नहीं लगता। जाँचकर फिर से लिखें।",
  "aiaic.contact.refused.number_required":
    "AIAIC के व्यक्ति को आपको फ़ोन करने के लिए 10 अंकों का मोबाइल नंबर चाहिए। उसे फिर से लिखें।",
  "aiaic.contact.refused.read_back_required":
    'दिखाया गया नंबर जाँचें, फिर "हाँ, यह नंबर AIAIC को दें" दबाएँ।',
  "aiaic.contact.refused.no_number_for_this_choice":
    "इस पसंद के लिए AIAIC आपका कोई नंबर नहीं लेता।",
  "aiaic.contact.refused.number_on_a_rehearsal":
    "यह अभ्यास की बिक्री है: AIAIC इसके लिए कोई नंबर नहीं रखता। कुछ भी रखा नहीं गया।",
  "aiaic.contact.refused.too_many_changes":
    "पिछले एक दिन में इसे कई बार बदला गया: एक दिन बीतने पर फिर कोशिश करें। अपना नंबर देना आप कभी भी बंद कर सकते हैं।",
  "aiaic.contact.refused.reason_not_for_this_choice":
    "यह कारण तभी लागू होता है जब आपने ख़ुद खरीदार को फ़ोन करना चुना हो।",
  "aiaic.contact.refused.order_not_found": "यह बिक्री अब यहाँ नहीं है।",
  // push 3, lane LOC-ANN (14 Dec 2026): her location, the button, her searches
  "aiaic.location.button": "फोटो और मेरे स्थान से शुरू करें",
  "aiaic.location.button_lead":
    "आपकी फ़सल की फोटो और आपका फ़ोन इस समय कहाँ है, इनसे यह फ़ॉर्म भरा जाता है। आप हर चीज़ जाँचते हैं, और जाँचे बिना कुछ भी इस्तेमाल नहीं होता।",
  "aiaic.location.photo.title": "आपकी फ़सल की फोटो",
  "aiaic.location.photo.lead":
    "अपनी फ़सल की एक फोटो लें या चुनें। इसे सिर्फ़ आपकी फ़सल पहचानने के लिए जाँचा जाता है।",
  "aiaic.location.photo.skip": "फोटो के बिना आगे बढ़ें",
  "aiaic.location.photo.taken": "फोटो ली गई: आपका स्थान तय होने पर इसे जाँचा जाएगा।",
  "aiaic.location.place.title": "आपका स्थान",
  "aiaic.location.place.reading": "आपके स्थान के बारे में AIAIC की सूचना पढ़ी जा रही है…",
  "aiaic.location.place.asking": "आपके फ़ोन से पूछा जा रहा है कि वह कहाँ है…",
  "aiaic.location.place.finding": "आपका ज़िला और तालुका खोजा जा रहा है…",
  "aiaic.location.confirm.title": "क्या यह आपका स्थान है?",
  "aiaic.location.confirm.district": "ज़िला",
  "aiaic.location.confirm.taluka": "तालुका",
  "aiaic.location.confirm.pick_district": "अपना ज़िला चुनें",
  "aiaic.location.confirm.pick_taluka": "अपना तालुका चुनें",
  "aiaic.location.confirm.yes": "यह स्थान इस्तेमाल करें",
  "aiaic.location.check.title": "फोटो से आपकी फ़सल",
  "aiaic.location.result.title": "क्या मिला",
  "aiaic.location.result.crop": "फ़सल",
  "aiaic.location.result.place": "स्थान",
  "aiaic.location.result.found": "मिला",
  "aiaic.location.result.failed": "नहीं मिला",
  "aiaic.location.result.skipped": "छोड़ा",
  "aiaic.location.crop.found": "फ़सल मिली: {name}, जैसा आपने पक्का किया।",
  "aiaic.location.crop.off": "फ़सल नहीं मिली: फोटो जाँच इस समय उपलब्ध नहीं है।",
  "aiaic.location.crop.unreadable": "फ़सल नहीं मिली: फोटो पढ़ी नहीं जा सकी।",
  "aiaic.location.crop.not_sure": "फ़सल नहीं मिली: जाँच को पक्का नहीं था कि यह कौन सी फ़सल है।",
  "aiaic.location.crop.myself": "फ़सल छोड़ी: आपने इसे ख़ुद चुनना तय किया।",
  "aiaic.location.crop.no_photo": "फ़सल छोड़ी: आप फोटो के बिना आगे बढ़े।",
  "aiaic.location.place.found": "स्थान मिला: {place}, जैसा आपने पक्का किया।",
  "aiaic.location.place.not_shared": "स्थान नहीं मिला: आपके फ़ोन ने अपना स्थान नहीं बताया।",
  "aiaic.location.place.too_long":
    "स्थान नहीं मिला: आपके फ़ोन को यह बताने में बहुत समय लगा कि वह कहाँ है।",
  "aiaic.location.place.could_not_tell": "स्थान नहीं मिला: आपका फ़ोन नहीं बता सका कि वह कहाँ है।",
  "aiaic.location.place.cannot_ask":
    "स्थान नहीं मिला: यह पेज आपके फ़ोन से नहीं पूछ सकता कि वह कहाँ है।",
  "aiaic.location.place.nothing_near":
    "स्थान नहीं मिला: इस बिंदु के पास कोई ज़िला या तालुका नहीं मिला।",
  "aiaic.location.place.outside": "स्थान नहीं मिला: यह बिंदु महाराष्ट्र और मध्य प्रदेश के बाहर है।",
  "aiaic.location.place.unavailable": "स्थान नहीं मिला: स्थान खोजने की सेवा इस समय उपलब्ध नहीं है।",
  "aiaic.location.place.not_sent":
    "स्थान नहीं मिला: आपका स्थान नहीं भेजा गया, क्योंकि यह ऐप AIAIC तक ऐसे पते से पहुँचता है जो सुरक्षित नहीं है।",
  "aiaic.location.place.myself": "स्थान छोड़ा: आपने इसे ख़ुद चुनना तय किया।",
  "aiaic.location.fill.crop": "सूची से अपनी फ़सल चुनें",
  "aiaic.location.fill.place": "अपना ज़िला और तालुका चुनें",
  "aiaic.location.try_again": "फिर से कोशिश करें",
  "aiaic.location.fail.settings": "अपने फ़ोन को स्थान बताने देने का तरीका",
  "aiaic.location.fail.settings_text":
    "अपने ब्राउज़र की सेटिंग्स में साइट सेटिंग्स, फिर लोकेशन खोलें और इस साइट को अनुमति दें। फिर बटन दोबारा दबाएँ।",
  "aiaic.location.keep.continue": "आगे बढ़ें",
  "aiaic.location.keep.saving": "आपका स्थान रखा जा रहा है…",
  "aiaic.location.keep.kept": "आपका स्थान अगली बार के लिए रखा गया है।",
  "aiaic.location.keep.failed":
    "आपका स्थान रखा नहीं जा सका, इसलिए कुछ भी नहीं रखा गया। आपकी सलाह वही है।",
  "aiaic.location.keep.again":
    "AIAIC की सूचना बदल गई है: इसे दोबारा पढ़ें, और अगर आप फिर भी अपना स्थान रखना चाहते हैं तो बॉक्स पर निशान लगाएँ।",
  "aiaic.location.notice.version": "सूचना {version}",
  "aiaic.location.notice.read_in_own": "हिंदी में पढ़ें",
  "aiaic.location.notice.less": "कम दिखाएँ",
  "aiaic.location.notice.failed":
    "आपके स्थान के बारे में AIAIC की सूचना इस समय पढ़ी नहीं जा सकी, इसलिए आपका स्थान नहीं पूछा जा रहा।",
  "aiaic.location.privacy": "इस ऐप का गोपनीयता पेज",
  "aiaic.location.choose_myself": "ख़ुद चुनें",
  "aiaic.location.forget": "मेरा स्थान भूल जाएँ",
  "aiaic.location.forgotten": "आपका स्थान भुला दिया गया है।",
  "aiaic.location.kept.title": "आपका रखा हुआ स्थान",
  "aiaic.location.kept.line": "{place}, {day} को रखा गया",
  "aiaic.location.kept.phone_line": "{place}, सिर्फ़ इस फ़ोन पर रखा गया",
  "aiaic.location.consents.title": "आपके स्थान से जुड़ी सहमतियाँ",
  "aiaic.location.consent.line": "{purpose}: {day} को सहमति, सूचना {version}",
  "aiaic.location.consent.ended": "{day} को समाप्त",
  "aiaic.location.purpose.keep_account": "मेरे खाते के साथ रखा",
  "aiaic.location.purpose.keep_phone": "इस फ़ोन पर रखा",
  "aiaic.location.purpose.use_once": "एक बार इस्तेमाल किया",
  "aiaic.location.trip.from.phone": "इस फ़ोन के स्थान से ({place})",
  "aiaic.location.trip.from.kept": "आपके रखे हुए स्थान से ({place})",
  "aiaic.location.trip.change": "बदलें",
  "aiaic.location.trip.fell_back.phone":
    "इस फ़ोन का स्थान इस यात्रा के लिए इस्तेमाल नहीं हो सका, इसलिए इसे पहले की तरह आपके ज़िले से नापा गया है।",
  "aiaic.location.trip.fell_back.kept":
    "आपका रखा हुआ स्थान इस यात्रा के लिए इस्तेमाल नहीं हो सका, इसलिए इसे पहले की तरह आपके ज़िले से नापा गया है।",
  "aiaic.location.your_location.phone": "इस फ़ोन का स्थान",
  "aiaic.location.your_location.kept": "आपका रखा हुआ स्थान",
  "aiaic.location.trip.too_near.phone":
    "यह मंडी इस फ़ोन के स्थान पर ही है: इतनी छोटी यात्रा AIAIC नाप नहीं सकता। इसके लिए ढुलाई वाले से पूछें।",
  "aiaic.location.trip.too_near.kept":
    "यह मंडी आपके रखे हुए स्थान पर ही है: इतनी छोटी यात्रा AIAIC नाप नहीं सकता। इसके लिए ढुलाई वाले से पूछें।",
  "aiaic.transport.note.from_your_location":
    "आपके स्थान से नापा गया, वह स्थान लगभग {rounded_m} मीटर तक कम सटीक किया हुआ।",
  "aiaic.transport.note.from_your_location.phone":
    "इस फ़ोन के स्थान से नापा गया, वह स्थान लगभग {rounded_m} मीटर तक कम सटीक किया हुआ।",
  "aiaic.transport.note.from_your_location.kept":
    "आपके रखे हुए स्थान से नापा गया, वह स्थान लगभग {rounded_m} मीटर तक कम सटीक किया हुआ।",
  "aiaic.transport.note.near_your_location":
    "मंडी आपके स्थान के पास है: इतने छोटे सफ़र में आपके स्थान को कम सटीक करने से दूरी बदल सकती है।",
  "aiaic.transport.note.near_your_location.phone":
    "मंडी इस फ़ोन के स्थान के पास है: इतने छोटे सफ़र में उस स्थान को कम सटीक करने से दूरी बदल सकती है।",
  "aiaic.transport.note.near_your_location.kept":
    "मंडी आपके रखे हुए स्थान के पास है: इतने छोटे सफ़र में उस स्थान को कम सटीक करने से दूरी बदल सकती है।",
  "aiaic.transport.note.near_your_location_warehouse":
    "गोदाम आपके स्थान के पास है: इतने छोटे सफ़र में आपके स्थान को कम सटीक करने से दूरी बदल सकती है।",
  "aiaic.transport.note.near_your_location_warehouse.phone":
    "गोदाम इस फ़ोन के स्थान के पास है: इतने छोटे सफ़र में उस स्थान को कम सटीक करने से दूरी बदल सकती है।",
  "aiaic.transport.note.near_your_location_warehouse.kept":
    "गोदाम आपके रखे हुए स्थान के पास है: इतने छोटे सफ़र में उस स्थान को कम सटीक करने से दूरी बदल सकती है।",
  "aiaic.refused.aiaic_location_needs_https":
    "आपका स्थान नहीं भेजा गया: यह ऐप AIAIC तक ऐसे पते से पहुँचता है जो सुरक्षित नहीं है। सूची से अपना स्थान चुनें।",
  "aiaic.refused.location_needs_sign_in": "अपना स्थान अपने खाते के साथ रखने के लिए साइन इन करें।",
  "aiaic.searches.sell_this": "यह फ़सल बेचें",
  "aiaic.searches.title": "आपकी खोजों से",
  "aiaic.searches.scratch": "शुरू से शुरू करें",
  "aiaic.searches.note":
    "सिर्फ़ इस फ़ोन पर रखा गया: पिछले 30 दिनों में आपके आख़िरी 10 जवाबों की फ़सल, ज़िला, तालुका और राज्य, हर एक अपने दिन के साथ (समय कभी नहीं, आपका स्थान कभी नहीं)।",
  "aiaic.searches.forget": "मेरी खोजें भूल जाएँ",
  "aiaic.searches.forgotten": "आपकी खोजें भुला दी गई हैं।",
  "aiaic.location.cancel": "फ़ॉर्म पर वापस जाएँ",
  "aiaic.location.done.fill": "फ़ॉर्म में भरें",
  "aiaic.location.done.to_form": "फ़ॉर्म पर आगे बढ़ें",
  "aiaic.location.photo.checking_on": "देख रहे हैं कि फोटो से जाँच चालू है या नहीं…",
  "aiaic.location.photo.off":
    "फोटो से जाँच इस समय उपलब्ध नहीं है, इसलिए फोटो नहीं माँगी जाती। आगे आपका स्थान।",
  "aiaic.location.check.another": "सूची से दूसरी फ़सल",
  "aiaic.location.check.use_another": "यह फ़सल इस्तेमाल करें",
  "aiaic.location.crop.not_on_list":
    "फ़सल नहीं मिली: जाँच ने जो फ़सल बताई, वह आपके ज़िले की सूची में नहीं है।",
  "aiaic.location.crop.no_list":
    "फ़सल नहीं मिली: ज़िला न मिलने से, जाँच ने जो फ़सल बताई उसे किसी सूची से मिलाया नहीं जा सका।",
  "aiaic.location.crop.too_large": "फ़सल नहीं मिली: फोटो भेजने के लिए बहुत बड़ी थी।",
  "aiaic.location.confirm.state": "राज्य: {state}",
  "aiaic.location.from.aiaic_places": "सबसे नज़दीकी तालुका कस्बा, {km} किमी",
  "aiaic.location.from.aiaic_places_plain": "सबसे नज़दीकी तालुका कस्बा",
  "aiaic.location.from.geoapify": "नक्शा सेवा का स्थान",
  "aiaic.location.from.carved_district": "नया ज़िला",
  "aiaic.location.from.nearest_district_centre": "सबसे नज़दीकी ज़िला मुख्यालय",
  "aiaic.location.notice.changed":
    "आपके स्थान के बारे में सूचना बदल गई है, इसलिए आपका स्थान इस्तेमाल नहीं हुआ। उसे फिर से पढ़ें: आप उस पर सहमति दे सकते हैं, या अपना ज़िला और तालुका ख़ुद चुन सकते हैं।",
  "aiaic.location.keep_again.place":
    "आपने इस फ़ोन पर जो स्थान रखा था ({place}), वह फ़ोन से हटा दिया गया। उसे फिर से रखना हो तो नीचे दी गई सूचना पढ़ें और बॉक्स पर निशान लगाएँ।",
  "aiaic.location.kept.loading": "आपका रखा हुआ स्थान पढ़ रहे हैं…",
  "aiaic.location.kept.failed": "आपका रखा हुआ स्थान अभी पढ़ा नहीं जा सका।",
  "aiaic.location.kept.account": "आपके AIAIC खाते के साथ रखा गया: {place}।",
  "aiaic.location.kept.phone":
    "सिर्फ़ इस फ़ोन पर रखा गया: {place}। इस फ़ोन का इस्तेमाल करने वाला कोई भी इसे देख सकता है।",
  "aiaic.location.kept.days": "रखा गया: {kept}; आख़िरी इस्तेमाल: {used}।",
  "aiaic.location.kept.removed": "{days} दिन इस्तेमाल न होने पर हटा दिया जाता है।",
  "aiaic.location.kept.agree_again":
    'आपके स्थान के बारे में सूचना बदल गई है, इसलिए जब तक आप फिर से सहमति नहीं देते, आपका रखा हुआ स्थान इस्तेमाल नहीं होता: "फोटो और मेरे स्थान से शुरू करें" दबाएँ और स्थान पक्का करने के बाद रखने वाला बॉक्स चुनें, या इसे यहाँ भुला दें।',
  "aiaic.location.kept.none":
    'आपके लिए कोई स्थान नहीं रखा गया है। रखना हो तो "फोटो और मेरे स्थान से शुरू करें" दबाएँ और स्थान पक्का करने के बाद रखने वाला बॉक्स चुनें।',
  "aiaic.location.kept.none_no_button": "आपके लिए कोई स्थान नहीं रखा गया है।",
  "aiaic.location.kept.agree_again_no_button":
    "आपके स्थान के बारे में सूचना बदल गई है, इसलिए जब तक आप फिर से सहमति नहीं देते, आपका रखा हुआ स्थान इस्तेमाल नहीं होता। आप इसे यहाँ भुला सकते हैं।",
  "aiaic.location.forget_failed": "आपका स्थान अभी भुलाया नहीं जा सका। बटन फिर से दबाएँ।",
  "aiaic.location.consent.none": "आपके स्थान के बारे में कोई सहमति दर्ज नहीं है।",
  "aiaic.location.consent.version": "सूचना {version}",
  "aiaic.location.consent.when":
    "{language} में दिखाई गई; सहमति: {given}; आख़िरी इस्तेमाल: {used}।",
  "aiaic.location.consent.standing": "यह लागू है।",
  "aiaic.location.consent.ended_on": "समाप्त: {day}: {why}।",
  "aiaic.location.consent.why.forgotten": "आपने अपना स्थान भुलाने का चुनाव किया",
  "aiaic.location.consent.why.swept": "इस्तेमाल न होने पर इसे हटा दिया गया",
  "aiaic.location.consent.why.account_erased": "खाता मिटा दिया गया",
  "aiaic.location.consent.why.device_forgotten": "यह फ़ोन भुला दिया गया",
  "aiaic.location.consent.why.superseded": "आपने नई सूचना पर सहमति दी",
  // PUSH 6 (25 Dec 2026): machine drafts for a native reader (D10).
  "aiaic.start.change": "बदलें",
  "aiaic.start.district.find": "अपना ज़िला खोजें",
  "aiaic.start.crop.find": "अपनी फ़सल खोजें",
  "aiaic.start.crop.line": "{mandis}, ताज़ा भाव {day}",
  "aiaic.start.crop.more": "और फ़सलें ({n})",
  "aiaic.start.crop.unknown":
    "आपके ज़िले की मंडियाँ किन फ़सलों के भाव देती हैं, यह अभी पढ़ा नहीं जा सका, इसलिए सूची की हर फ़सल यहाँ है।",
  "aiaic.sellwhere.averages.title": "औसत के साथ आज का भाव",
  "aiaic.sellwhere.averages.none": "इस जवाब के साथ औसत नहीं दिखाया जा सका।",
  "aiaic.sellwhere.averages.district": "आपका ज़िला: {place}",
  "aiaic.sellwhere.averages.state": "आपका राज्य: {place}",
  "aiaic.sellwhere.averages.average": "औसत",
  "aiaic.sellwhere.averages.a_quintal": "प्रति क्विंटल",
  "aiaic.sellwhere.averages.high": "सबसे ऊँचा",
  "aiaic.sellwhere.averages.low": "सबसे कम",
  "aiaic.sellwhere.averages.where_when": "{mandi} में, {day} को",
  "aiaic.sellwhere.averages.withheld": "नहीं दिखाया: बहुत कम भाव दर्ज हुए।",
  "aiaic.sellwhere.averages.source": "स्रोत: {source}",
  "aiaic.sellwhere.averages.no_history":
    "यहाँ दिखाने के लिए महीनों या सालों के भाव हमारे पास नहीं हैं।",
  "aiaic.sellwhere.averages.period": "{from} से {to} तक के भाव",
  "aiaic.store.start_month.title": "किसी दूसरे महीने में भंडारण शुरू करें तो",
  "aiaic.store.start_month.lead":
    "जिस महीने भंडारण शुरू करेंगे वह महीना चुनें: पिछले सालों में उस महीने का भाव, और तब से रखने पर क्या हुआ।",
  "aiaic.store.start_month.reading": "वह महीना पढ़ रहे हैं…",
  "aiaic.store.start_month.source": "स्रोत: {source}",
  "aiaic.store.start_month.none": "देखने के लिए महीना चुनें।",
  "aiaic.fact.careful": "सावधान",
  "aiaic.fact.whose": "आँकड़ा किसका: {whose}",
  "aiaic.fact.source": "स्रोत: {source}",
  "aiaic.fact.date": "तारीख: {date}",
  "aiaic.brief.title": "एक नज़र में आज का दिन",
  "aiaic.brief.for": "{district} में {crop}",
  "aiaic.brief.purpose":
    "आपके ज़िले और फ़सल के लिए हमारे जवाबों से: वहाँ की मंडियों का दर्ज भाव, क्या करें और किससे सावधान रहें, हर एक का भरोसा, स्रोत और दिन के साथ।",
  "aiaic.brief.choose":
    "अपना ज़िला और फ़सल चुनें, तो यहाँ एक नज़र में आज का दिन दिखेगा: भाव, क्या करें और किससे सावधान रहें।",
  "aiaic.brief.choose.go": "ज़िला और फ़सल चुनें",
  "aiaic.brief.do_title": "जवाबों से: क्या करें और क्या न करें",
  "aiaic.brief.do": "करें",
  "aiaic.brief.careful": "सावधान",
  "aiaic.brief.no_lines":
    "आज आगे रखने लायक पक्का कोई जवाब यहाँ नहीं है; हर जवाब नीचे, उसके भरोसे के साथ है।",
  "aiaic.brief.must_read": "कदम उठाने से पहले पढ़ें: {n} पंक्तियाँ",
  "aiaic.brief.must_read.one": "कदम उठाने से पहले पढ़ें: {n} पंक्ति",
  "aiaic.brief.must_read.hide": "ये पंक्तियाँ छिपाएँ",
  "aiaic.brief.tiles_title": "यहाँ आपकी फ़सल के लिए हर जवाब",
  "aiaic.brief.price": "{district} की मंडियों में {crop}",
  "aiaic.brief.price_none": "इस ज़िले के लिए इस फ़सल का भाव हमारे पास नहीं है।",
  "aiaic.brief.a_quintal": "प्रति क्विंटल",
  "aiaic.brief.indications": "यहाँ {crop} के बारे में हमारे पास क्या है",
  "aiaic.brief.not_answered": "यहाँ आपकी फ़सल के लिए जवाब नहीं",
  "aiaic.brief.risks_link": "{crop} से आपकी आय के जोखिम",
  "aiaic.brief.failed": "एक नज़र में आज का दिन अभी पढ़ा नहीं जा सका।",
  "aiaic.brief.not_offered":
    "आपके ज़िले की सूची में यह फ़सल नहीं है, इसलिए इसका एक नज़र वाला दिन नहीं है। दूसरी फ़सल चुनें।",
  "aiaic.risks.title": "आपकी आय के जोखिम",
  "aiaic.risks.purpose":
    "इस फ़सल से आपकी कमाई घटा सकने वाले भाव, मौसम, पानी और भंडारण का नुकसान, हर एक अपने स्रोत और तारीख के साथ, और जो पता नहीं है वह।",
  "aiaic.risks.choose":
    "पहले अपना ज़िला और फ़सल चुनें: फिर यह पन्ना वहाँ उस फ़सल से आपकी आय के जोखिम दिखाएगा।",
  "aiaic.risks.uncalibrated":
    "कृषि वैज्ञानिकों ने इसे जाँचा नहीं है: इसे दर्ज आँकड़ों की जानकारी की तरह पढ़ें, वादे की तरह नहीं।",
  "aiaic.risks.held": "यहाँ खोजी गई {of} बातों में से {held} हमारे पास हैं।",
  "aiaic.risks.not_held": "हमारे पास क्या नहीं है",
  "aiaic.risks.not_offered":
    "आपके ज़िले की सूची में यह फ़सल नहीं है, इसलिए यहाँ इसके जोखिम नहीं दिखाए गए। सूची से फ़सल चुनें।",
  "aiaic.risks.link": "इस फ़सल से आपकी आय के जोखिम",
  "aiaic.wxstrip.title": "आपकी फ़सल और मौसम",
  "aiaic.wxstrip.lead":
    "पहले आपकी फ़सल का अपना बुवाई का समय और पानी की ज़रूरत; उसके नीचे आपके ज़िले का मौसम, वहाँ की हर फ़सल के लिए एक जैसा।",
  // PUSH 10 (28 Dec 2026): paying a warehouse through AIAIC. Machine drafts for a native reader (D10).
  "aiaic.wpay.title": "AIAIC के ज़रिए गोदाम को भुगतान करें",
  "aiaic.wpay.intro":
    "अगर आप इनमें से किसी गोदाम में अपनी फ़सल रखते हैं, तो उसका अपना भंडारण शुल्क यहाँ चुका सकते हैं। AIAIC उसमें कुछ नहीं जोड़ता।",
  "aiaic.wpay.practice_said": "अभ्यास: कोई पैसा नहीं हिलता।",
  "aiaic.wpay.practice_line":
    "यह अभ्यास खाता है: यहाँ आप कुछ भी दबाएँ, कोई पैसा न लिया जाता है, न भेजा जाता है। आज की तरह गोदाम को पैसे खुद दें।",
  "aiaic.wpay.not_open":
    "AIAIC अभी गोदाम का पैसा न लेता है, न भेजता है: केवल अभ्यास चलता है। आज की तरह गोदाम को पैसे खुद दें।",
  "aiaic.wpay.not_open_list": "हर गोदाम का अपना शुल्क, जैसा उसने AIAIC को बताया:",
  "aiaic.wpay.not_on_server":
    "AIAIC अभी यहाँ गोदाम का भुगतान नहीं लेता। आज की तरह गोदाम को पैसे खुद दें।",
  "aiaic.wpay.none":
    "यहाँ अभी कोई गोदाम AIAIC के ज़रिए भुगतान नहीं लेता। आज की तरह गोदाम को पैसे खुद दें।",
  "aiaic.wpay.reading": "जिन गोदामों को भुगतान कर सकते हैं, उन्हें पढ़ रहे हैं…",
  "aiaic.wpay.flow": "गोदाम को भुगतान, एक-एक कदम",
  "aiaic.wpay.step.warehouse": "कौन-सा गोदाम",
  "aiaic.wpay.step.quantity": "वहाँ कितना रखते हैं",
  "aiaic.wpay.step.months": "कितने महीनों के लिए",
  "aiaic.wpay.step.notice": "पढ़ें और सहमति दें",
  "aiaic.wpay.step.check": "जाँचें और चुकाएँ",
  "aiaic.wpay.choose": "वह गोदाम चुनें जहाँ आप अपनी फ़सल रखते हैं।",
  "aiaic.wpay.choice": "{name}, {district}: {fee}",
  "aiaic.wpay.choice_plain": "{name}: {fee}",
  "aiaic.wpay.fee.quintal": "प्रति क्विंटल प्रति माह {rate}",
  "aiaic.wpay.fee.bag": "प्रति बोरी ({kg} किलो) प्रति माह {rate}",
  "aiaic.wpay.fee.bag_plain": "प्रति बोरी प्रति माह {rate}",
  "aiaic.wpay.per.quintal": "प्रति क्विंटल {rate}",
  "aiaic.wpay.per.bag": "प्रति बोरी {rate}",
  "aiaic.wpay.handling.once": "माल संभालना: {rate}, एक बार",
  "aiaic.wpay.handling.none": "माल संभालना: गोदाम कुछ नहीं लेता",
  "aiaic.wpay.handling.not_stated": "माल संभालना: गोदाम ने नहीं बताया। गोदाम से पूछें।",
  "aiaic.wpay.charged.at_deposit": "माल रखते समय वह शुल्क लेता है।",
  "aiaic.wpay.charged.monthly": "वह हर महीने शुल्क लेता है।",
  "aiaic.wpay.charged.at_withdrawal": "माल निकालते समय वह शुल्क लेता है।",
  "aiaic.wpay.stated.tariff_card": "उसकी दर-सूची पर बताया ({day})",
  "aiaic.wpay.stated.written_word": "लिखकर बताया ({day})",
  "aiaic.wpay.stated.receipt": "उसकी रसीद पर बताया ({day})",
  "aiaic.wpay.stated.other": "AIAIC को बताया ({day})",
  "aiaic.wpay.wdra.found":
    "डब्ल्यूडीआरए की सूची में यह पंजीकरण इस नाम से है: {name}, {until} तक वैध (भंडारण विकास एवं विनियामक प्राधिकरण की {list} की सूची की AIAIC के पास की प्रति)",
  "aiaic.wpay.wdra.found_lapsed":
    "डब्ल्यूडीआरए की सूची में यह पंजीकरण इस नाम से है: {name}, {until} तक वैध, इसलिए आज वैध नहीं (भंडारण विकास एवं विनियामक प्राधिकरण की {list} की सूची की AIAIC के पास की प्रति)",
  "aiaic.wpay.wdra.found_plain":
    "डब्ल्यूडीआरए की सूची में यह पंजीकरण इस नाम से है: {name} (भंडारण विकास एवं विनियामक प्राधिकरण की {list} की सूची की AIAIC के पास की प्रति)",
  "aiaic.wpay.wdra.not_in_copy":
    "डब्ल्यूडीआरए क्रमांक {wh_id}: भंडारण विकास एवं विनियामक प्राधिकरण की {list} की सूची की AIAIC के पास की प्रति में नहीं है। उस प्रति में केवल संस्थाओं के गोदाम हैं।",
  "aiaic.wpay.wdra.not_in_copy_plain":
    "डब्ल्यूडीआरए क्रमांक {wh_id}: भंडारण विकास एवं विनियामक प्राधिकरण की सूची की AIAIC के पास की प्रति में नहीं है। उस प्रति में केवल संस्थाओं के गोदाम हैं।",
  "aiaic.wpay.wdra.none": "इस गोदाम का डब्ल्यूडीआरए क्रमांक नहीं दिया गया।",
  "aiaic.wpay.wdra.same_operator": "AIAIC की टीम ने जाँचा कि यह पंजीकरण इसी गोदाम का है।",
  "aiaic.wpay.qty.quintal": "वहाँ कितने क्विंटल रखते हैं?",
  "aiaic.wpay.qty.bag": "वहाँ {kg} किलो की कितनी बोरियाँ रखते हैं?",
  "aiaic.wpay.qty.bag_plain": "वहाँ कितनी बोरियाँ रखते हैं?",
  "aiaic.wpay.qty.hint_quintal": "ऊपर के कदमों से आपकी मात्रा; अलग मात्रा रखते हों तो बदलें।",
  "aiaic.wpay.qty.hint_bag": "यह गोदाम बोरी के हिसाब से शुल्क लेता है: बोरियों की संख्या दें।",
  "aiaic.wpay.qty.error_number": "संख्या दें, उदाहरण के लिए 12.5।",
  "aiaic.wpay.qty.error_whole": "बोरियों की पूरी संख्या दें, उदाहरण के लिए 20।",
  "aiaic.wpay.qty.error_range": "0.01 से 1,00,000 के बीच की संख्या दें।",
  "aiaic.wpay.bags": "{n} बोरियाँ ({kg} किलो की)",
  "aiaic.wpay.bags.one": "1 बोरी ({kg} किलो की)",
  "aiaic.wpay.bags_plain": "{n} बोरियाँ",
  "aiaic.wpay.bags_plain.one": "1 बोरी",
  "aiaic.wpay.months.ask": "अभी कितने महीनों का भुगतान करते हैं?",
  "aiaic.wpay.months.hint": "कम महीने यानी कम राशि। उतना ही चुकाएँ जितना आप दे सकें।",
  "aiaic.wpay.months.best":
    "ऊपर के उत्तर के अनुसार भंडारण के लिए {months} सबसे अच्छे: आपके लिए चुने गए हैं। चाहें तो बदलें।",
  "aiaic.wpay.fee_above":
    "इस गोदाम की दर, क्विंटल पर महीने की {its}, ऊपर का उत्तर जिस क्विंटल पर महीने की {answer} दर से निकाला गया उससे ज़्यादा है: यहाँ रखने पर उत्तर में बताए से कम फ़ायदा हो सकता है।",
  "aiaic.wpay.months.one": "1 महीना",
  "aiaic.wpay.months.n": "{n} महीने",
  "aiaic.wpay.agree": "मैंने यह पढ़ा और मुझे मंज़ूर है।",
  "aiaic.wpay.agree_first": "पहले सहमति का निशान लगाएँ।",
  "aiaic.wpay.agreed": "आपने सूचना से सहमति दी",
  "aiaic.wpay.no_notice":
    "AIAIC की सूचना नहीं आई, इसलिए अभी कुछ नहीं चुकाया जा सकता। बाद में फिर कोशिश करें।",
  "aiaic.wpay.part.warehouse": "गोदाम",
  "aiaic.wpay.part.quantity": "मात्रा",
  "aiaic.wpay.part.months": "महीने",
  "aiaic.wpay.part.notice": "आपकी सहमति",
  "aiaic.wpay.part.amount": "चुकाना है",
  "aiaic.wpay.sum.storage": "भंडारण: {amount} ({fee} × {quantity} × {months})",
  "aiaic.wpay.sum.handling": "माल संभालना: {amount} ({rate} × {quantity}, एक बार)",
  "aiaic.wpay.sum.nothing_added": "AIAIC इसमें कोई कमीशन या कर नहीं जोड़ता।",
  "aiaic.wpay.check.months_paid_now":
    "आपके चुने सभी महीनों का पैसा बटन दबाते ही एक साथ चुकाया जाता है। गोदाम को भुगतान हो जाने के बाद जिन महीनों का उपयोग न हो, उनका पैसा यहाँ वापस नहीं मिलता।",
  "aiaic.wpay.sum.reading": "AIAIC राशि निकाल रहा है…",
  "aiaic.wpay.sum_why.whole_bags_only":
    "यह गोदाम बोरी के हिसाब से शुल्क लेता है: बोरियों की पूरी संख्या दें।",
  "aiaic.wpay.sum_why.other": "AIAIC ने इसके लिए राशि नहीं दी: मात्रा और महीने जाँचें।",
  "aiaic.wpay.press.practice": "{amount} चुकाने का अभ्यास करें",
  "aiaic.wpay.press.real": "{amount} चुकाएँ",
  "aiaic.wpay.press.practice_plain": "चुकाने का अभ्यास करें",
  "aiaic.wpay.press.real_plain": "चुकाएँ",
  "aiaic.wpay.done.practice":
    "अभ्यास: न कुछ लिया गया, न भेजा गया। आपका ब्योरा नीचे है, और आपके भुगतान पेज पर भी।",
  "aiaic.wpay.done.real":
    "AIAIC आपका भुगतान गोदाम के लिए रोककर रखता है। आपका ब्योरा नीचे है, और आपके भुगतान पेज पर भी।",
  "aiaic.wpay.to_payments": "अपना भुगतान पेज खोलें",
  "aiaic.wpay.receipt.title": "आपके भुगतान का AIAIC के पास का ब्योरा",
  "aiaic.wpay.receipt.ref": "{day} का ब्योरा, AIAIC संदर्भ",
  "aiaic.wpay.receipt.what": "{crop} · {quantity} · {months}",
  "aiaic.wpay.receipt.not_theirs":
    "यह AIAIC का ब्योरा है, गोदाम की रसीद नहीं: अपनी फ़सल के लिए गोदाम की अपनी रसीद संभालकर रखें।",
  "aiaic.wpay.receipt.practice_fallback": "यह भुगतान नहीं है: आज की तरह गोदाम को पैसे खुद दें।",
  "aiaic.wpay.line.paid_practice": "अभ्यास का ब्योरा बना: {day}",
  "aiaic.wpay.line.paid": "आपने AIAIC को भुगतान किया: {day}",
  "aiaic.wpay.line.deposit_warehouse": "गोदाम ने आपका {quantity} जमा होना दर्ज किया: {day}",
  "aiaic.wpay.line.deposit_team": "AIAIC की टीम ने आपका {quantity} जमा होना दर्ज किया: {day}",
  "aiaic.wpay.line.deposit_waits": "गोदाम में आपका माल जमा होने का ब्योरा: अभी नहीं।",
  "aiaic.wpay.line.word": "आपने बताया कि माल जमा किया: {day}",
  "aiaic.wpay.line.word_before": "आपने बताया कि माल जमा किया, गोदाम के ब्योरे से पहले: {day}",
  "aiaic.wpay.line.deposit_short":
    'गोदाम ने {quantity} दर्ज किया, आपके चुकाए {paid} से कम। यह सही न हो तो "समस्या है" दबाएँ।',
  "aiaic.wpay.line.confirm_waits":
    'अभी पुष्टि नहीं हुई: माल वहाँ पहुँचने पर "मैंने माल जमा किया" दबाएँ।',
  "aiaic.wpay.line.paid_out_practice":
    "गोदाम को भुगतान का ब्योरा (अभ्यास: कोई पैसा नहीं हिला): {day}",
  "aiaic.wpay.line.paid_out": "गोदाम को भुगतान हुआ: {day}",
  "aiaic.wpay.line.paid_out_waits": "गोदाम को अभी भुगतान नहीं हुआ।",
  "aiaic.wpay.line.cancelled": "आपने इसे रद्द किया: {day}। इसके लिए गोदाम को कुछ नहीं दिया जाता।",
  "aiaic.wpay.problem.open": "आपने समस्या बताई: {kind}। AIAIC की टीम ने उसे अभी सुलझाया नहीं है।",
  "aiaic.wpay.problem.settled": "आपकी समस्या ({kind}) AIAIC की टीम ने सुलझाई: {day}",
  "aiaic.wpay.problem.kind.not_received": "गोदाम को माल नहीं मिला",
  "aiaic.wpay.problem.kind.quantity_differs": "मात्रा अलग है",
  "aiaic.wpay.problem.kind.fee_differs": "शुल्क अलग है",
  "aiaic.wpay.problem.kind.other": "कुछ और",
  "aiaic.wpay.word.deposited": "मैंने माल जमा किया",
  "aiaic.wpay.word.deposited_note":
    "माल गोदाम में पहुँचने पर ही दबाएँ: आपके बताने पर AIAIC की टीम गोदाम को भुगतान कर सकती है।",
  "aiaic.wpay.word.deposited_ask": "क्या आपका माल अभी गोदाम में है?",
  "aiaic.wpay.word.deposited_yes": "हाँ, माल वहाँ है",
  "aiaic.wpay.word.not_yet": "अभी नहीं",
  "aiaic.wpay.word.problem": "समस्या है",
  "aiaic.wpay.word.problem_ask": "क्या समस्या है?",
  "aiaic.wpay.word.problem_who":
    "आप यहाँ जो चुनें, उसे केवल AIAIC की टीम पढ़ती है: गोदाम को नहीं बताया जाता कि आपने क्या कहा।",
  "aiaic.wpay.word.problem_paid":
    "गोदाम को पहले ही भुगतान हो चुका है: आप जो बताएँ, उसे AIAIC की टीम पढ़ती है।",
  "aiaic.wpay.word.cancel": "यह भुगतान रद्द करें",
  "aiaic.wpay.word.cancel_ask": "यह भुगतान रद्द करें? इसके लिए गोदाम को कुछ नहीं दिया जाएगा।",
  "aiaic.wpay.word.cancel_practice": "अभ्यास: लौटाने को कोई पैसा नहीं है।",
  "aiaic.wpay.word.cancel_real": "आपका पैसा आपको वापस मिलता है।",
  "aiaic.wpay.word.cancel_yes": "हाँ, रद्द करें",
  "aiaic.wpay.word.keep": "रहने दें",
  "aiaic.wpay.word.said": "दर्ज हुआ।",
  "aiaic.wpay.mine.title": "AIAIC के ज़रिए गोदामों के भुगतान",
  "aiaic.wpay.mine.title_practice": "गोदामों को अभ्यास के भुगतान",
  "aiaic.wpay.mine.not_read": "गोदामों को आपके भुगतान अभी पढ़े नहीं जा सके।",
  "aiaic.wpay.refused.consent_required": "पहले सहमति का निशान लगाएँ। कुछ भी नहीं रखा गया।",
  "aiaic.wpay.refused.whole_bags_only":
    "यह गोदाम बोरी के हिसाब से शुल्क लेता है: बोरियों की पूरी संख्या दें। कुछ भी नहीं रखा गया।",
  "aiaic.wpay.refused.amount_out_of_range":
    "यह राशि AIAIC के एक भुगतान की सीमा से बाहर है (₹1 से ₹10,00,000)। कुछ भी नहीं रखा गया।",
  "aiaic.wpay.refused.warehouse_not_found":
    "यह गोदाम अब AIAIC के ज़रिए भुगतान के लिए उपलब्ध नहीं है। कुछ भी नहीं रखा गया।",
  "aiaic.wpay.refused.warehouse_not_taking_payments":
    "यह गोदाम अभी AIAIC के ज़रिए भुगतान नहीं ले रहा: आज की तरह खुद भुगतान करें, या दूसरा चुनें। कुछ भी नहीं रखा गया।",
  "aiaic.wpay.refused.practice_and_real_never_meet":
    "अभ्यास खाता केवल अभ्यास वाले गोदाम को भुगतान करता है। कुछ भी नहीं रखा गया।",
  "aiaic.wpay.refused.warehouse_payments_off":
    "AIAIC अभी गोदाम का पैसा न लेता है, न भेजता है: केवल अभ्यास चलता है। आज की तरह गोदाम को पैसे खुद दें। कुछ भी नहीं रखा गया।",
  "aiaic.wpay.refused.warehouse_payments_not_ready":
    "AIAIC अभी गोदाम का पैसा न लेता है, न भेजता है: केवल अभ्यास चलता है। आज की तरह गोदाम को पैसे खुद दें। कुछ भी नहीं रखा गया।",
  "aiaic.wpay.refused.warehouse_fee_not_stated":
    "इस गोदाम का बताया शुल्क AIAIC के पास नहीं है, इसलिए AIAIC के ज़रिए भुगतान नहीं हो सकता। कुछ भी नहीं रखा गया।",
  "aiaic.wpay.refused.payment_already_held":
    "इस गोदाम के लिए आपका एक भुगतान पहले से रुका हुआ है (नीचे): दोबारा चुकाने से पहले उसे रद्द करें, या गोदाम को भुगतान होने तक रुकें। कुछ भी नहीं रखा गया।",
  "aiaic.wpay.refused.payment_not_found": "यह भुगतान अब यहाँ नहीं है।",
  "aiaic.wpay.refused.payment_cancelled":
    "यह भुगतान रद्द हो चुका है: इसके लिए गोदाम को कुछ नहीं दिया जाता।",
  "aiaic.wpay.refused.already_said": "आप पहले ही बता चुके हैं कि माल जमा किया।",
  "aiaic.wpay.refused.word_before_record":
    "आप पहले ही बता चुके हैं। गोदाम आपका माल दर्ज कर ले, तब फिर से बताएँ।",
  "aiaic.wpay.refused.already_paid_out": "इस भुगतान के लिए गोदाम को पहले ही भुगतान हो चुका है।",
  "aiaic.wpay.refused.cannot_cancel_paid":
    "इस भुगतान के लिए गोदाम को पहले ही भुगतान हो चुका है, इसलिए यहाँ रद्द नहीं हो सकता। मदद टैब पर AIAIC की टीम को बताएँ।",
  "aiaic.wpay.refused.problem_kind_required": "समस्या कौन-सी है, चुनें।",
  // PUSH 13 (1 Jan 2027): crop pictures and her own photo. Machine drafts for a native reader (D10); फ़ोटो is a borrowed
  // word (D10_borrowed_words_D2.md: तस्वीर or छायाचित्र the native choice).
  "aiaic.pic.sample": "नमूना चित्र",
  "aiaic.pic.sample_legend":
    "नमूना चित्र दिखाता है कि फ़सल कैसी दिखती है; यह आपकी अपनी फ़सल नहीं है।",
  "aiaic.pic.yours": "आपकी फ़ोटो",
  "aiaic.pic.alt_yours": "इस फ़सल की आपकी फ़ोटो",
  "aiaic.pic.none_held": "चित्र उपलब्ध नहीं",
  "aiaic.pic.not_loaded": "चित्र नहीं दिखा",
  "aiaic.pic.credits": "चित्रों का श्रेय ({n})",
  "aiaic.pic.public_domain": "सार्वजनिक क्षेत्र",
  "aiaic.pic.author_unnamed": "(चित्र के पन्ने पर लेखक का नाम नहीं)",
  "aiaic.pic.change.resized": "आकार छोटा किया",
  "aiaic.pic.change.cropped": "4:3 में काटकर आकार छोटा किया",
  "aiaic.pic.add": "अपनी फ़ोटो जोड़ें",
  "aiaic.pic.add_lead":
    "चाहें तो: आपकी फ़सल की फ़ोटो खरीदारों को फ़सल दिखाती है। फ़ोटो के बिना भी माल बिक्री के लिए रखा जा सकता है।",
  "aiaic.pic.q": "यह फ़ोटो आपके माल के साथ दिखाएँ, ताकि खरीदारों को फ़सल दिखे?",
  "aiaic.pic.yes": "हाँ, दिखाएँ",
  "aiaic.pic.not_now": "अभी नहीं",
  "aiaic.pic.what": "इसका मतलब क्या है",
  "aiaic.pic.again":
    "आपके हाँ कहने के बाद फ़ोटो के बारे में AIAIC के शब्द बदले हैं: उन्हें पढ़ें और फिर से चुनें।",
  "aiaic.pic.not_now_done": "आपके माल के साथ नमूना चित्र दिखेगा। यह फ़ोन 30 दिन फिर नहीं पूछेगा।",
  "aiaic.pic.will_show": "आपकी फ़ोटो आपके माल के साथ दिखेगी।",
  "aiaic.pic.dont_add": "यह फ़ोटो न जोड़ें",
  "aiaic.pic.dont_add_done": "यह फ़ोटो आपके माल के साथ नहीं जाएगी: खरीदारों को नमूना चित्र दिखेगा।",
  "aiaic.pic.only_you": "यह फ़ोटो सिर्फ़ आपको दिखती है: यह आपके फ़ोन पर ही रहती है।",
  "aiaic.pic.sending": "आपकी फ़ोटो माल में जोड़ी जा रही है...",
  "aiaic.pic.added": "आपकी फ़ोटो माल में जुड़ गई।",
  "aiaic.pic.failed":
    "आपकी फ़ोटो माल में नहीं जुड़ी। आपका माल नमूना चित्र के साथ बिक्री के लिए रखा गया है।",
  "aiaic.pic.refused.photo_type_not_taken":
    "इस तरह की फ़ोटो इस्तेमाल नहीं हो सकती: कैमरा बटन से फ़ोटो लें।",
  "aiaic.pic.refused.photo_too_large":
    "यह फ़ोटो बहुत बड़ी है (12 एमबी से ज़्यादा): कैमरा बटन से नई फ़ोटो लें।",
  "aiaic.pic.refused.photo_too_many_pixels":
    "यह फ़ोटो बहुत बड़ी है (40 मेगापिक्सेल से ज़्यादा): कैमरा बटन से नई फ़ोटो लें।",
  "aiaic.pic.refused.photo_not_readable": "यह फ़ोटो पढ़ी नहीं जा सकी: कैमरा बटन से नई फ़ोटो लें।",
  "aiaic.pic.refused.photo_too_small":
    "यह फ़ोटो दिखाने के लिए बहुत छोटी है: कैमरा बटन से नई फ़ोटो लें।",
  "aiaic.pic.refused.photo_busy":
    "अभी बहुत सारी फ़ोटो पढ़ी जा रही हैं: एक मिनट बाद फिर कोशिश करें।",
  "aiaic.pic.refused.photo_too_many":
    "आपने थोड़े समय में बहुत सारी फ़ोटो भेजी हैं: कुछ मिनट रुकें, फिर कोशिश करें।",
  "aiaic.pic.refused.photo_consent_needed":
    "फ़ोटो दिखाने के लिए आपकी हाँ अभी दर्ज नहीं है, इसलिए कुछ नहीं रखा गया।",
  "aiaic.pic.line.shown_both":
    "खरीदारों को, और आपकी बिक्री पर AIAIC के साझेदारों को, आपकी फ़ोटो दिखती है।",
  "aiaic.pic.line.shown_buyers": "खरीदारों को आपकी फ़ोटो दिखती है।",
  "aiaic.pic.line.shown_partners": "आपकी बिक्री पर AIAIC के साझेदारों को आपकी फ़ोटो दिखती है।",
  "aiaic.pic.line.waiting":
    "खरीदारों को दिखने से पहले आपकी फ़ोटो AIAIC की जाँच का इंतज़ार कर रही है।",
  "aiaic.pic.line.team_only": "आपकी फ़ोटो अभी सिर्फ़ आपको और AIAIC की टीम को दिखती है।",
  "aiaic.pic.line.sample": "खरीदारों को फ़सल का नमूना चित्र दिखता है।",
  "aiaic.pic.not_fit.shows_a_person":
    "AIAIC की टीम ने आपकी फ़ोटो हटाई: इसमें कोई व्यक्ति दिखता लगता है। आप सिर्फ़ फ़सल की फ़ोटो जोड़ सकते हैं।",
  "aiaic.pic.not_fit.house_or_number":
    "AIAIC की टीम ने आपकी फ़ोटो हटाई: इसमें घर या गाड़ी का नंबर दिखता लगता है। आप सिर्फ़ फ़सल की फ़ोटो जोड़ सकते हैं।",
  "aiaic.pic.not_fit.another_crop":
    "AIAIC की टीम ने आपकी फ़ोटो हटाई: इसमें दूसरी फ़सल दिखती लगती है। आप इस माल की फ़सल की फ़ोटो जोड़ सकते हैं।",
  "aiaic.pic.not_fit.not_clear":
    "AIAIC की टीम ने आपकी फ़ोटो हटाई: इसमें फ़सल साफ़ नहीं दिखती। आप ज़्यादा साफ़ फ़ोटो जोड़ सकते हैं।",
  "aiaic.pic.add_another": "दूसरी फ़ोटो जोड़ें",
  "aiaic.pic.remove": "यह फ़ोटो हटाएँ",
  "aiaic.pic.removed": "आपकी फ़ोटो इस माल से हटाई गई। अब खरीदारों को नमूना चित्र दिखता है।",
  "aiaic.pic.stop": "मेरी फ़ोटो दिखाना बंद करें",
  "aiaic.pic.stopped":
    "आपकी फ़ोटो अब नहीं दिखाई जातीं, और AIAIC उन्हें मिटाता है। जिस खरीदार ने कोई पहले देखी, उसे वह याद रह सकती है।",
  "aiaic.pic.on_phone_only": "फ़सल जाँच की आपकी फ़ोटो, इस बिक्री के लिए इस फ़ोन पर रखी गई।",
  "aiaic.share.photo.title": "आपके माल के साथ आपकी फ़सल की फ़ोटो",
  "aiaic.share.photo.on": "आपकी फ़सल की फ़ोटो: माल के साथ दिखाई जाती हैं",
  "aiaic.share.photo.off": "आपकी फ़सल की फ़ोटो: नहीं दिखाई जातीं",
  "aiaic.share.photo.how":
    "बिक्री के पन्ने पर आप फ़ोटो जोड़ते हैं; आपकी हाँ से वह उस माल के साथ दिखती है।",
  "aiaic.share.photo.q": "अपनी फ़सल की फ़ोटो माल के साथ दिखाएँ?",
  "aiaic.share.photo.yes": "मेरी फ़ोटो मेरे माल के साथ दिखाएँ",
  "aiaic.share.photo.done_on": "आपकी फ़ोटो अब आपके माल के साथ दिखती हैं।",
  "aiaic.share.photo.on_held": "आपने हाँ कहा, पर आपकी फ़ोटो अभी नहीं दिखाई जातीं:",
  "aiaic.share.why.photo_switched_off":
    "AIAIC की टीम ने खरीदारों और साझेदारों के लिए किसानों की फ़ोटो बंद की हैं।",
  "aiaic.share.why.photo_not_open_yet":
    "किसान की फ़ोटो दिखाना अभी शुरू नहीं हुआ है: वकील और मराठी व हिंदी के मूल पाठकों के ये शब्द पढ़ लेने पर AIAIC इसे शुरू करता है।",
};
