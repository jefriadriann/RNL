import { seed, today, shift, change, number } from "./core.js";
export function example() {
  let d = seed(),
    day = (n) => shift(today(), -n),
    add = (key, data) => {
      d = change(d, { key, data });
      return d[key]?.[0]?.id;
    };
  add("profile", {
    ...d.profile,
    address: "Jakarta • Contoh demo",
    bank: "Rekening simulasi",
    verified: "Ya",
  });
  let account = add("accounts", {
    name: "Kas Operasional",
    balance: 58500000,
    date: day(180),
  });
  let drivers = [
    "Budi Santoso",
    "Agus Wijaya",
    "Dedi Kurnia",
    "Rizal Putra",
    "Andi Saputra",
    "Yusuf Ali",
  ].map((name) => add("drivers", { name }));
  for (let j = 0; j < 18; j++) {
    let n = j < 12 ? (j >= 8 ? 14 - j : 17 - j) : Math.floor((17 - j) / 2),
      date = day(n),
      client = j % 2 ? "gi" : "cc";
    let order = add("orders", {
      name: "ORD-" + (1025 + j),
      client,
      date,
      status: "Aktif",
    });
    let trip = add("trips", {
      order,
      date,
      from: ["Tj. Priok", "Marunda", "Cikarang"][j % 3],
      to: ["Bekasi", "Karawang", "Tj. Priok", "Cikarang"][j % 4],
      container: "TCLU " + (7523041 + j),
      size: j % 2 ? "40" : "20",
      type: "RF",
      qty: 1,
      price: [6500000, 4200000, 7800000, 5250000][j % 4],
      driver: drivers[j % 6],
      vehicle: "v" + (j % 6),
      status: j < 12 ? "Selesai" : j === 16 ? "Dijadwalkan" : "Berjalan",
    });
    add("advances", {
      trip,
      account,
      date,
      amount: 1000000 + 250000 * (j % 3),
      status: j < 12 ? "Selesai" : "Diberikan",
      expenses: [{ name: "BBM & tol", amount: 950000 + (j % 3) * 250000 }],
      settled: date,
    });
    if (j < 12) {
      let invoice = add("invoices", {
        client,
        name: number(d, date),
        receiver: client === "gi" ? d.clients[1].name : "CCIS",
        address: "Alamat demo",
        date,
        due: day(9 - j - (j === 11 ? 2 : 0)),
        status: "Terbit",
        lines: [{ ...d.trips[0], trip }],
      });
      if (j < 8)
        add("payment", {
          account,
          date: day([13, 12, 10, 8, 6, 4, 2, 0][j]),
          invoice,
          ref: "SIM-" + j,
          amount: d.invoices[0].total,
        });
    }
  }
  for (let i = 0; i < 14; i++) {
    for (let [direction, v] of [
      ["Masuk", [5, 9, 3, 11, 4, 8, 1, 6, 3, 7, 4, 6, 2, 4]],
      ["Keluar", [1, 4, 2, 3, 1, 3, 2, 3, 1, 4, 1, 2, 1, 2]],
    ])
      add("cash", {
        date: day(i),
        account,
        direction,
        name: direction === "Masuk" ? "Jasa angkut" : "Operasional",
        amount: v[i] * 1000000,
      });
  }
  return d;
}
