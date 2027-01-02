/**
 * HER COPIES OF AIAIC'S RECORDED SAMPLES (push D2, 24 Dec 2026; the brief's part C, carried from AIAIC's D-437): each copy
 * is AIAIC's file at the commit its record names, by git blob id, and every file of the folder is accounted for.
 *
 * Run:  npx tsx tests/aiaic_copies_suite.ts   (AIAIC_TEST_JUNIT=<file.xml> also writes a JUnit file;
 *       AIAIC_TEST_ONLY=C1,C3 runs only the tests whose names start so; AIAIC_CHECKOUT=<a checkout of AIAIC> lets C2 read
 *       AIAIC's own tree at the named commit, read only; without it C2 is skipped and says so)
 *
 * - C1: each copy's bytes, as git stores them, are the blob id its record names (CRLF read as LF where git stores LF,
 *   byte for byte where the record says AIAIC's blob holds CRLF); the record's counts add up to its copies, the copies
 *   made again and the new ones (push 6, 25 Dec 2026) each said with its blob.
 * - C2: each copy's AIAIC file, at the commit the record names, is that blob (read from AIAIC's own tree).
 * - C3: every file of tests/fixtures/aiaic is a copy, one of her own recordings (named by its recorder's manifest), a
 *   file derived from one (said so), or a record; nothing else.
 * - C4: the folder's .gitattributes keeps byte for byte exactly the copies whose AIAIC blob holds CRLF.
 * - C5 (push 13, A-PIC5): ONE LIBRARY, IN AIAIC: no crop picture file (a `.webp`) is anywhere in her tree, and the copies of
 *   AIAIC's crop picture answers she reads (`crop_pictures_{en,mr,hi}.json`) are copies under her record, by blob id.
 *
 * WHAT IS READ: the copy record (tests/fixtures/aiaic/copied_from_aiaic.json), the files it names, her recordings'
 * manifests, the folder's .gitattributes; for C2 only, AIAIC's tree through git (no request leaves the machine).
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SUITE = "aiaic_copies_suite";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const FIXTURES = path.join(HERE, "fixtures", "aiaic");
const RECORD = "copied_from_aiaic.json";

// nothing leaves the machine: the suite reads files, and git for C2
globalThis.fetch = (async (input: string | URL | Request) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  throw new TypeError(`refused by the suite's guard: fetch ${url}`);
}) as typeof fetch;

// ------------------------------------------------------------------------------------------- the runner

type Result = { name: string; ok: boolean; ms: number; error?: string; skipped?: string };
const results: Result[] = [];
const tests: { name: string; run: () => void | string }[] = [];
const only = (process.env["AIAIC_TEST_ONLY"] ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
/** A test returns nothing when it ran, or the reason it could not run (said as skipped, never as passed). */
function test(name: string, run: () => void | string) {
  if (only.length && !only.some((o) => name.startsWith(o + " "))) return;
  tests.push({ name, run });
}
function ok(value: unknown, message: string): asserts value {
  assert.ok(value, message);
}

// ------------------------------------------------------------------------------------------- the record

type Copy = { from: string; blob: string; also_at?: string[]; bytes_kept?: string };
type Moved = {
  from: string;
  was_blob: string;
  now_blob: string;
  leaves_moved: number;
  where: string[];
};
type New = { from: string; blob: string; read_by: string };
type CopyRecord = {
  aiaic: { branch: string; commit: string; committed: string; subject: string };
  checked: {
    at: string;
    found: { equal_already: number; copied_again: number; copied_new?: number };
  };
  copied_again: Record<string, Moved>;
  copied_new?: Record<string, New>;
  files: Record<string, Copy>;
  not_copies: {
    manifests: Record<string, string>;
    derived: Record<string, string>;
    records: string[];
  };
};
const record = JSON.parse(fs.readFileSync(path.join(FIXTURES, RECORD), "utf-8")) as CopyRecord;

/** The blob id git gives these bytes. */
function blobId(bytes: Buffer): string {
  return createHash("sha1")
    .update(Buffer.concat([Buffer.from(`blob ${bytes.length}\0`, "utf-8"), bytes]))
    .digest("hex");
}
/** A copy's bytes as git stores them: a Windows checkout writes CRLF over a blob's LF (core.autocrlf), git stores LF. */
function storedBytes(name: string, copy: Copy): Buffer {
  const raw = fs.readFileSync(path.join(FIXTURES, name));
  if (copy.bytes_kept) return raw;
  return Buffer.from(raw.toString("latin1").replace(/\r\n/g, "\n"), "latin1");
}

// ------------------------------------------------------------------------------------------- the tests

test("C1 each copy is the blob its record names, read from its bytes as git stores them", () => {
  ok(/^[0-9a-f]{40}$/.test(record.aiaic.commit), "the record names AIAIC's commit in full");
  ok(record.aiaic.branch && record.aiaic.subject, "and its branch and subject");
  const names = Object.keys(record.files);
  const found = record.checked.found;
  assert.equal(
    names.length,
    found.equal_already + found.copied_again + (found.copied_new ?? 0),
    "the record's counts add up to its copies",
  );
  assert.equal(
    Object.keys(record.copied_new ?? {}).length,
    found.copied_new ?? 0,
    "each new copy is said under copied_new",
  );
  const wrong: string[] = [];
  for (const [name, copy] of Object.entries(record.files)) {
    ok(/^aiaic-frontend\/src\/test\//.test(copy.from), `${name}: AIAIC's recorded samples`);
    ok(/^[0-9a-f]{40}$/.test(copy.blob), `${name}: a blob id`);
    ok(fs.existsSync(path.join(FIXTURES, name)), `${name} is named by the record and is not here`);
    const got = blobId(storedBytes(name, copy));
    if (got !== copy.blob)
      wrong.push(`${name}: ${got.slice(0, 8)}, the record says ${copy.blob.slice(0, 8)}`);
  }
  assert.deepEqual(wrong, [], `copies that are not AIAIC's file:\n${wrong.join("\n")}`);
  // each copy made again says what it was and is now; what it is now is the copy's blob
  for (const [name, moved] of Object.entries(record.copied_again)) {
    const copy = record.files[name];
    ok(copy, `${name} was copied again and is not a copy`);
    assert.equal(moved.now_blob, copy.blob, `${name}: copied again as its blob`);
    assert.equal(moved.from, copy.from, `${name}: from the same file`);
    ok(moved.was_blob !== moved.now_blob, `${name}: copied again because its blob differed`);
  }
  // each new copy says what reads it, and is the copy's blob, from the same file; none was here before as a copy again
  for (const [name, added] of Object.entries(record.copied_new ?? {})) {
    const copy = record.files[name];
    ok(copy, `${name} is said to be new and is not a copy`);
    assert.equal(added.blob, copy.blob, `${name}: new as its blob`);
    assert.equal(added.from, copy.from, `${name}: from the same file`);
    ok(added.read_by, `${name}: what reads it`);
    ok(!(name in record.copied_again), `${name}: new, so not copied again`);
  }
});

test("C2 each copy's AIAIC file, at the commit the record names, is that blob (AIAIC's own tree, read only)", () => {
  const checkout = process.env["AIAIC_CHECKOUT"];
  if (!checkout) return "AIAIC_CHECKOUT not given: AIAIC's tree was not read";
  const listing = execFileSync(
    "git",
    ["-C", checkout, "ls-tree", "-r", record.aiaic.commit, "aiaic-frontend/src/test"],
    {
      encoding: "utf-8",
      maxBuffer: 256 * 1024 * 1024,
    },
  );
  const tree = new Map<string, string>();
  for (const line of listing.split("\n")) {
    const tab = line.indexOf("\t");
    if (tab < 0) continue;
    const [, type, blob] = line.slice(0, tab).split(" ");
    if (type === "blob" && blob) tree.set(line.slice(tab + 1), blob);
  }
  ok(tree.size > 0, "AIAIC's tree at the commit holds its recorded samples");
  const wrong: string[] = [];
  for (const [name, copy] of Object.entries(record.files))
    for (const at of [copy.from, ...(copy.also_at ?? [])]) {
      const theirs = tree.get(at);
      if (theirs !== copy.blob)
        wrong.push(`${name}: AIAIC's ${at} is ${theirs ?? "absent"} at the commit`);
    }
  assert.deepEqual(wrong, [], `copies that differ from AIAIC's tree:\n${wrong.join("\n")}`);
});

test("C3 every file here is a copy, one of her own recordings, derived from one, or a record: nothing else", () => {
  const own = new Set<string>();
  /** An entry of a recorder's manifest that says it was copied from AIAIC's tree is a copy: the record must hold it. */
  const copiedByManifest: string[] = [];
  for (const manifest of Object.keys(record.not_copies.manifests)) {
    ok(fs.existsSync(path.join(FIXTURES, manifest)), `${manifest}, named by the record, is here`);
    const m = JSON.parse(fs.readFileSync(path.join(FIXTURES, manifest), "utf-8")) as Record<
      string,
      unknown
    >;
    for (const part of ["files", "kept_from_an_earlier_server"])
      for (const [name, entry] of Object.entries(
        (m[part] as Record<string, { copied_from?: { file?: string } }> | undefined) ?? {},
      )) {
        const from = entry?.copied_from?.file;
        if (!from) {
          own.add(name);
          continue;
        }
        copiedByManifest.push(name);
        assert.equal(record.files[name]?.from, from, `${manifest} says ${name} is AIAIC's ${from}`);
      }
  }
  ok(copiedByManifest.length > 0, "the transport manifest's copies are read as copies");
  const unaccounted: string[] = [];
  const both: string[] = [];
  for (const name of fs.readdirSync(FIXTURES)) {
    if (!fs.statSync(path.join(FIXTURES, name)).isFile()) continue;
    const copy = name in record.files;
    const mine = own.has(name);
    if (copy && mine) both.push(name);
    if (
      !copy &&
      !mine &&
      !(name in record.not_copies.derived) &&
      !record.not_copies.records.includes(name)
    )
      unaccounted.push(name);
  }
  assert.deepEqual(unaccounted, [], `files here that are none of them:\n${unaccounted.join("\n")}`);
  assert.deepEqual(
    both,
    [],
    `files both a copy and one of her own recordings:\n${both.join("\n")}`,
  );
  for (const name of [...Object.keys(record.not_copies.derived), ...record.not_copies.records])
    ok(fs.existsSync(path.join(FIXTURES, name)), `${name}, named by the record, is here`);
});

test("C4 the folder's .gitattributes keeps byte for byte exactly the copies whose AIAIC blob holds CRLF", () => {
  const rules = fs
    .readFileSync(path.join(FIXTURES, ".gitattributes"), "utf-8")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));
  const kept = rules.filter((l) => /\s-text$/.test(l)).map((l) => l.replace(/\s+-text$/, ""));
  assert.equal(kept.length, rules.length, `every rule keeps a file's bytes: ${rules.join(" | ")}`);
  const named = Object.entries(record.files)
    .filter(([, c]) => c.bytes_kept)
    .map(([n]) => n)
    .sort();
  assert.deepEqual(
    [...kept].sort(),
    named,
    "the files kept byte for byte are the copies whose AIAIC blob holds CRLF",
  );
  for (const name of named) {
    const raw = fs.readFileSync(path.join(FIXTURES, name));
    ok(raw.includes(Buffer.from("\r\n")), `${name}: its bytes hold CRLF, as AIAIC's blob does`);
  }
});

test("C5 A-PIC5 one library, in AIAIC: no crop picture file (.webp) anywhere in her tree, and her copies of AIAIC's crop picture answers are copies under her record, by blob id", () => {
  const root = path.join(HERE, "..", "..");
  const found: string[] = [];
  const walk = (dir: string): void => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (
        e.name === "node_modules" ||
        e.name === ".git" ||
        e.name === ".output" ||
        e.name === ".nitro"
      )
        continue;
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.webp$/i.test(e.name)) found.push(path.relative(root, p));
    }
  };
  walk(root);
  assert.deepEqual(found, [], "her tree holds no picture file: AIAIC serves its one library");
  for (const lang of ["en", "mr", "hi"]) {
    const name = `crop_pictures_${lang}.json`;
    const copy = record.files[name];
    ok(copy, `${name} is a copy under her record`);
    assert.equal(
      copy.from,
      `aiaic-frontend/src/test/recorded_crop_pictures/${name}`,
      `${name}: AIAIC's recording`,
    );
    assert.equal(blobId(storedBytes(name, copy)), copy.blob, `${name}: AIAIC's blob`);
    ok(
      name in (record.copied_new ?? {}) || !(name in record.copied_again),
      `${name}: said as new, or equal already`,
    );
  }
});

// ------------------------------------------------------------------------------------------- run

function main() {
  const started = Date.now();
  for (const t of tests) {
    const t0 = Date.now();
    try {
      const skipped = t.run();
      if (typeof skipped === "string") {
        results.push({ name: t.name, ok: true, ms: Date.now() - t0, skipped });
        console.log(`SKIP ${t.name}: ${skipped}`);
      } else {
        results.push({ name: t.name, ok: true, ms: Date.now() - t0 });
        console.log(`PASS ${t.name}`);
      }
    } catch (e) {
      const error = e instanceof Error ? (e.stack ?? e.message) : String(e);
      results.push({ name: t.name, ok: false, ms: Date.now() - t0, error });
      console.log(`FAIL ${t.name}\n${error}`);
    }
  }
  const failed = results.filter((r) => !r.ok).length;
  const skipped = results.filter((r) => r.skipped).length;
  const junit = process.env["AIAIC_TEST_JUNIT"];
  if (junit) {
    const esc = (s: string) =>
      s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const cases = results
      .map(
        (r) =>
          `  <testcase classname="${SUITE}" name="${esc(r.name)}" time="${(r.ms / 1000).toFixed(3)}">` +
          (r.skipped ? `<skipped message="${esc(r.skipped)}"/>` : "") +
          (r.ok ? "" : `<failure message="failed">${esc(r.error ?? "")}</failure>`) +
          "</testcase>",
      )
      .join("\n");
    fs.writeFileSync(
      junit,
      `<?xml version="1.0" encoding="utf-8"?>\n<testsuite name="${SUITE}" tests="${results.length}" failures="${failed}" errors="0" skipped="${skipped}" timestamp="${new Date(started).toISOString()}" time="${((Date.now() - started) / 1000).toFixed(3)}">\n${cases}\n</testsuite>\n`,
      "utf-8",
    );
  }
  console.log(
    `\n${results.length - failed - skipped} passed, ${failed} failed, ${skipped} skipped, of ${results.length}`,
  );
  process.exit(failed ? 1 : 0);
}

main();
