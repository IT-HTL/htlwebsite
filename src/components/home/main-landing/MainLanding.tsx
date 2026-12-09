"use client";

import { Suspense, useRef, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

import { GraduationCap, MapPin, Package, ShieldCheck, Users } from "lucide-react";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { HeroBackgroundVideo } from "@/components/home/HeroBackgroundVideo";
import { HeroMosaic, type MosaicTile } from "@/components/home/main-landing/HeroMosaic";
import { MainLandingForm } from "@/components/home/main-landing/MainLandingForm";
import { ReachMap } from "@/components/home/main-landing/ReachMap";
import { useGroupedReveal } from "@/components/home/main-landing/use-grouped-reveal";
import { useLanguage } from "@/contexts/language-context";
import { mainLanding, pick } from "@/data/main-landing-content";
import {
  ELECTRONIC_COMPONENTS_HREF,
  OTHER_SUPPLIERS_HREF,
  PARTNER_MIR_HREF,
  PARTNER_TERADYNE_HREF,
  PARTNER_UR_HREF,
} from "@/data/navigation";
import { tmeLandingPaths } from "@/data/tme-landing-content";
import { PALLETIZER_EVALUATION_SECTION_ID } from "@/data/palletizer-landing-content";
import { resolveBrandLogoUrl } from "@/lib/brand-logo";
import { localePath } from "@/lib/locale-path";
import { partnerLogos } from "@/data/partner-showcase";
import { serviceLandingPath } from "@/lib/service-landing-routes";

import "./main-landing.css";

const IMG = {
  cobot: "/media/Collaborative_station.png",
  amr: "/media/Internal%20Logistic.png",
  pallet: "/media/palletizer/eol-cell.webp",
  train: "/media/Training_Center_Imagen_Principal.svg",
  integrate: "/media/palletizer/end-of-line.jpg",
  parts: "/Resources_Videos_and_Images/tme_electronic_components.png",
  tech: "/media/palletizer/hero-still.jpg",
} as const;

export function MainLanding() {
  const { locale } = useLanguage();
  const heroRef = useRef<HTMLElement>(null);
  const landingRef = useRef<HTMLDivElement>(null);
  useGroupedReveal(landingRef);
  const L = locale === "en" ? "en" : "es";
  const t = mainLanding;
  const about = localePath("/sobre-nosotros", L);
  const pallet = serviceLandingPath("paletizadores", L);
  const logistics = serviceLandingPath("internal-logistics", L);
  const station = serviceLandingPath("collaborative-station", L);
  const training = localePath("/servicios/training-center", L);
  const parts = ELECTRONIC_COMPONENTS_HREF;
  const ur = localePath(PARTNER_UR_HREF, L);
  const mir = localePath(PARTNER_MIR_HREF, L);

  const tiles: MosaicTile[] = [
    {
      id: "tl",
      href: ur,
      title: L === "es" ? "Robots colaborativos" : "Collaborative robots",
      subtitle: L === "es" ? "Flexibilidad y seguridad" : "Flexibility and safety",
      image: IMG.cobot,
      imageX: 20,
      imageY: 0,
      imageW: 330,
      imageH: 230,
      video: "https://fwpc4smxzqimte0x.public.blob.vercel-storage.com/ur.mp4",
    },
    {
      id: "tr",
      href: logistics,
      title: L === "es" ? "Intralogística AMR" : "AMR intralogistics",
      subtitle: L === "es" ? "Transporte interno inteligente" : "Smarter internal transport",
      image: IMG.amr,
      imageX: 540,
      imageY: 0,
      imageW: 350,
      imageH: 230,
      video: "https://fwpc4smxzqimte0x.public.blob.vercel-storage.com/mir.mp4",
    },
    {
      id: "bl",
      href: training,
      title: L === "es" ? "Capacitación y servicio" : "Training and service",
      subtitle: L === "es" ? "Certificación en sitio" : "On-site certification",
      image: IMG.train,
      imageX: 10,
      imageY: 210,
      imageW: 290,
      imageH: 280,
      video: "https://fwpc4smxzqimte0x.public.blob.vercel-storage.com/tc.mp4",
    },
    {
      id: "br",
      href: station,
      title: L === "es" ? "Integración a medida" : "Custom integration",
      subtitle: L === "es" ? "Soluciones llave en mano" : "Turnkey solutions",
      image: IMG.integrate,
      imageX: 560,
      imageY: 210,
      imageW: 330,
      imageH: 290,
      video: "/media/hero-mosaic/integracion.mp4",
    },
    {
      id: "bc",
      href: tmeLandingPaths.page,
      title: L === "es" ? "Componentes industriales" : "Industrial components",
      subtitle: L === "es" ? "Portafolio TME y stock continuo" : "TME portfolio and ongoing stock",
      image: IMG.parts,
      imageX: 100,
      imageY: 370,
      imageW: 660,
      imageH: 145,
      logo: "/brand/tme-logo-rosa.png",
    },
    {
      id: "center",
      href: pallet,
      title: "HTL Palletizer Solution",
      image: IMG.pallet,
      imageX: 210,
      imageY: 0,
      imageW: 470,
      imageH: 400,
      featured: true,
      video: "/media/hero-mosaic/palletizer.mp4",
    },
  ];

  const cards = [
    { href: pallet, title: L === "es" ? "Paletizado colaborativo" : "Collaborative palletizing", body: L === "es" ? "Soluciones flexibles para el final de línea." : "Flexible end-of-line solutions.", image: "/media/landing-cards/palletizer.jpg" },
    { href: ur, title: L === "es" ? "Robots colaborativos" : "Collaborative robots", body: L === "es" ? "Flexibilidad y seguridad para más aplicaciones." : "Flexibility and safety for more applications.", image: "/media/landing-cards/ur.jpg" },
    { href: mir, title: L === "es" ? "Intralogística AMR" : "AMR intralogistics", body: L === "es" ? "Transporte interno más inteligente." : "Smarter internal transport.", image: "/media/landing-cards/mir.jpg" },
    { href: station, title: L === "es" ? "Integración a medida" : "Custom integration", body: L === "es" ? "Soluciones llave en mano para su industria." : "Turnkey solutions for your industry.", image: "/media/landing-cards/integracion.jpg" },
    { href: training, title: L === "es" ? "Capacitación y servicio" : "Training and service", body: L === "es" ? "Equipos productivos y personal certificado." : "Productive equipment and certified staff.", image: "/media/landing-cards/training.jpg" },
    { href: parts, title: L === "es" ? "Componentes industriales" : "Industrial components", body: L === "es" ? "Un amplio portafolio para su industria." : "A broad portfolio for your industry.", image: tmeLandingPaths.brandLogo, mark: true },
  ];

  return (
    <div ref={landingRef} className="main-landing min-w-0 overflow-x-clip">
      <section
        ref={heroRef}
        className="ml-section relative overflow-hidden pb-10 pt-[calc(env(safe-area-inset-top,0px)+var(--site-header-offset)+1.5rem)] sm:pb-12"
      >
        <div className="pointer-events-none absolute inset-0 z-0 opacity-40" aria-hidden>
          <HeroBackgroundVideo containerRef={heroRef} variant="fill" />
          <div className="ml-hero-shade absolute inset-0" />
        </div>
        <Particles />
        <div className="relative z-10 mx-auto grid max-w-[1520px] items-center gap-8 px-4 sm:px-6 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] lg:gap-8 lg:px-8">
          <div className="min-w-0">
            <div className="ml-enter">
              <BrandLogo className="h-16 w-auto sm:h-20" priority />
            </div>
            <h1 className="ml-enter ml-enter-title mt-5 max-w-full font-display text-[clamp(1.4rem,5.6vw,2.65rem)] font-extrabold leading-[1.12] tracking-tight text-balance text-[var(--ml-text)]">
              {pick(t.hero.title, L)}
            </h1>
            <p className="ml-enter ml-enter-2 mt-4 max-w-md text-sm leading-relaxed text-[var(--ml-muted)] sm:text-base">
              {pick(t.hero.subtitle, L)}
            </p>
            <div className="ml-enter ml-enter-3 mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a className="ml-btn" href="#soluciones">
                {pick(t.hero.ctaPrimary, L)} <ArrowIcon />
              </a>
              <Link className="ml-btn-ghost" href={about}>
                {pick(t.hero.ctaSecondary, L)}
              </Link>
            </div>
          </div>
          <div className="relative min-w-0">
            <HeroMosaic
              tiles={tiles}
              centerBadge={L === "es" ? "Solución clave" : "Key solution"}
              centerSub="PE20 · UR20  |  Conveyor a medida"
            />
          </div>
        </div>

        <div id="partners" className="ml-enter ml-enter-late relative z-10 mx-auto mt-8 max-w-[1440px] px-4 sm:mt-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 overflow-hidden rounded-2xl border border-[var(--ml-border)] bg-[color-mix(in_srgb,var(--ml-card)_88%,transparent)] sm:grid-cols-3">
            <Link href={localePath(PARTNER_TERADYNE_HREF, L)} className="flex flex-col items-center justify-center gap-2.5 border-b border-[var(--ml-border)] px-5 py-5 text-center transition hover:bg-[var(--ml-bg-alt)] sm:border-b-0 sm:border-r">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ml-muted)]">{pick(t.partners.gsi, L)}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={partnerLogos["teradyne-robotics"]} alt="Teradyne Robotics" className="ml-logo-invert h-6 w-auto max-w-[11rem] object-contain sm:h-7" />
            </Link>
            <Link href={localePath("/partners/robotiq", L)} className="flex flex-col items-center justify-center gap-2.5 border-b border-[var(--ml-border)] px-5 py-5 text-center transition hover:bg-[var(--ml-bg-alt)] sm:border-b-0 sm:border-r">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ml-muted)]">{pick(t.partners.robotiq, L)}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={partnerLogos.robotiq} alt="Robotiq" className="ml-logo-invert h-7 w-auto max-w-[8.5rem] object-contain" />
            </Link>
            <Link href={OTHER_SUPPLIERS_HREF} className="flex flex-col items-center justify-center gap-2.5 px-5 py-5 text-center transition hover:bg-[var(--ml-bg-alt)]">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ml-muted)]">{pick(t.partners.tme, L)}</span>
              <Image src={tmeLandingPaths.brandLogo} alt="TME" width={120} height={40} className="h-8 w-auto max-w-[7.5rem] object-contain" />
            </Link>
          </div>
        </div>
      </section>

      <section className="ml-section relative bg-[var(--ml-bg-alt)] py-16 sm:py-20">
        <SectionParticles seed={1} />
        <div className="relative z-[1] mx-auto grid max-w-[1440px] items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div
            className="lg:col-span-6"
            data-reveal="idle"
            data-reveal-once=""
            style={{ "--ml-reveal-delay": "0ms" } as CSSProperties}
          >
            <p className="ml-kicker flex items-center gap-2"><span className="h-0.5 w-4 bg-[#e51a24]" />{pick(t.featured.kicker, L)}</p>
            <h2 className="mt-3 font-display text-[clamp(1.65rem,6.5vw,2.25rem)] font-extrabold tracking-tight">{pick(t.featured.title, L)}</h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--ml-muted)] sm:text-base">{pick(t.featured.body, L)}</p>
            <Link className="ml-btn mt-6" href={pallet}>{pick(t.featured.cta, L)} <ArrowIcon /></Link>
            <div className="mt-8 grid gap-3 border-t border-[var(--ml-border)] pt-6 sm:grid-cols-2">
              {t.featured.pillars.map((item, i) => (
                <div key={item.title.es} className="flex gap-3 rounded-lg border border-[var(--ml-border)] bg-[var(--ml-card)] p-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#e51a24]/25 bg-[#e51a24]/10 text-[#e51a24]">
                    <PillarIcon index={i} />
                  </span>
                  <span>
                    <span className="block text-xs font-bold">{pick(item.title, L)}</span>
                    <span className="mt-0.5 block text-[11px] text-[var(--ml-muted)]">{pick(item.body, L)}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div
            className="ml-reveal-media lg:col-span-6"
            data-reveal="idle"
            data-reveal-once=""
            style={{ "--ml-reveal-delay": "80ms" } as CSSProperties}
          >
            <div className="relative overflow-hidden rounded-2xl border border-[var(--ml-border)] bg-[var(--ml-card)] p-2 shadow-2xl">
              <Image src={IMG.pallet} alt={pick(t.featured.tag, L)} width={1200} height={800} className="ml-reveal-zoom h-auto w-full rounded-xl object-cover" />
              <div className="absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/80 px-3 py-2.5 backdrop-blur sm:bottom-6 sm:left-6 sm:right-6 sm:gap-3 sm:px-4 sm:py-3">
                <span>
                  <span className="block text-[11px] font-bold uppercase tracking-wide text-[#e51a24]">{pick(t.featured.tag, L)}</span>
                  <span className="text-xs text-white">{pick(t.featured.tagSub, L)}</span>
                </span>
                <span className="shrink-0 rounded-full border border-[#e51a24]/40 bg-[#e51a24]/20 px-3 py-1 text-[11px] font-semibold text-[#ff8a90]">
                  {pick(t.featured.badge, L)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="soluciones" className="ml-section relative scroll-mt-[var(--site-sticky-anchor-offset)] py-16 sm:py-20">
        <SectionParticles seed={2} />
        <div className="relative z-[1] mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="ml-reveal-title" data-reveal="idle" data-reveal-once="" style={{ "--ml-reveal-delay": "0ms" } as CSSProperties}>
            <h2 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{pick(t.solutions.title, L)}</h2>
            <p className="mt-2 text-sm text-[var(--ml-muted)]">{pick(t.solutions.subtitle, L)}</p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {cards.map((card, i) => (
              <Link
                key={card.title}
                href={card.href}
                className="ml-reveal-card group flex flex-col rounded-xl border border-[var(--ml-border)] bg-[var(--ml-card)] p-3 transition hover:border-[#e51a24]"
                data-reveal="idle"
                data-reveal-once=""
                style={{ "--ml-reveal-delay": `${i * 72}ms` } as CSSProperties}
              >
                {card.mark ? (
                  <span className="flex h-32 items-center justify-center rounded-lg bg-[radial-gradient(ellipse_at_center,#4a1630_0%,#1a0c14_72%)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={card.image} alt="" className="h-14 w-auto max-w-[72%] object-contain" />
                  </span>
                ) : (
                  <span className="block h-32 overflow-hidden rounded-lg bg-[var(--ml-card-2)]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={card.image} alt="" className="ml-reveal-zoom h-full w-full object-cover transition duration-300 group-hover:scale-105" />
                  </span>
                )}
                <span className="mt-3 text-xs font-bold uppercase tracking-tight">{card.title}</span>
                <span className="mt-1 flex-1 text-[11px] leading-relaxed text-[var(--ml-muted)]">{card.body}</span>
                <span className="mt-3 flex justify-end">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e51a24] text-xs text-white">→</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="ml-section relative bg-[var(--ml-bg-alt)] py-12">
        <SectionParticles seed={3} />
        <div
          className="relative z-[1] mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8"
          data-reveal="idle"
          data-reveal-once=""
          style={{ "--ml-reveal-delay": "0ms" } as CSSProperties}
        >
          <p className="ml-kicker mb-8 flex items-center gap-2"><span className="h-0.5 w-4 bg-[#e51a24]" />{pick(t.brandsKicker, L)}</p>
          <div className="ml-brand-grid grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
            <BrandMark name="Universal Robots" href={ur} src="/Resources_Videos_and_Images/partner_logos/universal-robots.svg" darkInk />
            <BrandMark name="MiR" href={mir} src="/Resources_Videos_and_Images/partner_logos/mir.svg" />
            <BrandMark name="Robotiq" href={localePath("/partners/robotiq", L)} src={partnerLogos.robotiq} invert />
            <BrandMark
              name="OnRobot"
              src="/Resources_Videos_and_Images/partner_logos/onrobot.svg"
              lightSrc="/Resources_Videos_and_Images/partner_logos/onrobot-light.svg"
            />
            <BrandMark
              name="Coval"
              src="/Resources_Videos_and_Images/partner_logos/coval.svg"
              lightSrc="/Resources_Videos_and_Images/partner_logos/coval-light.svg"
              wordmark
            />
            <BrandMark
              name="Schunk"
              src="/Resources_Videos_and_Images/partner_logos/schunk.svg"
              lightSrc="/Resources_Videos_and_Images/partner_logos/schunk-light.svg"
              wordmark
            />
            <BrandMark
              name="ROEQ"
              src="/Resources_Videos_and_Images/partner_logos/roeq.svg"
              lightSrc="/Resources_Videos_and_Images/partner_logos/roeq-light.svg"
              wordmark
            />
          </div>
        </div>
      </section>

      <section className="ml-section relative py-16 sm:py-20">
        <SectionParticles seed={4} />
        <div className="relative z-[1] mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <h2
            className="ml-reveal-title font-display text-2xl font-extrabold tracking-tight sm:text-3xl"
            data-reveal="idle"
            data-reveal-once=""
            style={{ "--ml-reveal-delay": "0ms" } as CSSProperties}
          >
            {pick(t.process.title, L)}
          </h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {t.process.steps.map((step, i) => (
              <div
                key={step.title.es}
                className={`ml-reveal-pop ml-chamfer flex flex-col items-center border bg-[var(--ml-card)] px-4 py-7 text-center transition hover:border-[#e51a24] ${i === 2 ? "border-[#e51a24] shadow-[inset_0_3px_0_#e51a24]" : "border-[var(--ml-border)]"}`}
                data-reveal="idle"
                data-reveal-once=""
                style={{ "--ml-reveal-delay": `${i * 70}ms` } as CSSProperties}
              >
                <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[#e51a24]/35 bg-[#e51a24]/10 text-[#e51a24]">
                  <StepIcon index={i} large />
                </span>
                <span className="text-xs font-bold leading-snug">{pick(step.title, L)}</span>
                <span className="mt-1.5 text-[10px] text-[var(--ml-muted)]">{pick(step.body, L)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ml-section relative bg-[var(--ml-bg-alt)] py-16 sm:py-20">
        <SectionParticles seed={5} />
        <div className="relative z-[1] mx-auto grid max-w-[1440px] items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div
            className="lg:col-span-6"
            data-reveal="idle"
            data-reveal-once=""
            style={{ "--ml-reveal-delay": "0ms" } as CSSProperties}
          >
            <h2 className="font-display text-[clamp(1.65rem,6.5vw,1.875rem)] font-extrabold leading-tight tracking-tight">{pick(t.continuity.title, L)}</h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[var(--ml-muted)]">{pick(t.continuity.body, L)}</p>
            <ul className="mt-6 space-y-3">
              {t.continuity.items.map((item, i) => (
                <li key={item.es} className="flex items-center gap-3 text-sm">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#e51a24]/25 bg-[#e51a24]/10 text-[#e51a24]">
                    <StepIcon index={i} />
                  </span>
                  {pick(item, L)}
                </li>
              ))}
            </ul>
          </div>
          <div
            className="ml-reveal-media relative lg:col-span-6"
            data-reveal="idle"
            data-reveal-once=""
            style={{ "--ml-reveal-delay": "90ms" } as CSSProperties}
          >
            <div className="overflow-hidden rounded-2xl border border-[var(--ml-border)]">
              <Image src={IMG.tech} alt="" width={1200} height={800} className="ml-reveal-zoom h-auto w-full object-cover" />
            </div>
            <span className="absolute bottom-3 right-3 inline-flex max-w-[calc(100%-1.5rem)] items-center gap-2 rounded-lg border border-[#e51a24]/50 bg-black/85 px-2.5 py-1.5 text-[11px] text-white sm:bottom-5 sm:right-5 sm:px-3 sm:py-2 sm:text-xs">
              <BrandLogo className="h-5 w-auto" />
              {pick(t.continuity.badge, L)}
            </span>
          </div>
        </div>
      </section>

      <section id="nosotros" className="ml-section scroll-mt-[var(--site-sticky-anchor-offset)]">
        <div className="ml-reach">
          <SectionParticles seed={6} />
          <div
            className="ml-reach-grid mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8"
            data-reveal="idle"
            style={{ "--ml-reveal-delay": "0ms" } as CSSProperties}
          >
            <div>
              <span className="ml-reach-rule" aria-hidden="true" />
              <h2 className="ml-reach-title font-display">
                <span>{pick(t.reach.title[0], L)}</span>
                <span>{pick(t.reach.title[1], L)}</span>
              </h2>
              <p className="ml-reach-body">{pick(t.reach.body, L)}</p>
            </div>
            <ReachMap label={pick(t.reach.map, L)} dallasLabel={t.reach.dallas} mexicoLabel={pick(t.reach.mexico, L)} />
            <ul className="ml-reach-facts">
              {t.reach.facts.map((lines, i) => {
                const Icon = [Package, Users, MapPin][i] ?? Package;
                return (
                  <li key={lines[0].es}>
                    <Icon aria-hidden strokeWidth={1.5} className="ml-reach-icon" />
                    <span>
                      <span>{pick(lines[0], L)}</span>
                      <span>{pick(lines[1], L)}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="relative z-[1] mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <div
              id="tme"
              className="ml-tme-band"
              data-reveal="idle"
              style={{ "--ml-reveal-delay": "70ms" } as CSSProperties}
            >
              <div className="ml-tme-copy">
                <p className="ml-tme-kicker">
                  <span aria-hidden="true" />
                  {pick(t.tme.kicker, L)}
                </p>
                <div className="ml-tme-lead">
                  <Image
                    src={tmeLandingPaths.brandLogo}
                    alt="TME"
                    width={1024}
                    height={409}
                    className="ml-tme-brand"
                  />
                  <p>{pick(t.tme.body, L)}</p>
                </div>
              </div>
              <Image
                src="/media/tme-industrial-components.png"
                alt={pick(t.tme.partsAlt, L)}
                width={1024}
                height={341}
                sizes="(min-width: 1080px) 460px, 92vw"
                className="ml-tme-parts"
              />
              <Link className="ml-tme-cta" href={OTHER_SUPPLIERS_HREF}>
                {pick(t.tme.cta, L)} <ArrowIcon />
              </Link>
            </div>

            <ul
              className="ml-badges"
              data-reveal="idle"
              style={{ "--ml-reveal-delay": "140ms" } as CSSProperties}
            >
              <li className="ml-badge">
                <div className="ml-badge-stack">
                  <p>{pick(t.tme.integrator, L)}</p>
                  <p className="ml-badge-brand">
                    <span>TERADYNE</span> <span>Robotics</span>
                  </p>
                </div>
              </li>
              <li className="ml-badge">
                <ShieldCheck aria-hidden strokeWidth={1.5} className="ml-badge-icon" />
                <p className="ml-badge-lines">
                  {t.tme.robotiq.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </p>
              </li>
              <li className="ml-badge">
                <GraduationCap aria-hidden strokeWidth={1.5} className="ml-badge-icon" />
                <p className="ml-badge-lines">
                  {t.tme.training.map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </p>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section id={PALLETIZER_EVALUATION_SECTION_ID} className="ml-section relative scroll-mt-[var(--site-sticky-anchor-offset)] py-16 sm:py-20">
        <SectionParticles seed={7} />
        <div className="relative z-[1] mx-auto grid max-w-[1440px] gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div
            className="lg:col-span-5"
            data-reveal="idle"
            data-reveal-once=""
            style={{ "--ml-reveal-delay": "0ms" } as CSSProperties}
          >
            <p className="ml-kicker flex items-center gap-2"><span className="h-0.5 w-4 bg-[#e51a24]" />{pick(t.form.kicker, L)}</p>
            <h2 className="mt-3 font-display text-[clamp(1.65rem,6.5vw,1.875rem)] font-extrabold tracking-tight">{pick(t.form.title, L)}</h2>
            <p className="mt-4 text-sm leading-relaxed text-[var(--ml-muted)]">{pick(t.form.body, L)}</p>
            <ul className="mt-6 space-y-2 text-xs text-[var(--ml-muted)]">
              {t.form.notes.map((note) => (
                <li key={note.es}>✓ {pick(note, L)}</li>
              ))}
            </ul>
          </div>
          <div
            className="lg:col-span-7"
            data-reveal="idle"
            data-reveal-once=""
            style={{ "--ml-reveal-delay": "80ms" } as CSSProperties}
          >
            <Suspense fallback={null}>
              <MainLandingForm locale={L} />
            </Suspense>
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionParticles({ seed }: { seed: number }) {
  const spots = [0, 1, 2, 3, 4].map((i) => ({
    left: ((seed * 13 + i * 19) % 88) + 6,
    top: ((seed * 7 + i * 17) % 74) + 10,
    delay: ((seed + i) * 0.55) % 5,
    duration: 8 + ((seed + i) % 4),
  }));

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {spots.map((spot, i) => (
        <span
          key={`${seed}-${i}`}
          className="ml-particle is-ambient"
          style={{
            left: `${spot.left}%`,
            top: `${spot.top}%`,
            animationDelay: `${spot.delay}s`,
            animationDuration: `${spot.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

function Particles() {
  const spots = [8, 18, 27, 41, 55, 63, 74, 86, 92, 14, 33, 48, 70, 81];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {spots.map((left, i) => (
        <span
          key={left}
          className="ml-particle"
          style={{ left: `${left}%`, bottom: `${8 + (i % 5) * 10}%`, animationDelay: `${i * 0.45}s`, animationDuration: `${7 + (i % 4)}s` }}
        />
      ))}
    </div>
  );
}

function BrandMark({
  name,
  href,
  src,
  lightSrc,
  invert,
  darkInk,
  wordmark,
}: {
  name: string;
  href?: string;
  src?: string;
  lightSrc?: string;
  invert?: boolean;
  darkInk?: boolean;
  wordmark?: boolean;
}) {
  const logo = src ?? resolveBrandLogoUrl(name, 128);
  const size = wordmark
    ? "max-h-8 w-auto max-w-[78%] object-contain sm:max-h-9"
    : "max-h-10 w-auto max-w-[78%] object-contain sm:max-h-11";
  const tone = darkInk ? "ml-logo-dark-ink" : invert ? "ml-logo-invert" : "";
  const img = lightSrc ? (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo} alt={name} className={`ml-brand-dark ${size}`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={lightSrc} alt={name} className={`ml-brand-light ${size}`} />
    </>
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={logo} alt={name} className={`${size} ${tone}`} />
  );
  const frame = <span className="flex h-[4.75rem] w-full items-center justify-center px-3 sm:h-20">{img}</span>;
  if (!href) {
    return (
      <span className="flex items-center justify-center rounded-xl border border-[var(--ml-border)] bg-[var(--ml-card)]">
        {frame}
      </span>
    );
  }
  return (
    <Link href={href} className="flex items-center justify-center rounded-xl border border-[var(--ml-border)] bg-[var(--ml-card)] transition hover:border-[#e51a24]" aria-label={name}>
      {frame}
    </Link>
  );
}

function ArrowIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
      <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}

function Glyph({ children, large }: { children: ReactNode; large?: boolean }) {
  return (
    <svg className={large ? "h-8 w-8" : "h-5 w-5"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {children}
    </svg>
  );
}

function PillarIcon({ index }: { index: number }) {
  const paths = [
    <path key="a" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />,
    <path key="b" d="M4 10h16M4 14h16M7 10v4M17 10v4" />,
    <path key="c" d="M4 8h16v10H4zM8 8V6h8v2" />,
    <path key="d" d="M12 3v4M8 21h8M9 13h6M7 17h10" />,
  ];
  return <Glyph>{paths[index] ?? paths[0]}</Glyph>;
}

function StepIcon({ index, large }: { index: number; large?: boolean }) {
  const icons = [
    <path key="0" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" />,
    <g key="1"><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="12" r="2.5" /><path d="M6 9.5h12M6 14.5h12" /></g>,
    <path key="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />,
    <path key="3" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />,
    <g key="4"><path d="M12 14l9-5-9-5-9 5 9 5z" /><path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /></g>,
    <path key="5" d="M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z" />,
  ];
  return <Glyph large={large}>{icons[index] ?? icons[0]}</Glyph>;
}
