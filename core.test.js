import test from "node:test";
import assert from "node:assert/strict";
import {
  seed,
  calc,
  change,
  paid,
  due,
  today,
  greeting,
  words,
  sum,
  number,
  remaining,
} from "./core.js";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
test("Jakarta and Indonesian rupiah", () => {
  assert.equal(today(Date.parse("2026-01-01T17:00Z")), "2026-01-02");
  for (let [time, part] of [
    ["04:59", "evening"],
    ["05:00", "morning"],
    ["12:00", "afternoon"],
    ["17:00", "evening"],
  ])
    assert.equal(
      greeting(Date.parse("2026-01-02T" + time + ":00+07:00")),
      "Good " + part,
    );
  assert.equal(words(2450000), "dua juta empat ratus lima puluh ribu");
});
test("order, settlement, partial allocation, invoice snapshot, payments", () => {
  let d = seed(),
    date = today();
  let add = (key, data) => {
    d = change(d, { key, data });
    return d[key]?.[0]?.id;
  };
  let client = add("clients", { name: "Client" }),
    driver = add("drivers", { name: "Driver" }),
    account = add("accounts", { date, name: "Kas", balance: 0 });
  let order = add("orders", { name: "A", client, date }),
    trip = add("trips", {
      date,
      order,
      driver,
      vehicle: "v0",
      from: "A",
      to: "B",
      container: "1",
      price: 1250000,
      qty: 3,
      status: "Selesai",
    });
  add("advances", {
    date,
    trip,
    amount: 1000000,
    status: "Diberikan",
    account,
  });
  let settlement = {
    ...d.advances[0],
    status: "Selesai",
    settled: date,
    expenses: [{ name: "BBM", amount: 800000 }],
  };
  assert.throws(() => add("advances", settlement), /Konfirmasi/);
  settlement.confirmed = "Ya";
  add("advances", settlement);
  assert.deepEqual(
    d.cash.map((c) => c.amount),
    [200000, -1000000],
  );
  assert.throws(() => add("advances", settlement));
  add("profile", {
    ...d.profile,
    bank: "Test",
    verified: "Ya",
    address: "Test",
  });
  let line = { trip, date, container: "1", price: 1250000, qty: 1 };
  let bill = {
    name: number(d, date),
    date,
    due: date,
    receiver: "Client",
    address: "Test",
    client,
    status: "Terbit",
    lines: [line, { ...line, container: "2" }],
    withhold: 2,
  };
  let invoice = add("invoices", bill);
  assert.equal(remaining(d, trip), 1);
  assert.throws(() =>
    add("invoices", { ...bill, id: undefined, lines: [line] }),
  );
  assert.throws(() =>
    add("invoices", { ...bill, id: undefined, name: number(d, date) }),
  );
  add("profile", { ...d.profile, bank: "Changed" });
  assert.equal(JSON.parse(d.invoices[0].issuer).bank, "Test");
  let pay = { date, invoice, account, amount: 1000000, ref: "A" };
  add("payment", pay);
  assert.equal(due(d, d.invoices[0]), 1450000);
  assert.throws(() => add("payment", pay));
  assert.throws(() => add("payment", { ...pay, ref: "B", amount: 1450001 }));
  add("payment", { ...pay, ref: "B", amount: 1450000 });
  assert.equal(paid(d, d.invoices[0]), 2450000);
  assert.equal(due(d, d.invoices[0]), 0);
  assert.equal(sum(d.cash), 1650000);
});
test("RLS for tenants, readers and unknown emails", async () => {
  let db = new PGlite();
  await db.exec(readFileSync("schema.sql", "utf8"));
  await db.exec(
    "insert into workspaces(org) values('A'),('B');insert into members values('a','A','admin'),('b','B','reader');create role app;grant select on members to app; grant select,update on workspaces to app;set role app;set app.email='a'",
  );
  assert.deepEqual((await db.query("select org from workspaces")).rows, [
    { org: "A" },
  ]);
  await db.exec("update workspaces set version=1;set app.email='b'");
  await assert.rejects(db.exec("update workspaces set version=2"));
  await db.exec("set app.email='unknown'");
  assert.equal((await db.query("select * from workspaces")).rows.length, 0);
  await db.close();
});
test("two sessions cannot consume the same workspace version", async () => {
  const db = new PGlite();
  await db.exec(readFileSync("schema.sql", "utf8"));
  await db.exec("insert into workspaces(org) values ('rnl')");
  const save = () =>
    db.transaction(async (tx) => {
      const record = await tx.query(
        "select version from workspaces where org='rnl' for update",
      );
      if (record.rows[0].version !== 0) throw Error("stale");
      await tx.query("update workspaces set version=version+1 where org='rnl'");
    });
  const results = await Promise.allSettled([save(), save()]);
  assert.equal(results.filter((r) => r.status === "fulfilled").length, 1);
  assert.equal(
    results.find((r) => r.status === "rejected").reason.message,
    "stale",
  );
  await db.close();
});
test("withholding applies once across invoice lines", () => {
  const result = calc({
    lines: [500000, 500000, 700000, 800000].map((price) => ({ qty: 1, price })),
    withhold: 2,
  });
  assert.equal(result.subtotal, 2500000);
  assert.equal(result.pph, 50000);
  assert.equal(result.total, 2450000);
});
