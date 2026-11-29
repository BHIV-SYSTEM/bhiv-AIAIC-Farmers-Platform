/**
 * HER PAYOUT DETAILS ON THE STEP KIT, WHAT THE FORM HANDS THE KIT (29 Nov 2026; lane A2b, item 2): her boxes
 * (`destinationBoxes`) and the check's parts (`destinationParts`). `FromAiaicCard.tsx`'s `DestinationForm` draws them; the
 * trade suite's A52, A59, A62, A64 and A65 and the sell kit suite's KA21P hold them. Nothing here calls the network.
 */
import type { KitBox } from "@/components/farm/aiaic/kit/StepFlow";
import {
  bankBoxWords,
  destinationBoxRefusal,
  destinationName,
  type DestinationTyped,
} from "./aiaic-trade";

/** A box's refusal in her words: AIAIC's own code's line (`aiaic.refused.<code>`), as `ProblemCard` says it. */
const refusalKey = (code: string | null) => (code ? `aiaic.refused.${code}` : null);

type Say = (key: string, vars?: Record<string, string | number>) => string;

/**
 * HER BOXES ON THE KIT (lane A2b, item 2): the UPI ID; or the name (Cashfree's rule as its hint, always the same words:
 * never red, never a lock on Continue, AN-1), the account and the IFSC. Each holds what she typed (`now`, kept by the form
 * while the step is closed). What of each goes to the crisis reader is its part of `destinationWords`: the UPI ID and the
 * name as typed, the account's and the IFSC's words only (`bankBoxWords`: no digit, and no IFSC in its shape, ever goes to
 * the scan, RC-3, RC2-4). Each box's own refusal is `destinationRefusal`'s rule for it (`destinationBoxRefusal`), said by
 * the kit beside it on Continue, after the crisis reader. No box carries a browser rule, a type but text, or a length.
 */
export function destinationBoxes(
  t: Say,
  kind: "upi_id" | "bank_account",
  now: { upi: string; name: string; account: string; ifsc: string },
): KitBox[] {
  if (kind === "upi_id")
    return [
      {
        name: "upi",
        label: t("aiaic.dest.upi"),
        inputMode: "email",
        value: now.upi,
        words: (v) => v.trim() || null,
        check: (v) => refusalKey(destinationBoxRefusal("upi", v)),
        testid: "aiaic-dest-upi",
      },
    ];
  return [
    {
      name: "name",
      label: t("aiaic.dest.name"),
      hint: t("aiaic.dest.name_rule"),
      inputMode: "text",
      value: now.name,
      words: (v) => v.trim() || null,
      check: (v) => refusalKey(destinationBoxRefusal("name", v)),
      testid: "aiaic-dest-name",
    },
    {
      name: "account",
      label: t("aiaic.dest.account"),
      inputMode: "numeric",
      value: now.account,
      words: (v) => bankBoxWords(v, "")[0] ?? null,
      check: (v) => refusalKey(destinationBoxRefusal("account", v)),
      testid: "aiaic-dest-account",
    },
    {
      name: "ifsc",
      label: t("aiaic.dest.ifsc"),
      inputMode: "text",
      value: now.ifsc,
      words: (v) => bankBoxWords("", v)[0] ?? null,
      check: (v) => refusalKey(destinationBoxRefusal("ifsc", v)),
      testid: "aiaic-dest-ifsc",
    },
  ];
}

/** WHAT AIAIC WILL BE GIVEN, AT THE CHECK (lane A2b, item 2): each part as her press's `give` sends it (the UPI ID trimmed;
 *  the name's words joined by single spaces, the account without its spaces, the IFSC trimmed and in capitals). */
export function destinationParts(
  t: Say,
  f: DestinationTyped,
): { key: string; label: string; value: string }[] {
  if (f.kind === "upi_id")
    return [{ key: "upi", label: t("aiaic.dest.kind.upi_id"), value: f.upi.trim() }];
  return [
    { key: "name", label: t("aiaic.dest.name"), value: destinationName(f.name) },
    { key: "account", label: t("aiaic.dest.account"), value: f.account.replace(/\s/g, "") },
    { key: "ifsc", label: t("aiaic.dest.ifsc"), value: f.ifsc.trim().toUpperCase() },
  ];
}
