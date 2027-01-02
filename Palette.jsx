import React, { useState, useRef, useEffect } from "react";
import {
  Search,
  Zap,
  X,
  ArrowUpRight,
  FileText,
  Truck,
  Users,
  Route,
  Wallet,
  Container,
  UserRound,
  Landmark,
} from "lucide-react";

const commands = [
  ["orders", "Tambah Order", Container],
  ["trips", "Tambah Rit", Route],
  ["advances", "Beri Uang Jalan", Wallet],
  ["cash", "Catat Transaksi", Landmark],
  ["invoices", "Buat Invoice", FileText],
  ["clients", "Tambah Klien", Users],
  ["vehicles", "Tambah Armada", Truck],
  ["drivers", "Tambah Sopir", UserRound],
  ["accounts", "Tambah Akun Kas", Wallet],
];
export default function Palette({
  quick,
  nav,
  icons,
  go,
  d,
  edit,
  allowed,
  close,
}) {
  const ref = useRef(null);
  const [q, set] = useState("");
  const [index, select] = useState(0);
  useEffect(() => {
    const el = ref.current;
    el.showModal();
    el.querySelector("input").focus();
    return () => el.close();
  }, []);
  const query = q.toLowerCase().trim();
  const options = quick
    ? commands
        .filter(([k]) => allowed(k))
        .map(([k, title, Icon]) => ({ title, Icon, run: () => edit(k) }))
    : nav.map((title, i) => ({ title, Icon: icons[i], run: () => go(i) }));
  if (quick && allowed("payment"))
    options.push({
      title: "Catat Pembayaran",
      Icon: Landmark,
      run: () => go(5, "invoices", { scope: "open" }),
    });
  if (query && !quick) {
    for (const [k, , Icon] of commands) {
      for (const r of d[k]) {
        const title = r.name || r.container || r.note || "Uang jalan";
        const route = k === "trips" ? r : d.trips.find((t) => t.id === r.trip);
        const info = [
          r.date,
          route?.container,
          route?.from,
          route?.to,
          d.clients.find((c) => c.id === r.client)?.name,
          r.ref,
        ]
          .filter(Boolean)
          .join(" · ");
        options.push({ title, info, Icon, run: () => edit(k, r, true) });
      }
    }
  }
  const matches = options
    .filter((o) =>
      (o.title + " " + (o.info || "")).toLowerCase().includes(query),
    )
    .slice(0, 30);
  function keys(e) {
    if (e.key === "Enter" && e.target.tagName === "INPUT") {
      e.preventDefault();
      matches[index]?.run();
    }
    if (["ArrowDown", "ArrowUp"].includes(e.key) && matches.length) {
      e.preventDefault();
      let n =
        (index + (e.key === "ArrowDown" ? 1 : -1) + matches.length) %
        matches.length;
      select(n);
      ref.current
        .querySelectorAll(".results button")
        [n]?.scrollIntoView({ block: "nearest" });
    }
  }
  return (
    <dialog className="palette" ref={ref} onCancel={close} onKeyDown={keys}>
      <div className="row modalhead">
        <h2>
          {quick ? <Zap /> : <Search />}
          {quick ? "Aksi Cepat" : "Pencarian"}
        </h2>
        <button aria-label="Tutup" onClick={close}>
          <X />
        </button>
      </div>
      <div className="body">
        <input
          aria-label="Cari"
          placeholder={
            quick
              ? "Cari tindakan…"
              : "Cari menu, klien, kontainer, nomor polisi…"
          }
          value={q}
          onChange={(e) => {
            set(e.target.value);
            select(0);
          }}
        />
        <div className="results">
          {matches.map(({ title, info, Icon, run }, i) => (
            <button
              className={index === i ? "marked" : ""}
              key={i}
              onClick={run}
            >
              <Icon />
              <span>
                {title}
                {info && <small>{info}</small>}
              </span>
              <ArrowUpRight />
            </button>
          ))}
          {!matches.length && <p>Tidak ada hasil yang cocok.</p>}
        </div>
      </div>
    </dialog>
  );
}
