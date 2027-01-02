export const today = (time = Date.now()) =>
  new Date(time + 25200000).toISOString().slice(0, 10);
export const shift = (day, n) => today(Date.parse(day) + 86400000 * n);
export const greeting = (t = Date.now()) => {
  let h = new Date(t + 25200000).getUTCHours();
  return (
    "Good " +
    (h >= 5 && h < 12 ? "morning" : h >= 12 && h < 17 ? "afternoon" : "evening")
  );
};
export const sum = (rows, key = "amount") =>
  rows.reduce((a, b) => a + Number(b[key]), 0);
export const rp = (n) => "Rp " + Number(n).toLocaleString("id-ID");
export function words(n) {
  const w =
    "nol satu dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas".split(
      " ",
    );
  if (n < 12) return w[n];
  if (n < 20) return w[n - 10] + " belas";
  for (const [k, s] of [
    [1e15, "kuadriliun"],
    [1e12, "triliun"],
    [1e9, "miliar"],
    [1e6, "juta"],
    [1000, "ribu"],
    [100, "ratus"],
    [10, "puluh"],
  ])
    if (n >= k)
      return (
        (n < 2 * k && (k === 100 || k === 1000)
          ? "se"
          : words(Math.floor(n / k)) + " ") +
        s +
        (n % k ? " " + words(n % k) : "")
      );
}
export const tables = [
  "clients",
  "vehicles",
  "drivers",
  "orders",
  "trips",
  "advances",
  "accounts",
  "cash",
  "invoices",
  "rates",
];
export function seed() {
  return {
    ...Object.fromEntries(tables.map((k) => [k, []])),
    profile: {
      name: "PT Rimbang Nabolon Logistik",
      prefix: "INV/RNL",
      days: 7,
    },
    clients: [
      { id: "cc", name: "CCIS" },
      { id: "gi", name: "PT Giant Transporter Indonesia" },
    ],
    vehicles: [
      "B 9322 UOM",
      "T 9168 DC",
      "B 9794 TM",
      "B 9186 JG",
      "B 9628 SYL",
      "B 9655 VC",
    ].map((name, i) => ({ name, id: "v" + i, status: "Belum diatur" })),
    audit: [],
    read: [],
  };
}
export const find = (db, k, id) => db[k].find((a) => a.id === id);
export const paid = (db, i) => sum(db.cash.filter((c) => c.invoice === i.id));
export const due = (db, i) =>
  i.status === "Terbit" ? i.total - paid(db, i) : 0;
export const remaining = (db, id, except) =>
  find(db, "trips", id)?.qty -
  sum(
    db.invoices
      .filter((i) => i.id !== except && i.status === "Terbit")
      .flatMap((i) => i.lines.filter((l) => l.trip === id)),
    "qty",
  );
export function calc(i) {
  let subtotal = sum(i.lines.map((l) => ({ amount: l.qty * l.price })));
  const tax = (k) =>
    Number(
      (BigInt(Math.round((+i[k] || 0) * 100)) *
        BigInt(+i[k + "Base"] || subtotal) +
        5000n) /
        10000n,
    );
  let ppn = tax("vat"),
    pph = tax("withhold");
  return {
    subtotal,
    ppn,
    pph,
    total: subtotal + (+i.admin || 0) + ppn - pph - (+i.discount || 0),
  };
}
export function number(db, date) {
  let [year, m] = date.split("-"),
    suffix =
      "/" +
      db.profile.prefix +
      "/" +
      "I II III IV V VI VII VIII IX X XI XII".split(" ")[+m - 1] +
      "/" +
      year;
  let n = 1;
  while (
    db.invoices.some((i) => i.name === String(n).padStart(2, "0") + suffix)
  )
    n++;
  return String(n).padStart(2, "0") + suffix;
}
const check = (v, msg = "Periksa data wajib dan nominal.") => {
  if (!v) throw Error(msg);
};
const money = (x, min = 0) =>
  check(Number.isSafeInteger(x) && x >= min && x <= 9e14);
const date = (d) =>
  check(
    /^\d{4}-\d\d-\d\d$/.test(d) && shift(d, 0) === d,
    "Tanggal tidak valid",
  );
export function validateProof(file) {
  let match =
    /^data:(application\/pdf|image\/png|image\/jpeg);base64,([A-Za-z0-9+/]+=*)$/.exec(
      file,
    );
  check(
    match && match[2].length <= 2796204,
    "Pilih PDF, PNG atau JPEG maksimal 2 MB.",
  );
  let [, mime, b64] = match,
    raw = atob(b64);
  check(
    raw.length <= 2097152 &&
      raw.startsWith(
        {
          "application/pdf": "%PDF-",
          "image/png": "\x89PNG\r\n\x1a\n",
          "image/jpeg": "\xff\xd8\xff",
        }[mime],
      ),
    "Format berkas tidak sesuai.",
  );
  return { id: crypto.randomUUID(), ext: mime.split("/")[1] };
}
export function change(state, { key: k, data: x }, actor = "Perangkat ini") {
  let db = structuredClone(state);
  check(
    tables.includes(k) ||
      ["proof", "profile", "read", "payment", "cancel", "reverse"].includes(k),
  );
  check(x && typeof x === "object" && !Array.isArray(x));
  for (let [a, b] of Object.entries(x))
    check(
      !["__proto__", "constructor", "prototype"].includes(a) &&
        (["string", "number"].includes(typeof b) ||
          (((k === "invoices" && a === "lines") ||
            (k === "advances" && a === "expenses")) &&
            Array.isArray(b) &&
            b.every((o) =>
              Object.values(o).every((v) =>
                ["number", "string"].includes(typeof v),
              ),
            ))),
    );
  let id = x.id || crypto.randomUUID(),
    old = x.id && tables.includes(k) ? find(db, k, id) : null;
  const get = (key, id) => {
    let o = find(db, key, id);
    check(o, "Referensi tidak ditemukan");
    return o;
  };
  function cash(c) {
    date(c.date);
    check(
      c.date >= get("accounts", c.account).date,
      "Tanggal sebelum saldo awal",
    );
    money(Math.abs(c.amount), 1);
    db.cash.unshift({ ...c, id: crypto.randomUUID(), actor });
  }
  if (k === "read") {
    db.read.push(actor + x.name);
    return db;
  }
  if (k === "proof") {
    check(
      [
        "orders",
        "trips",
        "clients",
        "invoices",
        "cash",
        "advances",
        "vehicles",
      ].includes(x.parent),
    );
    get(x.parent, x.record);
    check(["jpeg", "pdf", "png"].includes(x.ext));
    db.proofs ??= [];
    db.proofs.push(x);
    x = { ...x, file: "" };
  } else if (k === "profile") {
    check(x.name && x.prefix);
    db.profile = x;
  } else if (k === "payment" || k === "cancel") {
    let i = get("invoices", x.invoice);
    check(i.status === "Terbit");
    if (k === "payment") {
      money(x.amount, 1);
      check(
        x.date >= i.date && x.amount <= due(db, i) && x.ref,
        "Periksa tanggal, referensi dan sisa tagihan",
      );
      check(
        !db.cash.some((c) => c.invoice === i.id && c.ref === x.ref),
        "Referensi pembayaran sudah ada",
      );
      cash({
        invoice: i.id,
        client: i.client,
        amount: x.amount,
        account: x.account,
        date: x.date,
        ref: x.ref,
        name: "Pembayaran " + i.name,
      });
    } else {
      check(
        !paid(db, i) && x.reason,
        "Invoice sudah dibayar atau alasan kosong",
      );
      i.reason = x.reason;
      i.status = "Batal";
    }
  } else if (k === "reverse") {
    let c = get("cash", x.ref);
    check(c.manual && !c.reversed && x.reason);
    c.reversed = x.reason;
    cash({
      account: c.account,
      amount: -c.amount,
      date: c.date,
      name: "Koreksi " + c.name,
      ref: c.id,
      client: c.client || "",
      trip: c.trip || "",
    });
  } else if (k === "cash") {
    check(["Masuk", "Keluar"].includes(x.direction));
    check(x.name);
    if (x.client) get("clients", x.client);
    if (x.trip) get("trips", x.trip);
    money(x.amount, 1);
    cash({
      name: x.name,
      date: x.date,
      client: x.client || "",
      trip: x.trip || "",
      amount: x.direction === "Keluar" ? -x.amount : x.amount,
      account: x.account,
      manual: "Ya",
      ref: x.ref || "",
    });
  } else {
    check(!x.id || old);
    if (
      [
        "clients",
        "vehicles",
        "drivers",
        "orders",
        "accounts",
        "invoices",
      ].includes(k)
    )
      check(
        x.name?.trim() &&
          !db[k].some(
            (o) =>
              o.id !== id &&
              o.name.toLowerCase() === x.name.trim().toLowerCase(),
          ),
        "Nama atau nomor kosong atau sudah digunakan",
      );
    if (
      ["orders", "trips", "accounts", "invoices", "advances", "rates"].includes(
        k,
      )
    )
      date(x.date);
    if (["orders", "rates", "invoices"].includes(k)) get("clients", x.client);
    if (k === "rates") {
      money(x.price);
      date(x.end);
      check(x.end >= x.date);
    }
    if (k === "accounts") {
      money(x.balance);
      check(!old || (old.date === x.date && old.balance === x.balance));
    }
    if (k === "orders")
      check(["Draft", "Aktif", "Dibatalkan"].includes(x.status || "Draft"));
    if (
      k === "orders" &&
      old &&
      db.trips.some((t) => t.order === id && t.status !== "Dibatalkan")
    )
      check(
        x.client === old.client && x.status !== "Dibatalkan",
        "Selesaikan relasi rit dulu",
      );
    if (k === "trips") {
      check(
        ["Draft", "Dijadwalkan", "Berjalan", "Selesai", "Dibatalkan"].includes(
          x.status,
        ),
      );

      let order = get("orders", x.order);
      check(order.status !== "Dibatalkan");
      x.client = order.client;
      if (x.vehicle) get("vehicles", x.vehicle);
      if (x.driver) get("drivers", x.driver);
      money(x.qty, 1);
      money(x.price);
      check(x.from && x.to && x.container);
      if (old) {
        check(remaining(db, id) === old.qty, "Rit sudah ditagih");
        if (db.advances.some((a) => a.trip === id))
          check(
            old.driver === x.driver &&
              old.order === x.order &&
              x.status !== "Dibatalkan",
            "Rit memiliki uang jalan",
          );
      }
    }
    if (k === "advances") {
      let t = get("trips", x.trip);
      check(t.driver && t.status !== "Dibatalkan", "Pilih rit dengan sopir");
      money(x.amount, 1);
      check(
        ["Draft", "Diberikan", "Selesai"].includes(x.status) &&
          old?.status !== "Selesai",
      );
      if (old?.status === "Diberikan")
        check(
          x.status === "Selesai" &&
            ["amount", "date", "trip", "account"].every((f) => x[f] === old[f]),
        );
      else if (x.status !== "Draft")
        cash({
          date: x.date,
          name: "Uang jalan",
          amount: -x.amount,
          account: x.account,
          trip: x.trip,
          advance: id,
          client: t.client,
        });
      if (x.status === "Selesai") {
        date(x.settled);
        check(x.settled >= x.date && x.expenses.length);
        x.expenses.forEach((e) => money(e.amount));
        let diff = x.amount - sum(x.expenses);
        if (diff)
          check(
            x.confirmed === "Ya",
            "Konfirmasi mutasi penyelesaian terlebih dahulu",
          );
        if (diff)
          cash({
            date: x.settled,
            name: diff > 0 ? "Pengembalian" : "Kekurangan",
            amount: diff,
            account: x.account,
            trip: x.trip,
            advance: id,
            client: t.client,
          });
      }
    }
    if (k === "invoices") {
      check(
        ["Draft", "Terbit"].includes(x.status) &&
          (!old || old.status === "Draft"),
        "Invoice terkunci",
      );
      let issued = x.status === "Terbit";
      date(x.due);
      check(x.due >= x.date && x.lines.length);
      for (let f of ["vat", "withhold"]) {
        check(!x[f] || (x[f] >= 0 && x[f] <= 100));
        money(x[f + "Base"] || 0);
      }
      money(x.admin || 0);
      money(x.discount || 0);
      for (let l of x.lines) {
        money(l.qty, 1);
        money(l.price, issued ? 1 : 0);
        date(l.date);
        check(l.container);
        if (l.trip) {
          let t = get("trips", l.trip);
          check(
            t.client === x.client &&
              t.status === "Selesai" &&
              sum(
                x.lines.filter((a) => a.trip === l.trip),
                "qty",
              ) <= remaining(db, l.trip, id),
            "Alokasi rit tidak tersedia",
          );
        } else check(l.reason, "Isi alasan baris manual");
      }
      Object.assign(x, calc(x), {
        issuer: JSON.stringify(db.profile),
        customer: JSON.stringify(get("clients", x.client)),
      });
      money(x.total, issued ? 1 : 0);
      if (issued)
        check(
          db.profile.address &&
            db.profile.bank &&
            db.profile.verified === "Ya" &&
            x.receiver &&
            x.address,
          "Lengkapi penerima, alamat dan verifikasi rekening di Pengaturan",
        );
    }
    x.id = id;
    if (old) Object.assign(old, x);
    else db[k].unshift(x);
  }
  db.audit.unshift({
    actor,
    id,
    key: k,
    date: new Date().toISOString(),
    data: structuredClone(x),
  });
  return db;
}
