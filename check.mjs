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
  await p.locator("aside footer").getByText("Mode lokal").waitFor();
  for (const href of await p
    .locator("link[rel~=icon],link[rel=apple-touch-icon]")
    .evaluateAll((els) => els.map((el) => el.href))) {
    const resp = await p.request.get(href);
    assert(resp.ok() && resp.headers()["content-type"].startsWith("image/"));
  }
  assert.equal(await p.locator("link[rel~=icon]").count(), 2);
  assert.equal(await p.locator(".fleet strong").count(), 6);
  assert.deepEqual(await p.locator(".metric b").allInnerTexts(), [
    "0 rit",
    "Rp 0",
    "Rp 0",
    "Rp 0",
  ]);
  let click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click(),
    f = (name) => p.locator("dialog").getByLabel(name, { exact: true }).first();
  await p.keyboard.press("Control+k");
  await f("Cari").fill("9322");
  await p.keyboard.press("Enter");

  await p.locator("dialog h2").filter({ hasText: "Detail Armada" }).waitFor();
  assert.match(await p.locator("dialog").innerText(), /B 9322 UOM/);
  await p.keyboard.press("Escape");
  await click("Aksi Cepat");
  await p.locator(".palette").getByText("Tambah Order").click();
  await f("Klien").waitFor();
  await p.keyboard.press("Escape");
  await click("Lengkapi profil perusahaan");
  await f("Alamat").fill("Alamat uji");
  await f("Bank, nomor rekening & nama pemilik").fill("Bank uji");
  await f("Rekening sudah diverifikasi").selectOption("Ya");
  await click("Simpan");
  await click("Atur saldo awal kas");
  await f("Nama").fill("Kas uji");
  await f("Jenis akun").selectOption("Kas");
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
  await p.locator(".mainstats button").last().click();
  await p.locator("tbody tr").first().click();
  await p.locator(".journey").waitFor();
  await p.keyboard.press("Escape");
  await click("Invoice & Piutang");
  await click("Buat Invoice");
  await p.setViewportSize({ width: 390, height: 844 });
  await click("Pratinjau A4");
  assert(await p.locator(".composer .paper").isVisible());
  await click("Form");
  await p.setViewportSize({ width: 1280, height: 900 });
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
    if (width === 390) {
      await click("Buka aksi cepat");
      await p.locator(".palette").getByText("Tambah Order").click();
      await f("Klien").waitFor();
      await click("Tutup");
    }
    for (let i = 0; i < 9; i++) {
      if (width === 390) await click("Lainnya");
      await p.locator("nav button").nth(i).click();
      await p.waitForTimeout(300);
      if (i === 2)
        assert.equal(await p.locator(".vehicles .cardAction").count(), 6);
      if (i === 3) await p.locator(".fundStart").waitFor();
      if (i === 4)
        assert.match(await p.locator(".overview").innerText(), /Saldo Kas/);
      if (i === 6) assert.equal(await p.locator(".clientNumbers").count(), 2);
      if (i === 8)
        assert.equal(await p.locator(".settingsGrid section").count(), 6);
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
