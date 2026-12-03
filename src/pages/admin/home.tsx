"use client";

import React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import {
  Compass,
  Church,
  HeartHandshake,
  MapPin,
  Globe,
  Quote,
  ArrowUpRight,
  X,
  User,
} from "lucide-react";

const CARDS = [
  {
    id: "origins",
    tag: "1838 • Annecy, Frankreich",
    title: "Gründung & Erbe",
    summary:
      "Im Jahr 1838 gründete Pater Mermier in Annecy, Frankreich, die Kongregation der Missionare des hl. Franz von Sales.",
    detail:
      "Der Diener Gottes P. Peter Maria Mermier gründete die Kongregation 1838 in Annecy, Frankreich – inspiriert von der sanftmütigen Spiritualität des hl. Franz von Sales, um den Glauben zu erneuern und das Evangelium zu verkünden.",
    icon: MapPin,
    accent: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  },
  {
    id: "germany",
    tag: "Weltweite Mission • Deutschland",
    title: "Dienst in deutschen Diözesen",
    summary:
      "Priester aus verschiedenen Ländern wirken in deutschen Diözesen, führen die Sendung der Kirche fort und verkünden das Evangelium mit Hingabe und Eifer.",
    detail:
      "Von Annecy aus zogen die Missionare in verschiedene Teile der Welt, um die Sendung Christi fortzuführen. Heute dienen Mitbrüder aus aller Welt in Pfarreien und Diözesen in ganz Deutschland.",
    icon: Globe,
    accent: "bg-[#14233C]/10 text-[#14233C] border-[#14233C]/20",
  },
  {
    id: "level-1",
    tag: "Missionsebene 01",
    title: "Grenzmission & Evangelisierung",
    summary:
      "Das Evangelium an neue Grenzen und zu jenen bringen, die die Liebe Christi noch nicht kennengelernt haben.",
    detail:
      "Aufbruch zu neuen kulturellen und geografischen Grenzen, um die Botschaft der Hoffnung zu teilen und Menschen auf ihrem Weg zum Glauben zu begleiten.",
    icon: Compass,
    accent: "bg-sky-500/10 text-sky-800 border-sky-500/20",
  },
  {
    id: "level-2",
    tag: "Missionsebene 02",
    title: "Pastoraler Dienst",
    summary:
      "Diözesen und Pfarrgemeinden mit Mitgefühl, geistlicher Begleitung und den Sakramenten dienen.",
    detail:
      "Engagierter Dienst in den Gemeinden vor Ort – durch die Feier der Sakramente, persönliche Begleitung und den Aufbau lebendiger, einladender Pfarrgemeinden.",
    icon: Church,
    accent: "bg-emerald-500/10 text-emerald-800 border-emerald-500/20",
  },
  {
    id: "level-3",
    tag: "Missionsebene 03",
    title: "Glaubenserneuerung & Nächstenliebe",
    summary:
      "Herzen im Glauben erneuern, die Nächstenliebe stärken und ein christuszentriertes Leben sowie Zeugnis in der Welt aufbauen.",
    detail:
      "Förderung der persönlichen und gemeinschaftlichen Glaubenserneuerung sowie gelebte Nächstenliebe im Geist des hl. Franz von Sales.",
    icon: HeartHandshake,
    accent: "bg-rose-500/10 text-rose-800 border-rose-500/20",
  },
];

export default function WelcomeCardsPage() {
  return (
    <main className="min-h-screen text-[#14233C] flex flex-col justify-between">
      <div className="pb-5 mx-auto w-full">
        {/* Kompakte Zitat-Karte */}
        <div className="mb-6 flex flex-col items-center justify-between gap-3 rounded-lg border border-amber-900/15 bg-amber-500/10 px-6 py-4 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-3">
            <Quote className="h-5 w-5 shrink-0 text-amber-700" />
            <p className="font-serif text-sm font-medium italic text-[#14233C] sm:text-base">
              „Wir haben nichts zu suchen, nichts zu wünschen, als den Willen
              Gottes zu tun.“
            </p>
          </div>
          <span className="shrink-0 text-xs font-bold uppercase tracking-widest text-amber-900">
            — P. Peter Maria Mermier
          </span>
        </div>

        {/* Oberer Bereich: Header-Karte + Gründer-Karte nebeneinander */}
        <div className="grid gap-4 lg:grid-cols-12">
          {/* Header-Karte (8 Spalten) */}
          <header className="flex flex-col justify-between rounded-lg bg-[#14233C] p-6 text-white shadow-md sm:p-8 lg:col-span-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
              <div>
                <p className="text-xs font-serif  font-semibold uppercase tracking-[0.2em] text-amber-300 sm:text-lg">
                  Willkommen im Verwaltungsportal von
                </p>
                <h1 className="mt-2 font-serif text-xl font-bold leading-snug tracking-tight text-amber-50 sm:text-3xl">
                  KONGREGATION DER MISSIONARE DES Hl. FRANZ VON SALES (MSFS)
                  e.V.
                </h1>
              </div>
            </div>

            {/* Motto-Pill unten statt des Absatzes */}
            {/* Motto & Deutschland Badge Footer */}
            <div className="mt-5 flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
              {/* Mobile: 3-spaltiges Grid | Desktop: Kompakte Pill-Leiste */}
              <div className="grid grid-cols-3 items-center divide-x divide-amber-400/20 rounded-lg border border-amber-400/30 bg-white/5 text-center sm:inline-flex sm:items-center sm:divide-x-0 sm:rounded-full sm:px-4 sm:py-2">
                <span className="px-2 py-2 text-[10px] font-semibold uppercase leading-none tracking-wider text-amber-300 sm:p-0 sm:text-[11px] sm:tracking-[0.16em]">
                  Eine Sendung
                </span>
                <span className="hidden leading-none text-amber-500/70 sm:mx-2.5 sm:inline">
                  •
                </span>
                <span className="px-2 py-2 text-[10px] font-semibold uppercase leading-none tracking-wider text-amber-300 sm:p-0 sm:text-[11px] sm:tracking-[0.16em]">
                  Ein Geist
                </span>
                <span className="hidden leading-none text-amber-500/70 sm:mx-2.5 sm:inline">
                  •
                </span>
                <span className="px-2 py-2 text-[10px] font-semibold uppercase leading-none tracking-wider text-amber-300 sm:p-0 sm:text-[11px] sm:tracking-[0.16em]">
                  Eine Kirche
                </span>
              </div>

              {/* Deutschland-Flagge Badge */}
              <div className="flex shrink-0 items-center justify-center gap-2.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 sm:justify-start">
                <div className="flex h-3.5 w-5 flex-col overflow-hidden rounded-[2px]">
                  <span className="h-1/3 bg-[#1A1A1A]" />
                  <span className="h-1/3 bg-[#DD0000]" />
                  <span className="h-1/3 bg-[#FFCE00]" />
                </div>
                <span className="text-xs font-semibold leading-none tracking-wider text-amber-100">
                  DEUTSCHLAND
                </span>
              </div>
            </div>
          </header>

          {/* Separate Gründer-Karte mit Foto (4 Spalten) */}
          <aside className="flex flex-col justify-between rounded-lg border border-[#FFCE00] bg-white p-6 shadow-sm sm:flex-row sm:items-center lg:col-span-4 lg:flex-col lg:items-start lg:justify-between">
            <div className="flex items-center gap-4">
              {/* Gründer-Foto Container */}
              <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-lg border-2 border-amber-500/40 bg-[#FAF7F2] shadow-inner">
                <img
                  src="/assets/peter_2.png"
                  alt="P. Peter Maria Mermier"
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                    e.currentTarget.nextElementSibling?.classList.remove(
                      "hidden",
                    );
                  }}
                />
                <div className="hidden h-full w-full flex-col items-center justify-center text-amber-800/60">
                  <User className="h-8 w-8" />
                </div>
              </div>

              <div>
                <span className="inline-flex flex-wrap items-center gap-x-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-[10px] font-bold uppercase leading-tight tracking-wider text-amber-800 sm:text-xs sm:tracking-widest">
                  <span>Diener Gottes</span>
                  <span aria-hidden="true">•</span>
                  <span>Gründer</span>
                </span>
                <h2 className="mt-1.5 font-serif text-lg font-bold leading-tight text-[#14233C]">
                  P. Peter Maria Mermier
                </h2>
                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  Annecy, Frankreich • 1838
                </p>
              </div>
            </div>

            <p className="border-t border-[#ffea97] pt-4 mt-2.5 text-sm leading-relaxed text-slate-600 sm:mt-0 sm:max-w-xs lg:mt-4 lg:max-w-none">
              Gründer der Missionare des hl. Franz von Sales (MSFS). Sein Eifer
              für die Glaubenserneuerung prägt unsere Gemeinschaft weltweit bis
              heute.
            </p>
          </aside>
        </div>

        {/* Bento-Kartenraster */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {CARDS.map((card, index) => {
            const Icon = card.icon;
            const colSpan = index < 2 ? "lg:col-span-3" : "lg:col-span-2";

            return (
              <Dialog.Root key={card.id}>
                <Dialog.Trigger asChild>
                  <button
                    className={`${colSpan} group flex flex-col justify-between rounded-lg border border-amber-900/10 bg-white p-6 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:border-amber-500/50 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-amber-500`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${card.accent}`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {card.tag}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-amber-700" />
                      </div>

                      <h2 className="mt-4 font-serif text-lg font-bold text-[#14233C]">
                        {card.title}
                      </h2>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {card.summary}
                      </p>
                    </div>

                    <span className="mt-4 inline-block text-xs font-semibold text-amber-700 group-hover:underline">
                      Details lesen →
                    </span>
                  </button>
                </Dialog.Trigger>

                {/* Radix-Modal für erweiterte Karteninformationen */}
                <Dialog.Portal>
                  <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs" />
                  <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[90vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-lg border border-amber-900/15 bg-[#FAF7F2] p-6 shadow-xl focus:outline-none">
                    <div className="flex items-start justify-between gap-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${card.accent}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {card.tag}
                      </span>
                      <Dialog.Close asChild>
                        <button
                          aria-label="Schließen"
                          className="rounded-lg p-1 text-slate-500 hover:bg-amber-900/10 hover:text-slate-900"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </Dialog.Close>
                    </div>

                    <Dialog.Title className="mt-4 font-serif text-xl font-bold text-[#14233C]">
                      {card.title}
                    </Dialog.Title>
                    <Dialog.Description className="mt-2 text-sm leading-relaxed text-slate-700">
                      {card.detail}
                    </Dialog.Description>
                  </Dialog.Content>
                </Dialog.Portal>
              </Dialog.Root>
            );
          })}
        </div>
      </div>
    </main>
  );
}
