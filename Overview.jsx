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
const subtitles = [
  "",
  "Kelola order klien dan perjalanan kontainer.",
  "Kelola kendaraan, kesiapan armada, dan penugasan sopir.",
  "Pantau uang muka dan biaya aktual per rit.",
  "Pantau mutasi dan saldo setiap akun kas atau bank.",
  "Susun tagihan dan catat pembayaran klien.",
  "Kelola kontak, profil penagihan, dan tarif klien.",
  "Tinjau kinerja operasional dan arus kas.",
  "Atur identitas perusahaan dan preferensi penagihan.",
];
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
}) {
  const count = (rows, status) =>
    rows.filter((t) => t.status === status).length;
  const advances = list("advances").filter((a) => a.status !== "Draft"),
    completed = advances.filter((a) => a.status === "Selesai");
  const vehicles = d.vehicles;
  const amount = inv.reduce((v, i) => v + due(d, i), 0);
  const data = [
    [],
    [
      [Container, "Total order", list("orders").length],
      [CalendarDays, "Dijadwalkan", count(trips, "Dijadwalkan")],
      [Route, "Berjalan", count(trips, "Berjalan")],
      [CheckCircle2, "Selesai", count(trips, "Selesai")],
    ],
    [
      [Truck, "Total armada", vehicles.length],
      [CheckCircle2, "Tersedia", count(vehicles, "Tersedia")],
      [Clock, "Belum diatur", count(vehicles, "Belum diatur")],
      [UserRound, "Sopir", d.drivers.length],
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
      [Landmark, "Akun kas & bank", d.accounts.length],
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
      [Wallet, "Selisih kas", rp(sum(transactions))],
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
      <div className="page-title">
        <h1>{nav[page]}</h1>
        <p>{subtitles[page]}</p>
      </div>
      {data.length > 0 && (
        <div className="metrics overview">
          {data.map(([Icon, label, val], i) => (
            <section key={i} className="card metric">
              <span className={"tile " + ["blue", "green", "amber", "red"][i]}>
                <Icon />
              </span>
              <div>
                {label}
                <b>{val}</b>
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
