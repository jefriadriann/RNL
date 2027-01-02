import React from "react";
import {
  Truck,
  Users,
  Route,
  Wallet,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  ArrowDownLeft,
  ArrowUpRight,
  Landmark,
  UserRound,
  Container,
} from "lucide-react";
import { rp, sum, due, paid } from "./core";
import { Series, Ring } from "./Insights";
import { Plus, Download, ChartColumn } from "lucide-react";
import FleetPhoto from "./FleetPhoto";
export default function Overview({
  page,
  nav,
  d,
  list,
  inv,
  transactions,
  trips,
  day,
  tab,
  demo,
  edit,
  allowed,
  go,
  csv,
  end,
  points,
}) {
  const count = (rows, status) =>
    rows.filter((t) => t.status === status).length;
  const advances = list("advances").filter((a) => a.status !== "Draft"),
    completed = advances.filter((a) => a.status === "Selesai");
  const vehicles = d.vehicles;
  const amount = inv.reduce((v, i) => v + due(d, i), 0);
  function balance(kind) {
    const accounts = d.accounts.filter((a) => a.kind === kind && a.date <= end);
    return accounts.length
      ? rp(
          sum(accounts, "balance") +
            sum(
              d.cash.filter(
                (c) =>
                  c.date <= end && accounts.some((a) => a.id === c.account),
              ),
            ),
        )
      : "Belum diatur";
  }
  const data = [
    [],
    [
      [Container, "Total order", list("orders").length],
      [Truck, "Total Rit", trips.length],
      [CalendarDays, "Dijadwalkan", count(trips, "Dijadwalkan")],
      [Route, "Berjalan", count(trips, "Berjalan")],
      [CheckCircle2, "Selesai", count(trips, "Selesai")],
    ],
    [
      [Truck, "Total armada", vehicles.length],
      [CheckCircle2, "Tersedia", count(vehicles, "Tersedia")],
      [UserRound, "Sopir Aktif", count(d.drivers, "Aktif")],
      [Clock, "Perawatan", count(vehicles, "Perawatan")],
      [Truck, "Nonaktif", count(vehicles, "Nonaktif")],
    ],
    [
      [Wallet, "Uang muka", rp(sum(advances))],
      [
        Clock,
        "Belum selesai",
        rp(sum(advances.filter((a) => a.status === "Diberikan"))),
      ],
      [FileText, "Biaya aktual", rp(sum(completed.flatMap((a) => a.expenses)))],
      [
        ArrowDownLeft,
        "Pengembalian",
        rp(
          completed.reduce(
            (n, a) => n + Math.max(0, a.amount - sum(a.expenses)),
            0,
          ),
        ),
      ],
    ],
    [
      [Landmark, "Saldo Bank", balance("Bank")],
      [Wallet, "Saldo Kas", balance("Kas")],
      [
        ArrowDownLeft,
        "Kas masuk",
        rp(sum(transactions.filter((c) => c.amount > 0))),
      ],
      [
        ArrowUpRight,
        "Kas keluar",
        rp(Math.abs(sum(transactions.filter((c) => c.amount < 0)))),
      ],
    ],
    [
      [FileText, "Ditagihkan", rp(sum(inv, "total"))],
      [CheckCircle2, "Terbayar", rp(inv.reduce((n, i) => n + paid(d, i), 0))],
      [Wallet, "Piutang", rp(amount)],
      [Clock, "Terlambat", inv.filter((i) => i.due < day && due(d, i)).length],
    ],
    [
      [Users, "Klien terdaftar", d.clients.length],
      [Container, "Total order", d.orders.length],
      [Truck, "Rit selesai", count(d.trips, "Selesai")],
      [Wallet, "Piutang", rp(d.invoices.reduce((v, i) => v + due(d, i), 0))],
    ],
    [],
    [
      [Truck, "Armada", vehicles.length],
      [Users, "Klien", d.clients.length],
      [Landmark, "Akun kas", d.accounts.length],
      [Wallet, "Penyimpanan", demo ? "Lokal" : "Server"],
    ],
  ][page];
  return (
    <>
      <div className={"hero page-title page-" + page}>
        <FleetPhoto />
        <div className="eyebrow">PT Rimbang Nabolon Logistik</div>
        <h1>{page === 6 ? "Manajemen Klien" : nav[page]}</h1>
        {[2, 4, 6].includes(page) && (
          <div className="heroActions">
            {{
              2: [
                ["vehicles", "Armada"],
                ["drivers", "Sopir"],
              ],
              4: [["cash", "Transaksi"]],
              6: [["clients", "Klien"]],
            }[page].map(
              ([key, title], i) =>
                allowed(key) && (
                  <button
                    key={key}
                    className={!i ? "primary" : ""}
                    onClick={() => edit(key)}
                  >
                    <Plus />
                    Tambah {title}
                  </button>
                ),
            )}
            <button
              onClick={() => {
                const key = { 2: "vehicles", 4: "cash", 6: "clients" }[page];
                csv(key, list(key));
              }}
            >
              <Download />
              Ekspor CSV
            </button>
            <button onClick={() => go(7)}>
              <ChartColumn />
              Laporan
            </button>
          </div>
        )}
      </div>
      {page === 4 && d.accounts.some((a) => !a.kind) && (
        <button onClick={() => go(4, "accounts")}>
          Tentukan jenis akun untuk memasukkannya ke saldo kas atau bank.
        </button>
      )}
      {page !== 8 && data.length > 0 && (
        <div className={"summaryBand band" + page}>
          <div className="metrics overview">
            {data.map(([Icon, label, val], i) => (
              <section key={i} className="card metric">
                <span
                  className={
                    "tile " + ["blue", "green", "blue", "amber", "red"][i]
                  }
                >
                  <Icon />
                </span>
                <div>
                  {label}
                  <b>{val}</b>
                </div>
              </section>
            ))}
          </div>
          {page === 1 && (
            <Series
              title="Tren Rit"
              bars
              rows={points.map((p) => [
                p.date,
                trips.filter((t) => t.date >= p.date && t.date <= p.last)
                  .length,
              ])}
            />
          )}
          {page === 3 && (
            <>
              <Ring
                title="Penyelesaian"
                items={[
                  ["Selesai", completed.length],
                  ["Terbuka", advances.length - completed.length],
                ]}
              />
              <Series
                title="Tren Biaya Aktual"
                bars
                rows={points.map((p) => [
                  p.date,
                  sum(
                    completed
                      .filter((a) => a.date >= p.date && a.date <= p.last)
                      .flatMap((a) => a.expenses),
                  ),
                ])}
              />
            </>
          )}
        </div>
      )}
    </>
  );
}
