import FleetPhoto from "./FleetPhoto";
import React, { useState as state, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import {
  LayoutDashboard,
  Truck,
  Container,
  Wallet,
  ArrowLeftRight,
  FileText,
  Users,
  ChartColumn,
  Settings,
  PanelLeft,
  Zap,
  Route,
  Ellipsis,
  Bell,
  ChevronDown,
  Plus,
  CalendarDays,
  ArrowRight,
  ArrowUpRight,
  ArrowDownLeft,
  Clock3,
  ChevronRight,
  X,
  Printer,
  Download,
  Search,
  Trash2,
  Menu,
  ReceiptText,
  CircleDollarSign,
  MapPin,
  ChevronLeft,
  Check,
  HardDrive,
  LogOut,
  Inbox,
} from "lucide-react";
import {
  today,
  validateProof,
  greeting,
  shift,
  seed,
  find,
  rp,
  words,
  sum,
  change,
  calc,
  paid,
  due,
  remaining,
  number,
} from "./core";
import TripSummary from "./TripSummary";
import { AdvanceEntry, Insights, GalleryItem } from "./Insights";
import Pulse from "./Pulse";
import Start from "./Start";
import "./style.css";
import "./pearl.css";
import "./workspace.css";
import "./reference.css";
import Palette from "./Palette";
import Overview from "./Overview";
const nav = [
  "Dashboard",
  "Order & Rit",
  "Armada & Sopir",
  "Uang Jalan",
  "Kas & Transaksi",
  "Invoice & Piutang",
  "Klien",
  "Laporan",
  "Pengaturan",
];
const icons = [
  LayoutDashboard,
  Container,
  Truck,
  Wallet,
  ArrowLeftRight,
  FileText,
  Users,
  ChartColumn,
  Settings,
];
const tabs = [
  [],
  ["orders", "trips"],
  ["vehicles", "drivers"],
  ["advances"],
  ["cash", "accounts"],
  ["invoices"],
  ["clients", "rates"],
  ["reports"],
  ["profile", "accounts", "audit"],
];
const titles = {
  proof: "Lampiran",
  orders: "Order",
  trips: "Rit",
  vehicles: "Armada",
  drivers: "Sopir",
  cash: "Transaksi",
  accounts: "Akun Kas",
  clients: "Klien",
  advances: "Uang Jalan",
  invoices: "Invoice",
  rates: "Tarif",
  profile: "Profil Perusahaan",
  audit: "Riwayat",
  payment: "Pembayaran",
  reverse: "Koreksi",
  cancel: "Pembatalan",
};
const fmt = (d, full = false) =>
  d
    ? new Date(d.slice(0, 10) + "T12:00:00").toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        ...(full ? { year: "numeric" } : {}),
      })
    : "—";
const local = "rnl-local-v2";
const days = [
  "7 Hari Terakhir",
  "14 Hari Terakhir",
  "30 Hari Terakhir",
  "Bulan Ini",
  "Semua Waktu",
  "Kustom",
  "3 Bulan Terakhir",
];
const mini = (n) =>
  Math.abs(n) >= 1e6 ? "Rp " + +(n / 1e6).toFixed(2) + " jt" : rp(n);
function Logo() {
  return (
    <div className="logo">
      <img src="/logo.png" alt="PT Rimbang Nabolon Logistik" />
    </div>
  );
}
function Badge({ children: s }) {
  return (
    <span
      className={
        "badge " +
        (["Selesai", "Aktif", "Lunas", "Masuk", "Tersedia", "Terbit"].includes(
          s,
        )
          ? "green"
          : ["Berjalan", "Diberikan", "Sebagian"].includes(s)
            ? "blue"
            : ["Terlambat", "Batal", "Dibatalkan", "Keluar"].includes(s)
              ? "red"
              : "amber")
      }
    >
      {s || "Belum diatur"}
    </span>
  );
}
function Chart({ rows, open }) {
  if (!rows.some((r) => r.in || r.out))
    return (
      <div className="emptyCash">
        <ChartColumn />
        Belum ada transaksi pada periode ini.
      </div>
    );
  let max = Math.max(4, ...rows.flatMap((r) => [r.in, r.out])),
    step = Math.ceil(max / 4 / (max > 4e6 ? 1e6 : 1)) * (max > 4e6 ? 1e6 : 1);
  let x = (i) => (i * 600) / (rows.length - 1 || 1),
    y = (n) => 160 - (40 * n) / step;
  return (
    <div className="plot">
      {[4, 3, 2, 1, 0].map((n) => (
        <div className="axis" key={n} style={{ top: 25 * (4 - n) + "%" }}>
          {mini(n * step)}
        </div>
      ))}
      <svg
        viewBox="0 0 600 160"
        preserveAspectRatio="none"
        aria-label="Tren kas masuk dan keluar"
      >
        {["in", "out"].map((k, l) => {
          let c = l ? "#e32939" : "#12a678",
            p = rows
              .map((r, i) =>
                i
                  ? "C " +
                    (x(i) + x(i - 1)) / 2 +
                    " " +
                    y(rows[i - 1][k]) +
                    " " +
                    (x(i) + x(i - 1)) / 2 +
                    " " +
                    y(r[k]) +
                    " " +
                    x(i) +
                    " " +
                    y(r[k])
                  : "M0 " + y(r[k]),
              )
              .join(" ");
          return (
            <g key={k}>
              <defs>
                <linearGradient id={k} x2="0" y2="1">
                  <stop stopColor={c} stopOpacity=".19" />
                  <stop offset="1" stopColor={c} stopOpacity=".015" />
                </linearGradient>
              </defs>
              <path d={p + " L600 160 H0 Z"} fill={"url(#" + k + ")"} />
              <path
                d={p}
                stroke={c}
                strokeWidth="2.6"
                fill="none"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          );
        })}
      </svg>
      {rows.map((r, i) => (
        <button
          key={i}
          className="point"
          style={{ left: x(i) / 6 + "%", width: 100 / rows.length + "%" }}
          onClick={() => open(r)}
          aria-label={fmt(r.date) + " " + rp(r.in) + " / " + rp(r.out)}
        >
          {["in", "out"].map((k) => (
            <b key={k} className={k} style={{ top: y(r[k]) / 1.6 + "%" }} />
          ))}
          <small>{r.label}</small>
          <em>
            {fmt(r.date)}
            <br />
            {rp(r.in)}
            <br />
            {rp(r.out)}
          </em>
        </button>
      ))}
    </div>
  );
}
function Trend({ rows, keys }) {
  let high = Math.max(1, ...rows.flatMap((r) => keys.map((k) => r[k])));
  return (
    <div className="trend">
      {rows.map((r, j) => (
        <div key={j}>
          <small>{r.label}</small>
          {keys.map((k) => (
            <div key={k} title={k + " • " + rp(r[k])}>
              <div style={{ height: (100 * r[k]) / high + "px" }} />
              {mini(r[k])}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
function App() {
  const [session, setSession] = state(null),
    [error, err] = state(""),
    [saved, setSaved] = state(null),
    [page, P] = state(0),
    [tab, T] = state(""),
    [modal, M] = state(null),
    [side, S] = state(false),
    [pop, U] = state(""),
    [period, D] = state(0),
    [range, R] = state([shift(today(), -6), today()]),
    [filter, F] = state({}),
    [grid, setGrid] = state(true),
    [report, setReport] = state("Ringkasan"),
    [offset, O] = state(0),
    [busy, B] = state(false),
    [now, N] = state(Date.now()),
    [account, A] = state("");
  useEffect(() => {
    document.title = nav[page] + " • RNL";
  }, [page]);
  useEffect(() => {
    if (!saved) return;
    const timer = setTimeout(() => setSaved(null), 3000);
    return () => clearTimeout(timer);
  }, [saved]);
  async function load() {
    try {
      let s = { demo: true };
      if (!__RNL_STATIC_DEMO__) {
        const response = await fetch("/api/state", { cache: "no-store" });
        s = await response.json().catch(() => null);
        if (s?.setup)
          throw Error(
            "Konfigurasi server belum lengkap. Periksa Environment Variables di Vercel lalu deploy ulang.",
          );
        if (
          !s ||
          !(s.login || s.data || s.demo || s.error) ||
          (!response.ok && !s.error)
        )
          throw Error("API RNL tidak tersedia (HTTP " + response.status + ").");
      }
      if (s.demo) {
        const snapshot = localStorage.getItem(local);
        s = {
          snapshot,
          demo: true,
          user: {
            name: "Ruang kerja RNL",

            role: "lokal",
            email: "Perangkat ini",
          },
          data: (() => {
            try {
              return JSON.parse(snapshot) || seed();
            } catch {
              throw Error(
                "Data lokal tidak dapat dibaca. Coba browser lain atau izinkan penyimpanan situs.",
              );
            }
          })(),
        };
      }
      setSession(s);
    } catch (e) {
      err(
        e instanceof TypeError
          ? "API RNL tidak dapat dihubungi. Periksa koneksi."
          : e.message,
      );
    }
  }
  useEffect(() => {
    load();
    const refresh = () => N(Date.now());
    document.addEventListener("visibilitychange", refresh);
    let i = setInterval(refresh, 30000);
    let close = (e) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === "k" &&
        !e.target.closest("input,textarea,select,[contenteditable]") &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        S(false);
        U("search");
      }
      if (e.key === "Escape") {
        M(null);
        U("");
        S(false);
        err("");
      }
    };
    window.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      clearInterval(i);
      window.removeEventListener("keydown", close);
    };
  }, []);
  useEffect(() => {
    if (session?.version != null && !modal && !busy) {
      let i = setInterval(load, 20000);
      return () => clearInterval(i);
    }
  }, [session, modal, busy]);
  if (!session?.data)
    return (
      <main className="login card">
        <Logo />
        <h2>Ruang kerja RNL</h2>
        {session?.login ? (
          <a className="primary" href="/api/login">
            Masuk dengan Google
          </a>
        ) : session?.error ? (
          <form action="/api/logout" method="post">
            {session.error}
            <button>Keluar</button>
          </form>
        ) : error ? (
          <>
            <p role="alert">{error}</p>
            <button className="primary" onClick={() => location.reload()}>
              Coba lagi
            </button>
          </>
        ) : (
          "Memuat…"
        )}
      </main>
    );
  let { user: u, demo, data: d } = session,
    day = today(now),
    name = (k, id) => find(d, k, id)?.name || "—",
    trip = (id) => find(d, "trips", id),
    route = (t) => (t ? t.from + " → " + t.to : "—"),
    driver = (t) => name("drivers", t.driver),
    admin = demo || ["owner", "admin"].includes(u.role),
    allowed = (k) =>
      admin || (u.role === "operator" && ["orders", "trips"].includes(k));
  let go = (p, k = tabs[p][0], f = {}, all = true) => {
    P(p);
    setReport("Ringkasan");
    T(k);
    F(f);
    O(0);
    S(false);
    U("");
    M(null);
    err("");
    if (all) D(p === 0 ? 0 : 4);
    window.scrollTo(0, 0);
  };
  function edit(k, x = {}, detail = false) {
    U("");
    err("");
    M({ k, x, detail });
  }
  async function save(key, data) {
    if (busy) return;
    B(true);
    err("");
    try {
      let s;
      if (demo) {
        if (key === "proof") Object.assign(data, validateProof(data.file));
        if (localStorage.getItem(local) !== (session.snapshot ?? null))
          throw Error(
            "Data berubah di tab lain. Muat ulang sebelum menyimpan.",
          );
        let next = change(d, { key, data }, u.email);
        const snapshot = JSON.stringify(next);
        localStorage.setItem(local, snapshot);
        s = { ...session, data: next, snapshot };
      } else {
        s = await (
          await fetch("/api/state", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ key, data, version: session.version }),
          })
        ).json();
        if (!s.data) throw Error(s.error || "Masuk kembali");
      }
      setSession(s);
      if (key !== "read" && key !== "proof") {
        setSaved({ key });
        M(null);
        F({});
        O(0);
        if (["orders", "invoices", "advances"].includes(key))
          edit(
            key,
            s.data[key].find((i) => i.id === data.id) || s.data[key][0],
            true,
          );
      }
    } catch (e) {
      err(
        e.name === "QuotaExceededError"
          ? "Penyimpanan browser penuh. Simpan cadangan sebelum melanjutkan."
          : e.message,
      );
    } finally {
      B(false);
    }
  }
  let start = [
      shift(day, -6),
      shift(day, -13),
      shift(day, -29),
      day.slice(0, 8) + "01",
      "0001-01-01",
      range[0],
      shift(day, -89),
    ][period],
    end = period === 5 ? range[1] : day;
  let status = (k, r) =>
    k === "invoices" && r.status === "Terbit"
      ? !due(d, r)
        ? "Lunas"
        : r.due < day
          ? "Terlambat"
          : paid(d, r)
            ? "Sebagian"
            : "Terbit"
      : k === "cash"
        ? r.amount > 0
          ? "Masuk"
          : "Keluar"
        : k === "clients"
          ? r.status || "Aktif"
          : r.status;
  const ready = (t) => t.status === "Selesai" && remaining(d, t.id) > 0;
  const late = (i) => due(d, i) > 0 && i.due <= day;
  let list = (k, rows = d[k]) =>
    rows
      .filter((r) => {
        let t = trip(r.trip) || r;
        return (
          (!r.date ||
            ["accounts", "clients", "vehicles", "drivers"].includes(k) ||
            period === 4 ||
            (r.date >= start && r.date <= end)) &&
          (!filter.scope ||
            (filter.scope === "ready" && k === "trips" && ready(r)) ||
            (filter.scope === "late" && k === "invoices" && late(r)) ||
            (filter.scope === "open" && k === "invoices" && due(d, r) > 0) ||
            (filter.scope === "active" &&
              ["Berjalan", "Dijadwalkan"].includes(r.status))) &&
          (!filter.q ||
            [
              ...Object.values(r),
              route(t),
              name("clients", t.client),
              name("vehicles", t.vehicle),
              driver(t),
            ]
              .join(" ")
              .toLowerCase()
              .includes(filter.q.toLowerCase())) &&
          (!filter.client || t.client === filter.client) &&
          (!filter.vehicle ||
            t.vehicle === filter.vehicle ||
            r.lines?.some((l) => trip(l.trip)?.vehicle === filter.vehicle) ||
            (r.invoice &&
              find(d, "invoices", r.invoice)?.lines.some(
                (l) => trip(l.trip)?.vehicle === filter.vehicle,
              )) ||
            (k === "orders" &&
              d.trips.some(
                (a) => a.order === r.id && a.vehicle === filter.vehicle,
              ))) &&
          (!filter.account || filter.account === r.account) &&
          (!filter.trip || r.trip === filter.trip) &&
          (!filter.status || status(k, r) === filter.status)
        );
      })
      .sort(
        (a, b) =>
          (filter.asc ? 1 : -1) * (a.date || "").localeCompare(b.date || ""),
      );
  let transactions = list("cash"),
    inv = list("invoices").filter((i) => i.status === "Terbit"),
    trips = list("trips"),
    outstanding = inv
      .filter((i) => due(d, i))
      .sort((a, b) => a.due.localeCompare(b.due));
  let acc = find(d, "accounts", account) || d.accounts[0],
    balance =
      acc && acc.date <= end
        ? acc.balance +
          sum(d.cash.filter((c) => c.account === acc.id && c.date <= end))
        : null;
  const billable = d.trips.filter(ready),
    openFunds = d.advances.filter((a) => a.status === "Diberikan");
  let notifications = [
    ...billable.map((t) => ["trips", t, "Siap ditagih • " + route(t)]),
    ...d.invoices
      .filter((i) => due(d, i) && i.due <= shift(day, +d.profile.days || 0))
      .map((i) => ["invoices", i, i.name + " • " + fmt(i.due)]),
    ...d.advances
      .filter((a) => a.status === "Diberikan")
      .map((a) => ["advances", a, "Uang jalan • " + driver(trip(a.trip))]),
  ];
  let periodPicker = (
    <div className="picker">
      <CalendarDays />
      <select
        aria-label="Periode"
        value={period}
        onChange={(e) => {
          D(+e.target.value);
          O(0);
        }}
      >
        {days.map((a, i) => (
          <option key={i} value={i}>
            {a}
          </option>
        ))}
      </select>
      <ChevronDown />
    </div>
  );
  let dates = period === 5 && (
    <div className="tools">
      {range.map((r, i) => (
        <input
          key={i}
          aria-label={i ? "Sampai" : "Mulai"}
          type="date"
          value={r}
          onChange={(e) =>
            R(range.map((x, j) => (i === j ? e.target.value : x)))
          }
        />
      ))}
    </div>
  );
  let first =
    period === 4 ? [day, ...transactions.map((c) => c.date)].sort()[0] : start;
  if (!first || !end || first > end) {
    first = day;
    end = day;
  }
  let span =
      Math.max(
        1,
        Math.round((Date.parse(end) - Date.parse(first)) / 86400000) + 1,
      ) || 1,
    count = Math.min(span, 7);
  let points = Array.from({ length: count }, (_, i) => {
    let date = shift(first, Math.floor((i * span) / count)),
      last = shift(first, Math.floor(((i + 1) * span) / count) - 1),
      a = transactions.filter((c) => c.date >= date && c.date <= last);
    return {
      date,
      last,
      label: fmt(date),
      in: sum(a.filter((c) => c.amount > 0)),
      out: -sum(a.filter((c) => c.amount < 0)),
    };
  });
  let actual = list("advances").filter((a) => a.status === "Selesai");
  let analysis = points.map((p) => {
    let during = (i) => i.date >= p.date && i.date <= p.last;
    return {
      ...p,
      Ditagihkan: sum(inv.filter(during), "total"),
      Pembayaran: sum(transactions.filter((c) => c.invoice && during(c))),
      Biaya: sum(actual.filter(during).flatMap((a) => a.expenses)),
    };
  });
  let chart = (
    <section className="card chart">
      <div className="row">
        <h3>
          <ChartColumn />
          Arus Kas
        </h3>
        {page === 7 && periodPicker}
      </div>
      <div className="legend">
        <span>Kas Masuk</span>
        <span>Kas Keluar</span>
      </div>
      <Chart
        rows={points}
        open={(r) => {
          go(4);
          R([r.date, r.last]);
          D(5);
        }}
      />
    </section>
  );
  let reminders = (
    <section className="card reminders">
      <div className="row">
        <h3>
          <Clock3 />
          Jatuh Tempo
        </h3>
        <button className="link" onClick={() => go(5)}>
          Lihat Semua <ArrowRight />
        </button>
      </div>
      {outstanding.slice(0, 4).map((i) => {
        let days = Math.round((Date.parse(i.due) - Date.parse(day)) / 86400000);
        return (
          <button
            key={i.id}
            className="notice"
            onClick={() => edit("invoices", i, true)}
          >
            <span className={"file " + (days < 0 ? "red" : "amber")}>
              <FileText />
            </span>
            <div>
              {name("clients", i.client)}
              <small>{i.name}</small>
            </div>
            <div>
              {rp(due(d, i))}
              <small className={days < 0 ? "late" : ""}>
                {days < 0
                  ? -days + " hari terlambat"
                  : days === 0
                    ? "Hari ini"
                    : days + " hari lagi"}
              </small>
            </div>
          </button>
        );
      })}
      {!outstanding.length && (
        <p>Tidak ada tagihan terbuka pada periode ini.</p>
      )}
    </section>
  );
  const activeCount = d.trips.filter((t) =>
    ["Berjalan", "Dijadwalkan"].includes(t.status),
  ).length;
  const unpaid = rp(d.invoices.reduce((s, i) => s + due(d, i), 0));
  let k = tab,
    rows = Array.isArray(d[k]) ? list(k) : [];
  function billing(t) {
    let n = remaining(d, t.id);
    return !n ? "Ditagih" : n < t.qty ? "Sebagian" : "Belum ditagih";
  }
  let columns = {
    trips: [
      "Tanggal",
      "Klien",
      "Rute",
      "Armada",
      "Sopir",
      "Uang Jalan",
      "Status Rit",
      "Tagihan",
    ],
    orders: ["No. Order", "Tanggal", "Klien", "Rit", "Status"],
    invoices: [
      "No. Invoice",
      "Tanggal",
      "Klien",
      "Jatuh Tempo",
      "Total",
      "Sisa",
      "Status",
    ],
    advances: [
      "Tanggal",
      "Rit",
      "Sopir",
      "Uang Jalan",
      "Biaya Aktual",
      "Status",
    ],
    cash: ["Tanggal", "Kategori", "Akun", "Referensi", "Nominal", "Arah"],
    accounts: ["Akun", "Tanggal Awal", "Saldo Awal", "Saldo Akhir"],
    drivers: ["Nama", "Telepon", "Status"],
    rates: ["Klien", "Rute", "Tarif", "Mulai", "Akhir"],
    audit: ["Waktu WIB", "Pengguna", "Data", "Referensi"],
    clients: ["Klien", "Kontak"],
    vehicles: ["Armada", "Status"],
  };
  function cells(k, r) {
    let dt = fmt(r.date, true),
      c = name("clients", r.client),
      s = status(k, r);
    switch (k) {
      case "trips":
        return [
          dt,
          c,
          route(r),
          name("vehicles", r.vehicle),
          driver(r),
          rp(
            sum(
              d.advances.filter((a) => a.trip === r.id && a.status !== "Draft"),
            ),
          ),
          s,
          billing(r),
        ];
      case "orders":
        return [
          r.name,
          dt,
          c,
          d.trips.filter((t) => t.order === r.id).length,
          s,
        ];
      case "invoices":
        return [r.name, dt, c, fmt(r.due, true), rp(r.total), rp(due(d, r)), s];
      case "advances":
        return [
          dt,
          route(trip(r.trip)),
          driver(trip(r.trip)),
          rp(r.amount),
          s === "Selesai" ? rp(sum(r.expenses)) : "—",
          s,
        ];
      case "cash":
        return [
          dt,
          r.name,
          name("accounts", r.account),
          r.ref || "—",
          rp(r.amount),
          s,
        ];
      case "accounts":
        return [
          r.name,
          dt,
          rp(r.balance),
          rp(r.balance + sum(d.cash.filter((a) => a.account === r.id))),
        ];
      case "rates":
        return [c, r.name, rp(r.price), dt, fmt(r.end, true)];
      case "audit":
        return [
          new Date(r.date).toLocaleString("id-ID", {
            timeZone: "Asia/Jakarta",
          }),
          r.actor,
          titles[r.key],
          r.data.name || r.id,
        ];
      case "clients":
        return [r.name, r.contact];
      case "vehicles":
        return [r.name, s];
      default:
        return [r.name, r.contact, s];
    }
  }
  function table(k, a) {
    return (
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {columns[k].map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {a.map((r, j) => (
              <tr
                key={j}
                tabIndex={0}
                onKeyDown={(e) => e.key === "Enter" && edit(k, r, true)}
                onClick={() => edit(k, r, true)}
              >
                {cells(k, r).map((v, i) => (
                  <td key={i}>
                    {/Status|Arah/.test(columns[k][i]) ? <Badge>{v}</Badge> : v}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {!a.length && (
          <div className="blank">
            <span>
              <Inbox />
            </span>
            <b>
              {d[k].length
                ? "Tidak ada data yang sesuai"
                : "Belum ada " + titles[k].toLowerCase()}
            </b>
            <p>
              {d[k].length
                ? "Periksa kata kunci, periode, atau filter yang dipilih."
                : {
                    orders: "Mulai dengan memilih klien dan tanggal order.",
                    trips: "Tambahkan rit dari halaman detail order.",
                    invoices:
                      "Pilih rit selesai atau masukkan baris tagihan manual.",
                    cash: "Tambahkan akun kas atau bank dan tentukan saldo awal.",
                    advances:
                      "Pilih rit yang sudah memiliki sopir untuk mencatat uang muka.",
                  }[k] || "Data yang disimpan akan muncul di sini."}
            </p>
            {!d[k].length && k === "cash" && !d.accounts.length && admin && (
              <button onClick={() => edit("accounts")}>
                <Plus />
                Tambah Akun Kas
              </button>
            )}
          </div>
        )}
      </div>
    );
  }
  function csv(k, a) {
    let blob = new Blob(
        [
          "\ufeff" +
            [columns[k], ...a.map((r) => cells(k, r))]
              .map((row) =>
                row
                  .map(
                    (x) =>
                      '"' +
                      String(x ?? "")
                        .replace(/^[=+@-]/, "'$&")
                        .replaceAll('"', '""') +
                      '"',
                  )
                  .join(";"),
              )
              .join("\r\n"),
        ],
        { type: "text/csv" },
      ),
      l = document.createElement("a");
    l.href = URL.createObjectURL(blob);
    l.download = k + ".csv";
    l.click();
    URL.revokeObjectURL(l.href);
  }
  function filterBox(key, title, items) {
    return (
      <select
        aria-label={title}
        value={filter[key] || ""}
        onChange={(e) => {
          F({ ...filter, [key]: e.target.value });
          O(0);
        }}
      >
        <option value="">Semua {title}</option>
        {items.map((o) => (
          <option key={o.id || o} value={o.id || o}>
            {o.name || o}
          </option>
        ))}
      </select>
    );
  }
  let profile = demo ? (
    <>
      <span className="avatar">
        <HardDrive />
      </span>
      <div>
        Mode lokal<small>Browser ini</small>
      </div>
    </>
  ) : (
    <>
      <span className="avatar">
        {u.photo ? <img src={u.photo} /> : u.name?.slice(0, 1) || "P"}
      </span>
      <div>
        {u.name || "Pengguna"}
        <small>{u.role}</small>
      </div>
    </>
  );
  return (
    <>
      {side && <div className="shade" onClick={() => S(false)} />}
      <svg style={{ position: "absolute", width: 0, height: 0 }}>
        <filter id="brand" colorInterpolationFilters="sRGB">
          <feColorMatrix values="0 -1.4 0 0 1.16  -1.35 0 0 0 1.06  -1.3 0 0 0 1.12  0 -1.5 0 0 1.47" />
        </filter>
      </svg>
      <aside className={side ? "show" : ""}>
        <Logo />
        <nav>
          {nav.map((title, i) => {
            let Icon = icons[i];
            return (
              <React.Fragment key={i}>
                {[0, 3, 6].includes(i) && (
                  <label>
                    {i === 0
                      ? "Operasional"
                      : i === 3
                        ? "Keuangan"
                        : "Manajemen"}
                  </label>
                )}
                <button
                  title={title}
                  aria-label={title}
                  aria-current={page === i ? "page" : undefined}
                  className={page === i ? "active" : ""}
                  onClick={() => go(i)}
                >
                  <Icon />
                  {title}
                  {page === i && <ChevronRight className="navarrow" />}
                </button>
              </React.Fragment>
            );
          })}
        </nav>
        <footer>
          <button onClick={() => U("account")}>
            {profile}
            <ChevronDown />
          </button>
          {!demo && (
            <small>
              <i /> Terhubung
            </small>
          )}
        </footer>
      </aside>
      <main className={side ? "wide" : ""}>
        <header>
          <Logo />
          <button aria-label="Navigasi" onClick={() => S(!side)}>
            <PanelLeft />
          </button>
          <h2>{nav[page]}</h2>
          {demo && <small className="mobilelocal">Lokal</small>}

          <div className="spacer" />
          <button
            className="find"
            aria-label="Cari di RNL"
            onClick={() => U("search")}
          >
            <Search />
            <span>Cari di RNL…</span>
            <kbd>Ctrl K</kbd>
          </button>
          {!page && periodPicker}
          <button
            className="prefs"
            aria-label="Buka pengaturan"
            onClick={() => go(8)}
          >
            <Settings />
          </button>
          <button
            className="bell"
            aria-label="Notifikasi"
            onClick={() => U("alerts")}
          >
            <Bell />
            {notifications.some(
              ([, r]) => !d.read.includes(u.email + r.id),
            ) && <i />}
          </button>
          <button
            className="user"
            aria-label={demo ? "Penyimpanan lokal" : "Akun"}
            onClick={() => U("account")}
          >
            {profile}
            <ChevronDown />
          </button>
        </header>
        {pop === "search" || pop === "quick" ? (
          <Palette
            quick={pop === "quick"}
            {...{ nav, icons, go, d, edit, allowed }}
            close={() => U("")}
          />
        ) : (
          pop && (
            <>
              <div className="dismiss" onClick={() => U("")} />
              <section className="popover card">
                {pop === "account" ? (
                  <>
                    <h3>{u.name}</h3>
                    {!demo && (
                      <p>
                        {u.email} • {u.role}
                      </p>
                    )}
                    {demo ? (
                      <>
                        <p>
                          Data hanya tersimpan di browser ini, tanpa login atau
                          sinkronisasi. Menghapus data situs akan menghapus
                          catatan. Hindari perangkat bersama dan data sensitif.
                        </p>
                        <button
                          onClick={() => {
                            let link = document.createElement("a");
                            link.href = URL.createObjectURL(
                              new Blob([JSON.stringify(d)], {
                                type: "application/json",
                              }),
                            );
                            link.download = "RNL-" + day + ".json";
                            link.click();
                            setTimeout(
                              () => URL.revokeObjectURL(link.href),
                              1000,
                            );
                          }}
                        >
                          <Download />
                          Unduh cadangan JSON
                        </button>
                      </>
                    ) : (
                      <form action="/api/logout" method="post">
                        <button>
                          <LogOut />
                          Keluar
                        </button>
                      </form>
                    )}
                  </>
                ) : (
                  <>
                    <h3>Notifikasi</h3>
                    {!notifications.length && <p>Tidak ada pengingat.</p>}
                    {notifications.map(([k, r, v]) => (
                      <button
                        key={r.id}
                        onClick={() => {
                          if (u.role !== "reader") save("read", { name: r.id });
                          edit(k, r, true);
                        }}
                      >
                        {d.read.includes(u.email + r.id) ? <Check /> : <Bell />}
                        {v}
                      </button>
                    ))}
                  </>
                )}
              </section>
            </>
          )
        )}
        <div
          key={page}
          className={page ? "content subpage" : "content dashboard"}
        >
          {!page ? (
            <>
              <section className="hero">
                <FleetPhoto />
                <div className="eyebrow">PT Rimbang Nabolon Logistik</div>
                <h1>
                  {greeting(now)}
                  {!demo && (u.first || u.name)
                    ? ", " + (u.first || u.name)
                    : ""}
                </h1>
                <div className="tools">
                  {allowed("orders") && (
                    <button className="primary" onClick={() => edit("orders")}>
                      <Plus />
                      Tambah Order
                    </button>
                  )}
                  <button className="ghost" onClick={() => U("quick")}>
                    <Zap />
                    Aksi Cepat <ChevronDown />
                  </button>
                </div>
              </section>
              <div className="metrics mainstats">
                {[
                  [
                    Route,
                    "Rit Aktif",
                    activeCount,
                    "rit",
                    1,
                    "trips",
                    { scope: "active" },
                  ],
                  [
                    Wallet,
                    "Uang Jalan Terbuka",
                    rp(sum(openFunds)),
                    "",
                    3,
                    "advances",
                    { status: "Diberikan" },
                  ],
                  [
                    FileText,
                    "Piutang",
                    unpaid,
                    "",
                    5,
                    "invoices",
                    { scope: "open" },
                  ],
                  [
                    Container,
                    "Siap Ditagih",
                    rp(
                      billable.reduce(
                        (n, t) => n + remaining(d, t.id) * t.price,
                        0,
                      ),
                    ),
                    "",
                    1,
                    "trips",
                    { scope: "ready" },
                  ],
                ].map(([Icon, label, v, unit, p, t, f], j) => (
                  <button
                    key={label}
                    className={
                      "card metric" + (String(v).length > 9 ? " long" : "")
                    }
                    onClick={() => go(p, t, f)}
                  >
                    <span
                      className={"tile " + ["blue", "amber", "red", "green"][j]}
                    >
                      <Icon />
                    </span>
                    <div>
                      {label}
                      <b>
                        {v}
                        {unit && (
                          <>
                            {" "}
                            <span>{unit}</span>
                          </>
                        )}
                      </b>
                    </div>
                    <small>
                      {
                        [
                          "Dijadwalkan atau berjalan",
                          openFunds.length + " pemberian belum selesai",
                          d.invoices.filter((i) => due(d, i) > 0).length +
                            " invoice belum lunas",
                          billable.length + " rit selesai siap ditagih",
                        ][j]
                      }
                    </small>
                    <ArrowUpRight />
                  </button>
                ))}
              </div>
              {(d.trips.length > 0 || d.invoices.length > 0) && (
                <div className="mobileperiod">{periodPicker}</div>
              )}
              {dates}
              <Pulse
                {...{ d, points, period, D }}
                actions={[
                  [
                    FileText,
                    "Invoice jatuh tempo",
                    d.invoices.filter(late).length,
                    () => go(5, "invoices", { scope: "late" }),
                    "red",
                  ],
                  [
                    Wallet,
                    "Uang jalan terbuka",
                    openFunds.length,
                    () => go(3, "advances", { status: "Diberikan" }),
                    "amber",
                  ],
                  [
                    Truck,
                    "Rit aktif",
                    activeCount,
                    () => go(1, "trips", { scope: "active" }),
                    "blue",
                  ],
                  [
                    Container,
                    "Rit siap ditagih",
                    billable.length,
                    () => go(1, "trips", { scope: "ready" }),
                    "green",
                  ],
                ]}
              />
              <Start {...{ d, edit, go, admin }} />
              <section className="card">
                <div className="row">
                  <h3>
                    <Truck />
                    Rit Terbaru
                  </h3>
                  <button className="link" onClick={() => go(1, "trips")}>
                    Lihat Semua <ArrowRight />
                  </button>
                </div>
                {!d.trips.length ? (
                  <div className="blank">
                    <span>
                      <Truck />
                    </span>
                    <b>Belum ada rit</b>
                    <p>
                      Tambahkan rit dari detail order untuk melihat perjalanan
                      di sini.
                    </p>
                    {allowed("orders") && (
                      <button
                        onClick={() =>
                          d.orders.length ? go(1) : edit("orders")
                        }
                      >
                        {d.orders.length ? "Pilih order" : "Buat order"}
                        <ArrowRight />
                      </button>
                    )}
                  </div>
                ) : (
                  table("trips", trips.slice(0, 5))
                )}
              </section>
            </>
          ) : (
            <>
              <Overview
                {...{
                  page,
                  nav,
                  d,
                  list,
                  inv,
                  transactions,
                  trips,
                  day,
                  demo,
                  edit,
                  allowed,
                  go,
                  csv,
                  end,
                  points,
                }}
              />
              <div className="row tabrow">
                <div className="tabs">
                  {k === "reports"
                    ? [
                        "Ringkasan",
                        "Operasional",
                        "Arus Kas",
                        "Piutang",
                        "Margin",
                      ].map((v) => (
                        <button
                          key={v}
                          className={report === v ? "selected" : ""}
                          onClick={() => setReport(v)}
                        >
                          {v}
                        </button>
                      ))
                    : ["invoices", "advances"].includes(k)
                      ? [
                          "",
                          ...(k === "invoices"
                            ? [
                                "Draft",
                                "Terbit",
                                "Sebagian",
                                "Lunas",
                                "Terlambat",
                                "Batal",
                              ]
                            : ["Draft", "Diberikan", "Selesai"]),
                        ].map((s) => (
                          <button
                            key={s}
                            className={
                              (filter.status || "") === s ? "selected" : ""
                            }
                            onClick={() => {
                              F({ ...filter, scope: "", status: s });
                              O(0);
                            }}
                          >
                            {s || "Semua " + titles[k]}
                          </button>
                        ))
                      : tabs[page].map((t) => (
                          <button
                            key={t}
                            className={k === t ? "selected" : ""}
                            onClick={() => go(page, t)}
                          >
                            {titles[t] || "Ringkasan"}
                          </button>
                        ))}
                </div>
                {titles[k] &&
                  allowed(k) &&
                  !["vehicles", "drivers", "cash", "clients", "audit"].includes(
                    k,
                  ) && (
                    <button
                      className="primary"
                      onClick={() => edit(k, k === "profile" ? d.profile : {})}
                    >
                      <Plus />
                      {k === "profile"
                        ? "Ubah Profil"
                        : k === "invoices"
                          ? "Buat Invoice"
                          : "Tambah " + titles[k]}
                    </button>
                  )}
              </div>
              {k === "profile" ? (
                <div className="settingsGrid">
                  <section className="card">
                    <h3>
                      <Truck />
                      Profil Perusahaan
                    </h3>
                    <Logo />
                    {Object.entries(d.profile).map(([key, value]) => (
                      <p key={key}>
                        {labels[key] || key} • {value}
                      </p>
                    ))}
                  </section>
                  <section className="card">
                    <h3>
                      <Users />
                      Akses Akun
                    </h3>
                    <p>{demo ? "Mode lokal" : u.name}</p>
                    <div className="statLine">
                      Hak akses<b>{demo ? "Perangkat lokal" : u.role}</b>
                    </div>
                  </section>
                  <section className="card">
                    <h3>
                      <Settings />
                      Login Google
                    </h3>
                    <p>{demo ? "Tidak aktif di mode lokal" : u.email}</p>
                  </section>
                  <section className="card">
                    <h3>
                      <HardDrive />
                      Backup Data
                    </h3>
                    <p>
                      {demo
                        ? "Data tersimpan di browser ini. Gunakan menu Mode lokal untuk mengunduh cadangan."
                        : "Akses " + u.email + " • " + u.role}
                    </p>
                    <button onClick={() => U("account")}>
                      {demo ? "Backup Data" : "Menu Akun"}
                    </button>
                  </section>
                  <section className="card">
                    <h3>
                      <Wallet />
                      Akun Kas
                    </h3>
                    {d.accounts.map((a) => (
                      <p key={a.id}>
                        {a.name} ·{" "}
                        {rp(
                          a.balance +
                            sum(d.cash.filter((c) => c.account === a.id)),
                        )}
                      </p>
                    ))}
                    <button onClick={() => go(8, "accounts")}>
                      Kelola Akun Kas
                    </button>
                  </section>
                  <section className="card">
                    <h3>
                      <FileText />
                      Preferensi Invoice
                    </h3>
                    <p>Format nomor · {d.profile.prefix}</p>
                    <p>Pengingat · {d.profile.days} hari</p>
                    {admin && (
                      <button onClick={() => edit("profile", d.profile)}>
                        Ubah Preferensi
                      </button>
                    )}
                  </section>
                </div>
              ) : (
                <>
                  <div className="tools">
                    {["vehicles", "clients"].includes(k) && (
                      <>
                        <h3>
                          {k === "vehicles" ? (
                            <>
                              <Truck />
                              Galeri Armada
                            </>
                          ) : (
                            <>
                              <Users />
                              Daftar Klien
                            </>
                          )}
                        </h3>
                        <button
                          aria-pressed={grid}
                          onClick={() => {
                            setGrid(!grid);
                            O(0);
                          }}
                        >
                          <LayoutDashboard />
                          {grid ? "Daftar" : "Galeri"}
                        </button>
                      </>
                    )}
                    {filter.scope && (
                      <button onClick={() => F({})}>
                        {
                          {
                            open: "Belum lunas",
                            active: "Rit aktif",
                            ready: "Siap ditagih",
                            late: "Jatuh tempo",
                          }[filter.scope]
                        }
                        <X />
                      </button>
                    )}
                    {k !== "reports" && (
                      <label className="search">
                        <Search />
                        <input
                          placeholder="Cari data…"
                          value={filter.q || ""}
                          onChange={(e) => {
                            F({ ...filter, q: e.target.value });
                            O(0);
                          }}
                        />
                      </label>
                    )}
                    {!["clients", "vehicles", "drivers", "accounts"].includes(
                      k,
                    ) && periodPicker}
                    {[
                      "orders",
                      "trips",
                      "invoices",
                      "rates",
                      "cash",
                      "reports",
                    ].includes(k) && filterBox("client", "Klien", d.clients)}
                    {["orders", "trips", "reports"].includes(k) &&
                      filterBox("vehicle", "Armada", d.vehicles)}
                    {k === "reports" && (
                      <button
                        onClick={() => {
                          F({});
                          D(4);
                        }}
                      >
                        Reset Filter
                      </button>
                    )}
                    {k === "cash" && (
                      <>
                        {filterBox("account", "Akun", d.accounts)}
                        {filterBox(
                          "trip",
                          "Rit",
                          d.trips.map((t) => ({ id: t.id, name: t.container })),
                        )}
                      </>
                    )}
                    {k !== "reports" && (
                      <>
                        {!["invoices", "advances"].includes(k) &&
                          filterBox("status", "Status", [
                            ...new Set(
                              d[k].map((o) => status(k, o)).filter(Boolean),
                            ),
                          ])}
                        <button
                          onClick={() => F({ ...filter, asc: !filter.asc })}
                        >
                          {filter.asc ? "Terlama" : "Terbaru"}
                        </button>
                        <button onClick={() => csv(k, rows)}>
                          <Download />
                          CSV
                        </button>
                      </>
                    )}
                  </div>
                  {dates}

                  {k === "reports" ? (
                    <>
                      <div className="metrics">
                        {[
                          ["Ditagihkan", sum(inv, "total")],
                          [
                            "Kas masuk",
                            sum(transactions.filter((c) => c.amount > 0)),
                          ],
                          [
                            "Kas keluar",
                            Math.abs(
                              sum(transactions.filter((c) => c.amount < 0)),
                            ),
                          ],
                          [
                            "Biaya aktual",
                            sum(
                              list("advances")
                                .filter((a) => a.status === "Selesai")
                                .flatMap((a) => a.expenses),
                            ),
                          ],
                        ].map(([s, n]) => (
                          <section className="card" key={s}>
                            {s}
                            <h3>{rp(n)}</h3>
                          </section>
                        ))}
                      </div>
                      {["Ringkasan", "Operasional"].includes(report) && (
                        <Insights {...{ d, k, trips, inv, day, edit }} />
                      )}
                      {report === "Ringkasan" && (
                        <div className="split">
                          {chart}
                          {reminders}
                        </div>
                      )}
                      {report === "Arus Kas" && chart}
                      {report === "Piutang" && reminders}
                      {report === "Ringkasan" && (
                        <section className="card">
                          <h3>Tagihan, pembayaran invoice dan biaya</h3>
                          <div className="legend">
                            <span>Pembayaran</span>
                            <span>Biaya aktual</span>
                            <span>Ditagihkan</span>
                          </div>
                          <Trend
                            rows={analysis}
                            keys={["Pembayaran", "Biaya", "Ditagihkan"]}
                          />
                        </section>
                      )}
                      {["Ringkasan", "Margin"].includes(report) && (
                        <>
                          <section className="card">
                            <h3>Margin per rit</h3>
                            <p>
                              Nilai baris invoice sebelum pajak dan penyesuaian
                              dikurangi biaya yang diselesaikan. Semua alokasi
                              untuk rit terpilih disertakan.
                            </p>
                            <div className="scroll">
                              <table>
                                <thead>
                                  <tr>
                                    {[
                                      "Kontainer",
                                      "Tanggal",
                                      "Tagihan",
                                      "Biaya",
                                      "Margin sementara",
                                    ].map((s) => (
                                      <th key={s}>{s}</th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {trips.map((t) => {
                                    let value = d.invoices
                                      .filter((i) => i.status === "Terbit")
                                      .flatMap((i) =>
                                        i.lines.filter((l) => l.trip === t.id),
                                      )
                                      .reduce((n, l) => n + l.price * l.qty, 0);
                                    let a = d.advances.filter(
                                        (a) => a.trip === t.id,
                                      ),
                                      cost = sum(
                                        a
                                          .filter((a) => a.status === "Selesai")
                                          .flatMap((a) => a.expenses),
                                      );
                                    return (
                                      <tr
                                        key={t.id}
                                        onClick={() => edit("trips", t, true)}
                                      >
                                        <td>{t.container}</td>
                                        <td>{fmt(t.date, true)}</td>
                                        <td>{rp(value)}</td>
                                        <td>{rp(cost)}</td>
                                        <td>
                                          {a.length &&
                                          a.every((a) => a.status === "Selesai")
                                            ? rp(value - cost)
                                            : "Biaya belum lengkap"}
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          </section>
                          <section className="card">
                            Biaya aktual berdasarkan pertanggungjawaban uang
                            jalan pada tanggal pemberian. Selisih kas bukan
                            laba. Filter armada membatasi data yang terkait
                            langsung dengan rit.
                          </section>
                        </>
                      )}
                      {[
                        ["trips", trips],
                        ["invoices", inv],
                        ["cash", transactions],
                      ]
                        .filter(
                          ([key]) =>
                            report === "Ringkasan" ||
                            key ===
                              {
                                Operasional: "trips",
                                "Arus Kas": "cash",
                                Piutang: "invoices",
                              }[report],
                        )
                        .map(([k, a]) => (
                          <section key={k} className="card">
                            <div className="row">
                              <h3>
                                {titles[k]} ({a.length})
                              </h3>
                              <button onClick={() => csv(k, a)}>
                                <Download />
                                CSV
                              </button>
                            </div>
                            {table(k, a)}
                          </section>
                        ))}
                    </>
                  ) : (
                    <>
                      {grid &&
                      ["clients", "vehicles"].includes(k) &&
                      rows.length ? (
                        <div className={"grid " + k}>
                          {rows.map((r) => (
                            <button
                              key={r.id}
                              className="card item"
                              onClick={() => edit(k, r, true)}
                            >
                              <GalleryItem {...{ k, r, d, Badge }} />{" "}
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div
                          className={
                            k === "cash"
                              ? "analysisPair"
                              : k === "advances" && allowed(k)
                                ? "analysisPair fundPair"
                                : ""
                          }
                        >
                          {k === "cash" && chart}
                          <section className="card">
                            <h3 className="listTitle">
                              {k === "orders" || k === "trips"
                                ? "Daftar Order & Rit"
                                : "Daftar " + titles[k]}
                            </h3>
                            {table(k, rows.slice(offset, offset + 10))}
                            <div className="tools">
                              {rows.length} data
                              <button
                                disabled={!offset}
                                onClick={() => O(offset - 10)}
                              >
                                <ChevronLeft />
                              </button>
                              {offset / 10 + 1}
                              <button
                                disabled={offset + 10 >= rows.length}
                                onClick={() => O(offset + 10)}
                              >
                                <ChevronRight />
                              </button>
                            </div>
                          </section>
                          {k === "advances" && allowed(k) && (
                            <AdvanceEntry {...{ d, edit, day }} />
                          )}
                        </div>
                      )}
                      <Insights {...{ k, d, day, edit }} />
                    </>
                  )}
                </>
              )}
            </>
          )}
          {error && !modal && <p role="alert">{error}</p>}
          {saved && !modal && (
            <div role="status" className="saved">
              <Check />
              {titles[saved.key]} tersimpan{demo ? " di browser ini" : ""}
            </div>
          )}
        </div>
      </main>
      <div className="dock">
        {["Beranda", "Order", "", "Armada", "Lainnya"].map((label, i) => {
          const Icon = [LayoutDashboard, Container, Plus, Truck, Ellipsis][i];
          return (
            <button
              key={i}
              className={
                i === 2
                  ? "primary"
                  : page === [0, 1, -1, 2][i] || (i === 4 && page > 2)
                    ? "current"
                    : ""
              }
              aria-label={label || "Buka aksi cepat"}
              onClick={() =>
                i === 2 ? U("quick") : i === 4 ? S(true) : go([0, 1, 0, 2][i])
              }
            >
              <Icon />
              {label}
            </button>
          );
        })}
      </div>
      {modal && (
        <Dialog
          key={modal.k + (modal.x.id || "") + modal.detail}
          {...modal}
          {...{
            d,
            demo,
            edit,
            save,
            err,
            error,
            busy,
            allowed,
            table,
            route,
            status,
            name,
            day,
            driver,
            trip,
          }}
          close={() => {
            M(null);
            err("");
          }}
        />
      )}
    </>
  );
}
const labels = {
  kind: "Jenis akun",
  model: "Tipe kendaraan",
  capacity: "Kapasitas",
  name: "Nama",
  date: "Tanggal",
  status: "Status",
  address: "Alamat",
  bank: "Bank, nomor rekening & nama pemilik",
  verified: "Rekening sudah diverifikasi",
  prefix: "Kode invoice",
  days: "Pengingat sebelum jatuh tempo (hari)",
  legal: "Nama legal",
  contact: "Kontak",
  npwp: "NPWP",
  note: "Catatan",
  client: "Klien",
  order: "Order",
  from: "Asal",
  to: "Tujuan",
  container: "Kontainer / DO",
  qty: "Jumlah",
  size: "Ukuran",
  type: "Tipe",
  grade: "Grade",
  load: "Muatan",
  price: "Tarif (Rp)",
  vehicle: "Armada",
  driver: "Sopir",
  trip: "Rit",
  amount: "Nominal (Rp)",
  account: "Akun kas / bank",
  balance: "Saldo awal (Rp)",
  direction: "Arah",
  ref: "Referensi",
  settled: "Tanggal penyelesaian",
  method: "Metode",
  due: "Jatuh tempo",
  receiver: "Penerima tagihan",
  shipping: "Pengiriman administrasi",
  admin: "Admin (Rp)",
  discount: "Potongan (Rp)",
  vat: "PPN (%)",
  withhold: "PPh (%)",
  vatBase: "Dasar PPN",
  withholdBase: "Dasar PPh",
  reason: "Alasan",
  end: "Berlaku sampai",
  plate: "Keterangan kendaraan",
  depot: "Profil depo",
};
const fields = {
  profile: "name address npwp contact bank verified prefix days",
  clients: "name legal contact address npwp status note",
  vehicles: "name plate model capacity status note",
  drivers: "name contact status note",
  orders: "name date client status note",
  trips:
    "order date from to container qty size type grade load price vehicle driver status note",
  accounts: "name kind date balance",
  cash: "direction account date amount name ref client trip",
  payment: "date amount account ref",
  advances: "trip date account method amount status note",
  invoices: "client name date due depot receiver address npwp shipping",
  rates: "client name date end price note",
  cancel: "reason",
  reverse: "reason",
};
const master = ["Aktif", "Nonaktif"],
  states = {
    orders: ["Draft", "Aktif", "Dibatalkan"],
    trips: ["Draft", "Dijadwalkan", "Berjalan", "Selesai", "Dibatalkan"],
    vehicles: [
      "Belum diatur",
      "Tersedia",
      "Beroperasi",
      "Perawatan",
      "Nonaktif",
    ],
    advances: ["Draft", "Diberikan", "Selesai"],
  };
const depots = ["Terracon 1", "Terracon 2"];
function Dialog({
  k,
  x,
  detail,
  d,
  demo,
  edit,
  close,
  save,
  err,
  error,
  busy,
  allowed,
  table,
  route,
  status,
  name,
  day,
  driver,
  trip,
}) {
  let invoice = k === "invoices",
    advance = k === "advances",
    locked = advance && x.status === "Diberikan";
  const [r, set] = state(() => ({
    ...([
      "accounts",
      "trips",
      "orders",
      "rates",
      "cash",
      "payment",
      "advances",
      "invoices",
    ].includes(k)
      ? { date: day }
      : {}),
    ...(states[k] || k === "clients" || k === "drivers"
      ? { status: (states[k] || master)[0] }
      : {}),
    ...{
      orders: { name: "ORD-" + String(d.orders.length + 1).padStart(4, "0") },
      trips: { qty: 1, price: 0 },
      cash: { direction: "Keluar" },
      accounts: { balance: 0 },
      advances: { expenses: [], settled: day },
      invoices: {
        name: number(d, day),
        due: shift(day, 30),
        lines: [],
        status: "Draft",
      },
    }[k],
    ...x,
  }));
  const [preview, setPreview] = state(false);
  const initial = React.useRef(JSON.stringify(r));
  function dismiss(event) {
    event.preventDefault();
    if (
      !busy &&
      (detail ||
        initial.current === JSON.stringify(r) ||
        confirm("Buang perubahan yang belum disimpan?"))
    )
      close();
  }
  const ref = React.useRef();
  useEffect(() => {
    let el = ref.current;
    el.showModal();
    return () => el.close();
  }, []);
  function update(key, v) {
    let o = { [key]: v };
    if (key === "bank") o.verified = "Tidak";
    if (invoice && key === "client") {
      let c = find(d, "clients", v);
      Object.assign(o, {
        receiver: c?.legal || c?.name || "",
        address: c?.address || "",
        npwp: c?.npwp || "",
        lines: [],
        depot: "",
        shipping: "",
      });
    }
    if (invoice && key === "date" && v) o.name = number(d, v);
    if (key === "depot") {
      o.receiver = v
        ? v === depots[0]
          ? "PT D DEPOT KONTAINER SERVICE INDONESIA"
          : "PT ANUGRAH PERMATA SOPUTAN"
        : "";
      o.shipping = v
        ? "Divisi Trucking / EQP, Depo Terracon 1, Jl. Cakung Cilincing Raya No. 89, RT.5/RW.010, Semper Timur, Cilincing, Jakarta Utara 14130"
        : "";
    }
    set({ ...r, ...o });
  }
  let opts = {
    kind: ["Kas", "Bank"],
    status: locked ? ["Diberikan", "Selesai"] : states[k] || master,
    client: d.clients,
    order: d.orders.filter((o) => o.status !== "Dibatalkan"),
    vehicle: d.vehicles,
    driver: d.drivers,
    trip: d.trips
      .filter((t) => !advance || (t.driver && t.status !== "Dibatalkan"))
      .map((t) => ({
        id: t.id,
        name: t.container + " • " + route(t) + " • " + driver(t),
      })),
    account: d.accounts,
    method: ["Tunai", "Transfer"],
    direction: ["Masuk", "Keluar"],
    load: ["Empty", "Full"],
    verified: ["Tidak", "Ya"],
    depot: depots,
  };
  let title = (f) =>
    f === "name"
      ? {
          orders: "No. order / referensi",
          vehicles: "Nomor polisi",
          cash: "Kategori",
          rates: "Rute",
          invoices: "Nomor invoice",
        }[k] || "Nama"
      : labels[f] || f;
  function field(f, obj = r, fn = update) {
    let num =
        "price qty amount balance admin discount vat withhold vatBase withholdBase days"
          .split(" ")
          .includes(f),
      type = num
        ? "number"
        : ["date", "due", "settled", "end"].includes(f)
          ? "date"
          : "text";
    let props = {
      "aria-label": title(f),
      value: obj[f] ?? "",
      disabled:
        (k === "accounts" && !!r.id && ["date", "balance"].includes(f)) ||
        (locked && ["trip", "date", "account", "amount", "method"].includes(f)),
      required:
        ("kind name date from to container qty amount balance account client order due prefix reason end"
          .split(" ")
          .includes(f) &&
          !(k === "cash" && f === "client")) ||
        (f === "trip" && advance) ||
        (f === "ref" && k === "payment"),
      onChange: (e) =>
        fn(f, num && e.target.value !== "" ? +e.target.value : e.target.value),
    };
    return (
      <label key={f}>
        {title(f)}
        {opts[f] ? (
          <select {...props}>
            <option value="">Pilih…</option>
            {opts[f]
              .filter((a) => a.status !== "Nonaktif" || a.id === obj[f])
              .map((a) => (
                <option key={a.id || a} value={a.id || a}>
                  {a.name || a}
                </option>
              ))}
          </select>
        ) : (
          <input
            {...props}
            type={type}
            min={
              num
                ? ["qty", "amount"].includes(f) && !advance
                  ? 1
                  : 0
                : undefined
            }
            step={["vat", "withhold"].includes(f) ? ".01" : undefined}
          />
        )}
      </label>
    );
  }
  function lineItems(key, cols, blank) {
    return (
      <>
        {r[key].map((l, i) => (
          <div className="fields line" key={i}>
            {cols
              .split(" ")
              .filter((f) => f !== "reason" || !l.trip)
              .map((f) =>
                field(f, l, (a, b) =>
                  update(
                    key,
                    r[key].map((z, j) => (i === j ? { ...z, [a]: b } : z)),
                  ),
                ),
              )}
            <button
              type="button"
              onClick={() =>
                update(
                  key,
                  r[key].filter((_, j) => j !== i),
                )
              }
            >
              <Trash2 />
              Hapus
            </button>
          </div>
        ))}
        <button type="button" onClick={() => update(key, [...r[key], blank])}>
          <Plus />
          {invoice ? "Baris manual" : "Biaya aktual"}
        </button>
      </>
    );
  }
  let relations = (t, rows) =>
    rows.length ? (
      <section key={t}>
        <h3>{titles[t]}</h3>
        {table(t, rows)}
      </section>
    ) : null;
  let related = d.trips.filter(
    (t) =>
      ({
        clients: t.client,
        drivers: t.driver,
        vehicles: t.vehicle,
        orders: t.order,
        trips: t.id,
      })[k] === r.id,
  );
  let act = (key, label, data) =>
    allowed(key) && (
      <button type="button" onClick={() => edit(key, data)}>
        {label}
      </button>
    );
  let print = (
    <button type="button" onClick={() => window.print()}>
      <Printer />
      Cetak / Simpan PDF
    </button>
  );
  function submit(e) {
    e.preventDefault();
    let action = e.nativeEvent.submitter?.value;
    if (
      (action === "Terbit" ||
        r.status === "Dibatalkan" ||
        ["cancel", "reverse"].includes(k)) &&
      !confirm("Konfirmasi tindakan ini?")
    )
      return;
    if (advance && r.status === "Selesai" && r.amount !== sum(r.expenses)) {
      const diff = r.amount - sum(r.expenses);
      if (
        !confirm(
          (diff > 0
            ? "Pengembalian sudah diterima"
            : "Kurang bayar sudah dibayarkan") +
            " sebesar " +
            rp(Math.abs(diff)) +
            " pada " +
            r.settled +
            "? Saldo akun akan berubah.",
        )
      )
        return;
      return save(k, { ...r, confirmed: "Ya" });
    }
    save(k, invoice ? { ...r, status: action || "Draft" } : r);
  }
  return (
    <dialog
      ref={ref}
      className={
        invoice || (detail && k === "trips")
          ? "big"
          : !detail &&
              ["drivers", "clients", "vehicles", "advances", "cash"].includes(k)
            ? "drawer"
            : ""
      }
      onCancel={dismiss}
    >
      <div className="row modalhead">
        {demo && <span className="demo">Lokal</span>}
        <h2>
          {detail
            ? "Detail "
            : r.id || k === "profile"
              ? "Ubah "
              : ["payment", "cash"].includes(k)
                ? "Catat "
                : k === "invoices"
                  ? "Buat "
                  : ["cancel", "reverse"].includes(k)
                    ? ""
                    : "Tambah "}
          {titles[k]}
        </h2>
        <button aria-label="Tutup" onClick={dismiss}>
          <X />
        </button>
      </div>
      {detail ? (
        <div className="body">
          {k === "trips" && <TripSummary {...{ r, d, act }} />}
          {k === "clients" && r.id === "gi" && (
            <img
              width="180"
              className="giant-logo"
              alt="Giant Transporter Indonesia"
              src="/giant-transparent.png"
            />
          )}
          {invoice ? (
            <>
              <Invoice r={r} d={d} />
              <h3>
                {status(k, r)} · Sisa {rp(due(d, r))}
              </h3>
              {r.reason}
              <div className="tools">
                {print}
                {due(d, r) > 0 &&
                  act("payment", "Catat Pembayaran", {
                    invoice: r.id,
                    amount: due(d, r),
                  })}
                {r.status === "Terbit" &&
                  !paid(d, r) &&
                  act("cancel", "Batalkan", { invoice: r.id })}
              </div>
              {relations(
                "cash",
                d.cash.filter((c) => c.invoice === r.id),
              )}
            </>
          ) : (
            <>
              <div className="fields">
                {(fields[k]?.split(" ") || Object.keys(x)).map((f) => (
                  <div key={f}>
                    <small>{title(f)}</small>
                    {opts[f]?.find((a) => a.id && a.id === r[f])?.name ||
                      (["price", "amount", "balance"].includes(f)
                        ? rp(r[f])
                        : typeof r[f] === "object"
                          ? JSON.stringify(r[f])
                          : r[f] || "—")}
                  </div>
                ))}
              </div>
              {advance && (
                <>
                  {r.expenses.map((e, i) => (
                    <p key={i}>
                      {e.name} • {rp(e.amount)}
                    </p>
                  ))}
                  {print}
                  {relations(
                    "cash",
                    d.cash.filter((c) => c.advance === r.id),
                  )}
                </>
              )}
              <div className="tools">
                {k === "orders" &&
                  r.status !== "Dibatalkan" &&
                  act("trips", "Tambah Rit", { order: r.id })}
                {k === "trips" && act("advances", "Uang Jalan", { trip: r.id })}
                {k === "cash" &&
                  r.manual &&
                  !r.reversed &&
                  act("reverse", "Koreksi", { ref: r.id })}
              </div>
              {k === "clients" && (
                <>
                  <h3>Tren tagihan • 4 minggu</h3>
                  <Trend
                    keys={["Ditagihkan"]}
                    rows={[3, 2, 1, 0].map((n) => {
                      let end = shift(day, -7 * n),
                        start = shift(end, -6);
                      return {
                        label: fmt(start),
                        Ditagihkan: sum(
                          d.invoices.filter(
                            (i) =>
                              i.client === r.id &&
                              i.date >= start &&
                              i.date <= end &&
                              i.status === "Terbit",
                          ),
                          "total",
                        ),
                      };
                    })}
                  />
                  {relations(
                    "orders",
                    d.orders.filter((o) => o.client === r.id),
                  )}
                  {relations(
                    "rates",
                    d.rates.filter((o) => o.client === r.id),
                  )}
                </>
              )}
              {k !== "trips" && relations("trips", related)}
              {related.length > 0 &&
                relations(
                  "advances",
                  d.advances.filter((a) =>
                    related.some((t) => t.id === a.trip),
                  ),
                )}
              {["clients", "orders", "trips"].includes(k) &&
                relations(
                  "invoices",
                  d.invoices.filter(
                    (i) =>
                      i.client === r.id ||
                      i.lines.some((l) => related.some((t) => t.id === l.trip)),
                  ),
                )}
              {["orders", "trips", "invoices"].includes(k) &&
                relations(
                  "audit",
                  d.audit.filter((a) => a.id === r.id),
                )}
            </>
          )}
          {[
            "orders",
            "trips",
            "clients",
            "invoices",
            "cash",
            "advances",
            "vehicles",
          ].includes(k) && (
            <section className="proofs">
              <h3>Lampiran</h3>
              {d.proofs
                ?.filter((a) => a.parent === k && a.record === r.id)
                .map((a, i) => (
                  <a
                    key={a.id}
                    download={"bukti-" + (i + 1) + "." + a.ext}
                    href={demo ? a.file : "/api/proof?id=" + a.id}
                  >
                    Unduh bukti {i + 1} ({a.ext})
                  </a>
                ))}
              {allowed("proof") && (
                <label>
                  PDF, PNG atau JPEG • maks. 2 MB
                  <input
                    type="file"
                    disabled={busy}
                    accept="image/png,image/jpeg,application/pdf"
                    onChange={async (e) => {
                      let file = e.target.files[0];
                      if (!file) return;
                      if (file.size > 2097152) return err("Batas 2 MB");
                      let reader = new FileReader();
                      reader.onload = () =>
                        save("proof", {
                          parent: k,
                          record: r.id,
                          file: reader.result,
                        });
                      reader.readAsDataURL(file);
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
              {error && <p role="alert">{error}</p>}
            </section>
          )}
          {allowed(k) &&
            fields[k] &&
            k !== "cash" &&
            (!invoice || r.status === "Draft") &&
            (!advance || r.status !== "Selesai") && (
              <button className="primary" onClick={() => edit(k, x)}>
                {locked ? "Selesaikan Uang Jalan" : "Ubah " + titles[k]}
              </button>
            )}
        </div>
      ) : (
        <form
          onSubmit={submit}
          className="body"
          onInvalidCapture={() => setPreview(false)}
        >
          {invoice && (
            <div className="invoiceTabs">
              {["Form", "Pratinjau A4"].map((label, i) => (
                <button
                  type="button"
                  key={label}
                  aria-pressed={preview === Boolean(i)}
                  onClick={() => setPreview(Boolean(i))}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <div
            className={invoice ? "composer" + (preview ? " preview" : "") : ""}
          >
            <div>
              {invoice && (
                <h3>
                  <FileText />
                  Invoice Studio
                </h3>
              )}
              <div className="fields">
                {fields[k].split(" ").map((f) => field(f))}
              </div>
              {advance && (
                <>
                  <p>
                    Uang muka menjadi kas keluar saat diberikan. Biaya final
                    mengikuti rincian aktual.
                  </p>
                  {r.status === "Selesai" && (
                    <>
                      {field("settled")}
                      {lineItems("expenses", "name amount", {
                        name: "BBM",
                        amount: 0,
                      })}
                      <p>
                        {r.amount >= sum(r.expenses)
                          ? "Pengembalian"
                          : "Kekurangan"}{" "}
                        {rp(Math.abs(r.amount - sum(r.expenses)))}
                      </p>
                    </>
                  )}
                </>
              )}
              {invoice && (
                <>
                  <h3>
                    <Truck />
                    Rit Siap Ditagih
                  </h3>
                  {!d.trips.some(
                    (t) =>
                      t.client === r.client &&
                      t.status === "Selesai" &&
                      remaining(d, t.id, r.id) > 0,
                  ) && (
                    <p>
                      Pilih klien dengan rit selesai atau tambahkan baris
                      manual.
                    </p>
                  )}
                  {d.trips
                    .filter(
                      (t) =>
                        t.client === r.client &&
                        t.status === "Selesai" &&
                        remaining(d, t.id, r.id) > 0,
                    )
                    .map((t) => (
                      <button
                        type="button"
                        key={t.id}
                        disabled={r.lines.some((l) => l.trip === t.id)}
                        onClick={() =>
                          update("lines", [
                            ...r.lines,
                            {
                              trip: t.id,
                              container: t.container,
                              date: t.date,
                              to: t.to,
                              size: t.size || "",
                              type: t.type || "",
                              grade: t.grade || "",
                              load: t.load || "",
                              qty: remaining(d, t.id, r.id),
                              price: t.price,
                            },
                          ])
                        }
                      >
                        <Plus />
                        {t.container} • {route(t)}
                      </button>
                    ))}
                  {lineItems(
                    "lines",
                    "container date to qty size type grade load price reason",
                    { date: day, qty: 1, price: 0 },
                  )}
                  <p>
                    Dasar pajak kosong memakai subtotal. Pembulatan ke rupiah
                    terdekat.
                  </p>
                  <div className="fields">
                    {[
                      "admin",
                      "discount",
                      "vat",
                      "vatBase",
                      "withhold",
                      "withholdBase",
                    ].map((f) => field(f))}
                  </div>
                </>
              )}
            </div>
            {invoice && (
              <section className="previewSheet">
                <h3>
                  <FileText />
                  Pratinjau Invoice (A4)
                </h3>
                <Invoice r={r} d={d} />
              </section>
            )}
          </div>
          <div className="tools actions">
            {error && <span role="alert">{error}</span>}
            <button type="button" onClick={dismiss}>
              Kembali
            </button>
            {invoice && (
              <button disabled={busy} value="Draft">
                Simpan Draft
              </button>
            )}
            <button
              className="primary"
              disabled={busy}
              value={invoice ? "Terbit" : ""}
            >
              {busy ? "Menyimpan…" : invoice ? "Terbitkan Invoice" : "Simpan"}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
function Invoice({ r, d }) {
  let a = r.issuer ? JSON.parse(r.issuer) : d.profile,
    { subtotal, pph, ppn, total } = calc(r);
  return (
    <article className="paper">
      <div className="row">
        <Logo />
        <div>
          <h2>INVOICE</h2>
          {r.name}
          <br />
          {fmt(r.date, true)} • {r.status}
        </div>
      </div>
      <b>{a.name}</b>
      <br />
      {a.address} {a.npwp} {a.contact}
      <p>
        Kepada <b>{r.receiver}</b>
        <br />
        {r.address} {r.npwp}
        <br />
        {r.shipping}
      </p>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {[
                "Kontainer / DO",
                "Tanggal",
                "Qty",
                "Size / Type",
                "Grade",
                "Harga",
                "Total",
              ].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {r.lines.map((l, i) => (
              <tr key={i}>
                <td>
                  {l.container}
                  <br />
                  {l.to}
                </td>
                <td>{fmt(l.date, true)}</td>
                <td>{l.qty}</td>
                <td>
                  {l.size} {l.type}
                </td>
                <td>
                  {l.grade} {l.load}
                </td>
                <td>{rp(l.price)}</td>
                <td>{rp(l.qty * l.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="totals">
        {[
          ["Subtotal", subtotal],
          ["Admin", r.admin],
          ["PPN " + (r.vat || 0) + "%", ppn],
          ["Potongan", -r.discount],
          ["PPh " + (r.withhold || 0) + "%", -pph],
          ["Total", total],
        ].map(([a, n]) => (
          <div className="row" key={a}>
            {a}
            <b>{rp(n || 0)}</b>
          </div>
        ))}
        <p>
          Terbilang •{" "}
          {total >= 0 && Number.isSafeInteger(total)
            ? words(total) + " rupiah"
            : "Periksa jumlah"}
        </p>
        Jatuh tempo {fmt(r.due, true)}
        <br />
        {a.bank}
        <p>Hormat kami,</p>
        <br />
        <br />
        {a.name}
      </div>
    </article>
  );
}
createRoot(document.getElementById("root")).render(<App />);
