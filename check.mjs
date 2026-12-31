import { chromium } from "playwright";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
});
try {
  const p = await b.newPage();
  p.setDefaultTimeout(10000);
  let errors = [];
  p.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  p.on("dialog", (d) => d.accept());
  await p.goto(process.env.TEST_URL || "http://localhost:3000");
  await p.locator("header .user[aria-label='Penyimpanan lokal']").waitFor();
  assert.equal(await p.locator(".fleet strong").count(), 6);
  assert.deepEqual(await p.locator(".metric b").allTextContents(), [
    "0 rit",
    "0 invoice",
    "Rp 0",
    "Atur saldo",
  ]);
  let click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click(),
    f = (name) => p.locator("dialog").getByLabel(name, { exact: true }).first();
  await click("Lengkapi profil perusahaan");
  await f("Alamat").fill("Alamat uji");
  await f("Bank, nomor rekening & nama pemilik").fill("Bank uji");
  await f("Rekening sudah diverifikasi").selectOption("Ya");
  await click("Simpan");
  await click("Atur saldo awal kas");
  await f("Nama").fill("Kas uji");
  await click("Simpan");
  await click("Tambah sopir");
  await f("Nama").fill("Sopir uji");
  await click("Simpan");
  await p.reload();
  await p.getByText("3 dari 4 selesai").waitFor();
  await click("Tambah Order");
  await f("Klien").selectOption("gi");
  await f("Status").selectOption("Aktif");
  await click("Simpan");
  await click("Tambah Rit");
  for (let [l, v] of [
    ["Asal", "Test Origin"],
    ["Tujuan", "Jakarta"],
    ["Kontainer / DO", "DEMO-42"],
    ["Tarif (Rp)", "2500000"],
  ])
    await f(l).fill(v);
  await f("Sopir").selectOption({ index: 1 });
  await f("Status").selectOption("Selesai");
  await click("Simpan");
  await p.reload();
  await click("Invoice & Piutang");
  await click("Tambah Invoice");
  await f("Klien").selectOption("gi");
  await f("Alamat").fill("Jakarta");
  await p.locator("dialog button").filter({ hasText: "DEMO-42" }).click();
  await click("Terbitkan Invoice");
  await p.locator("input[type=file]").setInputFiles("public/logo.png");
  await p.getByText("Unduh bukti 1 (png)").waitFor();
  await click("Catat Pembayaran");
  await f("Referensi").fill("PART-1");
  await f("Akun kas / bank").selectOption({ index: 1 });
  await f("Nominal (Rp)").fill("500000");
  await click("Simpan");
  await p.locator("dialog").waitFor({ state: "hidden" });
  await p.locator("tbody tr").filter({ hasText: "Sebagian" }).first().click();
  await p.getByText("Sebagian · Sisa Rp 2.000.000").waitFor();
  await p.keyboard.press("Escape");
  for (let width of [1440, 390]) {
    await p.setViewportSize({ width, height: 900 });
    for (let i = 0; i < 9; i++) {
      if (width === 390) await click("Navigasi");
      await p.locator("nav button").nth(i).click();
      await p.waitForTimeout(250);
      assert(
        await p.evaluate(() => document.body.scrollWidth <= window.innerWidth),
        width + " overflow " + i,
      );
    }
  }
  await p.evaluate(() => {
    let d = JSON.parse(localStorage.getItem("rnl-local-v2"));
    d.invoices[0].lines = Array.from({ length: 85 }, (_, i) => ({
      ...d.invoices[0].lines[0],
      container: "TEST-" + i,
    }));
    localStorage.setItem("rnl-local-v2", JSON.stringify(d));
  });
  await p.setViewportSize({ width: 1280, height: 900 });
  await p.reload();
  await click("Invoice & Piutang");
  await p.locator("tbody tr").first().click();
  await p.locator(".paper").waitFor();
  let pdf = await p.pdf({ format: "A4" });
  let text = execFileSync("pdftotext", ["-", "-"], { input: pdf }).toString();
  assert(
    text.includes("TEST-84") &&
      text.includes("TEST-0") &&
      text.includes("Hormat") &&
      !text.includes("Dashboard"),
    text.slice(-300),
  );
  assert.deepEqual(errors, []);
  console.log(
    "Order, trip, invoice, payment, responsive navigation and multi-page print passed",
  );
} finally {
  await b.close();
}
