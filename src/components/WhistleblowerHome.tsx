// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === coins 4 px, aplats sans dégradé, palette réduite,
// interlettrage normal, sans petites majuscules ni italique ni chasse fixe.
// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === cadres et filets décoratifs retirés (champs de saisie conservés).
// === AMÉLIORATION AJOUTÉE (sobriété visuelle) === surtitres masqués (attribut `hidden`).
import React from 'react';
import {
  ShieldCheck,
  UserX,
  HeartHandshake,
  ChevronRight,
  ArrowRight,
  Send,
  Search,
  Lock,
  CheckCircle2,
  FileText,
  // === AMÉLIORATION AJOUTÉE (icônes plus fines et modernes) ===
  EyeOff,
  KeyRound,
  MessagesSquare,
  BadgeCheck,
  PenLine,
  RotateCw,
} from 'lucide-react';
import { Language } from '../types';
import { TRANSLATIONS } from '../i18n/translations';
// === AMÉLIORATION AJOUTÉE (effet « ralenti » au défilement) ===
import { useScrollMotion } from '../hooks/useScrollMotion';
// === AMÉLIORATION AJOUTÉE (vitrine de confiance animée) ===
import { UserCheck, Clock3 } from 'lucide-react';
// === AMÉLIORATION AJOUTÉE (ligne d'assistance — trois canaux) ===
import { Phone as PhoneIcon, Mail as MailIcon, Send as SendIcon, MessageCircle as WhatsAppIcon } from 'lucide-react';
// === AMÉLIORATION AJOUTÉE (carrousel des canaux v2) ===
import { ArrowUpRight } from 'lucide-react';
import { HeroChannelCoverflow, HeroChannelGlass } from './home/HeroChannelShowcases';
// === AMÉLIORATION AJOUTÉE (accueil réorganisé) ===
import { HomeTopicsSection, HomeFaqPreview, HomeClosingBand } from './home/HomeSections';

// === AMÉLIORATION AJOUTÉE (cartes "Comment ça marche ?" à effet flip 3D)
// === Sur demande explicite : chaque carte pivote à 180° au clic/tap pour
// révéler une explication plus détaillée au dos, avec un bouton "← Retour".
// Technique CSS `backface-visibility` + `transform-style: preserve-3d` +
// `rotateY(180deg)`, standard et sans dépendance — la face avant reprend
// EXACTEMENT le balisage/classes d'origine (dimensions, couleurs, icône,
// typographie, survol), seule la face arrière est nouvelle. Les deux
// faces partagent la même cellule de grille (`[grid-area:1/1]`) plutôt
// qu'un positionnement `absolute` : le conteneur s'ajuste naturellement à
// la plus haute des deux faces, sans mesure JS ni saut de mise en page,
// et reste responsive à toutes les tailles d'écran par construction.
// === AMÉLIORATION AJOUTÉE (texte justifié sans grands blancs) === points de
// césure (trait d'union conditionnel) dans les mots longs des cartes
// « étapes » : le navigateur peut couper ces mots en fin de ligne, ce qui
// évite les espaces trop larges du texte justifié, même sans dictionnaire.
const SOFT_HYPHEN_WORDS: Record<string, string> = Object.fromEntries(
  [
    // FR
    'Rem-plis-sez', 'for-mu-laire', 'ano-nyme', 'iden-ti-fiant', 'four-nis', 'si-gna-le-ment', 'sé-cu-ri-sé',
    'con-sul-ter', 'avan-ce-ment', 'échan-ger', 'confi-den-tia-li-té', 'ma-nière', 'sé-rieuse', 'com-pé-tentes',
    'quel-ques', 'pou-vez', 'res-ter', 'sui-vre', 'es-pace', 'Connec-tez', 'ana-ly-sé', 'trai-té', 'équi-pes', 'iden-ti-fiant',
    // EN
    'anon-y-mous', 'con-fi-den-tial-ly', 'ex-change', 'mes-sages', 'prog-ress', 'com-pe-tent', 'se-ri-ous-ly', 're-viewed',
    're-ceive', 'ac-cess', 're-port', 'han-dled', 'se-cure',
    // PT
    'for-mu-lá-rio', 'per-ma-ne-cer', 'anó-ni-mo', 'iden-ti-fi-ca-dor', 'for-ne-ci-dos', 'acom-pa-nhar', 'de-nún-cia',
    'con-sul-tar', 'pro-gres-so', 'men-sa-gens', 'con-fi-den-cia-li-da-de', 'ana-li-sa-da', 'com-pe-ten-tes',
    'Preen-cha', 'eta-pas', 'Po-de', 'có-di-go', 'aces-so', 'se-gu-ra', 'tro-car', 'tra-ta-da', 'equi-pas',
  ].map((w) => [w.replace(/-/g, ''), w.replace(/-/g, '\u00AD')]),
);
function withSoftHyphens(text: string): string {
  return text.replace(/[\p{L}]+/gu, (w) => SOFT_HYPHEN_WORDS[w] ?? w);
}

interface HowItWorksCardProps {
  idx: number;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  desc: string;
  toneClass: string;
  category: string;
  backTitle: string;
  backDesc: string;
  backButtonLabel: string;
  // === AMÉLIORATION AJOUTÉE : « Étape n · catégorie » traduit par l'appelant ===
  stepLabel?: string;
  // === AMÉLIORATION AJOUTÉE (design modernisé) === teinte pleine qui se
  // fond sur la tuile d'icône au survol, et mention « En savoir plus » qui
  // signale que la carte se retourne.
  toneSolidClass?: string;
  flipHint?: string;
  // === AMÉLIORATION AJOUTÉE (cartes colorées — proposition 2) === couleur
  // du pictogramme (sur tuile blanche) et de l'étiquette d'étape.
  toneTextClass?: string;
  toneChipClass?: string;
  // === AMÉLIORATION AJOUTÉE (texte justifié) === langue du texte, pour la
  // césure des mots longs (évite les grands blancs du texte justifié).
  textLang?: string;
}

// === AMÉLIORATION AJOUTÉE (numéros et titres des étapes revus) === présentation des
// cartes « Comment ça marche ? ». En développement, `?etapes=A|B|C` permet de
// comparer les propositions.
// Proposition A (grand numéro) retenue sur demande explicite.
const STEP_CARD_VARIANT_DEFAULT: 'actuel' | 'A' | 'B' | 'C' = 'A';
const STEP_CARD_VARIANT: 'actuel' | 'A' | 'B' | 'C' = (() => {
  const env = (import.meta as unknown as { env?: Record<string, unknown> }).env ?? {};
  if (env.DEV === true && typeof window !== 'undefined') {
    const v = new URLSearchParams(window.location.search).get('etapes');
    if (v === 'A' || v === 'B' || v === 'C') return v;
  }
  return STEP_CARD_VARIANT_DEFAULT;
})();

function HowItWorksCard({ idx, Icon, title, desc, toneClass, category, backTitle, backDesc, backButtonLabel, stepLabel = `Étape ${idx + 1} · ${category}`, toneSolidClass = 'bg-[#1449B0] ', flipHint, toneTextClass = 'text-[#1449B0]', toneChipClass = 'bg-[#EEF3FB] text-[#1449B0]', textLang }: HowItWorksCardProps) {
  const [flipped, setFlipped] = React.useState(false);

  return (
    <div
      className="group [perspective:1200px] cursor-pointer h-full"
      role="button"
      tabIndex={0}
      aria-pressed={flipped}
      onClick={() => setFlipped((f) => !f)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setFlipped((f) => !f);
        }
      }}
    >
      <div
        className="grid h-full transition-transform duration-500 ease-in-out [transform-style:preserve-3d]"
        style={{ transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)' }}
      >
        {/* Face avant
            === AMÉLIORATION AJOUTÉE (cartes colorées — proposition 2) ===
            Sur demande explicite (les bulles « manquaient quelque chose ») :
            bandeau de couleur en tête avec le numéro d'étape en grand
            filigrane et le pictogramme sur tuile blanche, puis l'étiquette
            « Étape n · catégorie », le titre, le texte et « En savoir plus »
            aligné en bas. Retournement au clic inchangé. */}
        {/* === AMÉLIORATION AJOUTÉE (sobriété visuelle) === carte blanche sans bordure :
            le bandeau de couleur et le grand chiffre en filigrane sont masqués,
            l'étape devient un simple texte (plus de pastille). */}
        <div className="[grid-area:1/1] h-full [backface-visibility:hidden] bg-white rounded overflow-hidden flex flex-col transition-colors duration-300 hover:bg-[#EEF3FB]">
          <div hidden className={`relative h-[104px] p-5 ${toneSolidClass}`}>
            <span aria-hidden="true" className="absolute right-4 -top-2 text-[96px] font-extrabold leading-none text-white/20 tabular-nums select-none transition-transform duration-500 group-hover:-translate-y-1">
              {idx + 1}
            </span>
            <span className={`relative w-12 h-12 rounded bg-white flex items-center justify-center shadow-[0_10px_20px_-12px_rgb(15_23_42/0.6)] transition-transform duration-500 ease-out group-hover:-rotate-3 group-hover:scale-105 ${toneTextClass}`}>
              <Icon className="w-[22px] h-[22px]" strokeWidth={1.75} />
            </span>
          </div>
          <div className="flex-1 flex flex-col gap-2 p-5">
            {/* === AMÉLIORATION AJOUTÉE (numéros et titres des étapes revus) === sur demande
                explicite : trois propositions (A, B, C) ; l'en-tête précédent reste ci-dessous. */}
            {STEP_CARD_VARIANT === 'A' && (
              <>
                <div className="flex items-start justify-between gap-3">
                  <span aria-hidden="true" className="text-[44px] leading-none font-extrabold text-[#1449B0] tabular-nums">{idx + 1}</span>
                  <Icon className="w-6 h-6 text-slate-400" strokeWidth={1.75} />
                </div>
                <h4 className="mt-3 text-xl font-extrabold text-[#0B2545] leading-tight">
                  <span className="sr-only">{stepLabel} — </span>{title}
                </h4>
                <span className="text-[13px] text-slate-500">{category}</span>
              </>
            )}
            {STEP_CARD_VARIANT === 'B' && (
              <>
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="w-10 h-10 shrink-0 rounded bg-[#1449B0] text-white text-lg font-extrabold flex items-center justify-center tabular-nums">{idx + 1}</span>
                  <h4 className="text-lg font-extrabold text-[#0B2545] leading-tight">
                    <span className="sr-only">{stepLabel} — </span>{title}
                  </h4>
                </div>
                <span className="mt-1 text-[13px] font-semibold text-[#1449B0]">{category}</span>
              </>
            )}
            {STEP_CARD_VARIANT === 'C' && (
              <>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[13px] font-semibold text-slate-500 tabular-nums">{stepLabel.split(' · ')[0]}</span>
                  <Icon className={`w-6 h-6 ${toneTextClass}`} strokeWidth={1.75} />
                </div>
                <h4 className="mt-2 text-[22px] font-extrabold text-[#0B2545] leading-tight">{title}</h4>
                <span className="text-sm font-semibold text-[#1449B0]">{category}</span>
              </>
            )}
            {STEP_CARD_VARIANT === 'actuel' && (
              <>
            <Icon className={`w-6 h-6 mb-2 ${toneTextClass}`} strokeWidth={1.75} />
            <span className={`text-[13px] font-semibold ${toneTextClass}`}>{stepLabel}</span>
            <span hidden className={`self-start px-2.5 py-1 rounded text-[11px] font-bold ${toneChipClass}`}>{stepLabel}</span>
            <h4 className="font-bold text-[#0B2545] text-base ">{title}</h4>
              </>
            )}
            {/* === AMÉLIORATION AJOUTÉE (texte justifié) === sur demande explicite. */}
            {/* Entre 1024 et 1279 px les 4 cartes sont trop étroites (≈ 190 px) :
                texte aligné à gauche à ces largeurs pour éviter les grands blancs. */}
            <p lang={textLang} className="text-[13px] text-slate-500 leading-relaxed flex-1 text-justify lg:text-left xl:text-justify hyphens-auto">{withSoftHyphens(desc)}</p>
            {flipHint && (
              <span className={`inline-flex items-center gap-1.5 pt-1 text-xs font-semibold ${toneTextClass}`}>
                {flipHint}
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
              </span>
            )}
          </div>
        </div>

        {/* Face arrière */}
        <div
          className="[grid-area:1/1] h-full [backface-visibility:hidden] bg-[#EEF3FB] p-6 rounded flex flex-col gap-2"
          style={{ transform: 'rotateY(180deg)' }}
        >
          <span className="text-[13px] font-semibold text-[#1449B0]">
            {stepLabel}
          </span>
          <h4 className="font-bold text-slate-900 text-sm">{backTitle}</h4>
          <p className="text-xs text-slate-600 leading-relaxed flex-1 text-justify">{backDesc}</p>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setFlipped(false);
            }}
            className="self-start px-3 py-1.5 rounded bg-white text-[#1449B0] text-xs font-semibold hover:bg-[#1449B0] hover:text-white transition-colors duration-300"
          >
            {backButtonLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

// === AMÉLIORATION AJOUTÉE (vitrine de confiance animée, côté droit du haut
// de page) === Sur demande explicite : les garanties s'affichent l'une après
// l'autre, en boucle. Un emblème bouclier (ondes lumineuses, orbite lente)
// change d'icône à chaque étape ; dessous, une carte présente la garantie en
// cours avec une barre de progression, et des points permettent d'en choisir
// une. Pause au survol ; si l'utilisateur limite les animations, toutes les
// garanties s'affichent en liste, sans défilement.
// === AMÉLIORATION AJOUTÉE (coordonnées sur une ligne) ===
// Numéros de téléphone (+237 687 45 45 45) et adresses e-mail : affichés
// d'un seul tenant (jamais coupés en fin de ligne) dans les bulles du hero.
const CONTACT_RE = /(\+\d[\d ]{6,}\d|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;
function isEmailOnly(text: string): boolean {
  return /^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/.test(text.trim());
}
function renderContactText(text: string): React.ReactNode {
  const parts = text.split(CONTACT_RE);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="whitespace-nowrap font-semibold">
        {part}
      </span>
    ) : (
      part
    )
  );
}

interface TrustItem {
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  title: string;
  desc: string;
  live?: boolean;
  // === AMÉLIORATION AJOUTÉE (canaux dans le carrousel) === bulle cliquable.
  href?: string;
  onClick?: () => void;
  // === AMÉLIORATION AJOUTÉE (carrousel des canaux v2) === libellé court de
  // l'onglet et texte du bouton d'action de la carte.
  short?: string;
  cta?: string;
}

function HeroTrustShowcase({ items, liveLabel }: { items: TrustItem[]; liveLabel: string; trustItemsKept?: TrustItem[] }) {
  // === AMÉLIORATION AJOUTÉE (carrousel horizontal, droite → gauche) === sur
  // demande explicite : les garanties défilent latéralement. La carte active
  // est au centre, la suivante arrive par la droite, la précédente sort par
  // la gauche. Boucle infinie : la liste est rendue deux fois et l'on revient
  // sans transition à la première après la dernière.
  const n = items.length;
  const [pos, setPos] = React.useState(0);
  const [animate, setAnimate] = React.useState(true);
  const [paused, setPaused] = React.useState(false);
  const reduced = React.useMemo(
    () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );
  const STEP_MS = 3800;
  // === AMÉLIORATION AJOUTÉE (coordonnées sur une ligne) === 280 → 316 px :
  // l'adresse e-mail complète tient sur une seule ligne dans la bulle.
  const CARD = 316;
  const GAP = 16;
  React.useEffect(() => {
    if (reduced || paused) return;
    const id = window.setTimeout(() => {
      setAnimate(true);
      setPos((p) => p + 1);
    }, STEP_MS);
    return () => window.clearTimeout(id);
  }, [pos, paused, reduced]);
  // Retour invisible au début une fois la copie de la première carte atteinte.
  React.useEffect(() => {
    if (pos < n) return;
    const id = window.setTimeout(() => {
      setAnimate(false);
      setPos(0);
    }, 820);
    return () => window.clearTimeout(id);
  }, [pos, n]);
  React.useEffect(() => {
    if (!animate) {
      const id = window.requestAnimationFrame(() => setAnimate(true));
      return () => window.cancelAnimationFrame(id);
    }
  }, [animate]);

  if (reduced) {
    return (
      <ul className="space-y-3">
        {items.map(({ Icon, title, desc }) => (
          <li key={title} className="flex items-start gap-3 rounded bg-white/95 p-4 shadow-lg">
            <span className="w-10 h-10 rounded bg-[#1449B0] text-white flex items-center justify-center shrink-0"><Icon className="w-5 h-5" strokeWidth={1.9} /></span>
            <div><div className="text-sm font-bold text-[#0B2545]">{title}</div><div className="text-xs text-slate-600 mt-0.5">{desc}</div></div>
          </li>
        ))}
      </ul>
    );
  }

  const index = pos % n;
  const CurrentIcon = items[index].Icon;
  const track = [...items, ...items];
  return (
    <div
      className="relative w-full min-w-0 flex flex-col items-center"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-live="polite"
    >
      {/* Emblème : ondes lumineuses + orbite + icône de la garantie en cours */}
      <div className="relative w-36 h-36 flex items-center justify-center" aria-hidden="true">
        <span className="activa-ripple absolute inset-5 rounded border-white/40" />
        <span className="activa-ripple absolute inset-5 rounded border-white/40" style={{ animationDelay: '1.2s' }} />
        <span className="activa-ripple absolute inset-5 rounded border-white/40" style={{ animationDelay: '2.4s' }} />
        <span className="activa-orbit absolute inset-0 rounded border-white/15">
          <span className="absolute -top-1.5 left-1/2 -ml-1.5 w-3 h-3 rounded bg-[#7FBC0A] shadow-[0_0_14px_4px_rgb(127_188_10/0.6)]" />
          <span className="absolute top-1/2 -right-1 -mt-1 w-2 h-2 rounded bg-white/80" />
        </span>
        <span className="relative w-20 h-20 rounded bg-white/25 backdrop-blur-md shadow-[0_30px_60px_-20px_rgb(0_0_0/0.55)] flex items-center justify-center">
          <span key={index} className="activa-trust-pop w-14 h-14 rounded bg-white text-[#1449B0] flex items-center justify-center shadow-[0_14px_30px_-10px_rgb(0_0_0/0.45)]">
            <CurrentIcon className="w-8 h-8" strokeWidth={1.8} />
          </span>
        </span>
      </div>

      {/* Carrousel : bulles qui glissent de droite à gauche */}
      <div className="relative mt-2 w-full overflow-hidden py-4 [mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent)]">
        <div
          className="flex"
          style={{
            gap: `${GAP}px`,
            paddingLeft: `calc(50% - ${CARD / 2}px)`,
            transform: `translateX(-${pos * (CARD + GAP)}px)`,
            transition: animate ? 'transform 800ms cubic-bezier(0.65, 0, 0.35, 1)' : 'none',
          }}
        >
          {track.map((it, i) => {
            const active = i === pos;
            const ItemIcon = it.Icon;
            return (
              <div
                key={`${it.title}-${i}`}
                className="relative shrink-0"
                style={{ width: `${CARD}px` }}
                aria-hidden={!active}
              >
                {/* === AMÉLIORATION AJOUTÉE (bulles v3 — taille, forme, contours) ===
                    sur demande explicite : bulles plus hautes et plus arrondies
                    (forme « tuile »), contour neutre, sans trame de points ni
                    queue. La bulle active est blanche ; les voisines sont en
                    verre dépoli, texte blanc. */}
                <div
                  className={`activa-bubble relative overflow-hidden rounded px-5 py-6 min-h-[236px] flex flex-col backdrop-blur-xl transition-all duration-700 ${
                    active
                      ? 'bg-white opacity-100 scale-100 shadow-[0_40px_80px_-36px_rgb(3_16_48/0.85)]'
                      : 'bg-white/10 opacity-70 scale-[0.88] shadow-none'
                  }`}
                >
                  {/* === AMÉLIORATION AJOUTÉE (canaux cliquables) === la bulle
                      active ouvre le canal (formulaire, WhatsApp, e-mail). */}
                  {active && it.href && (
                    <a href={it.href} target={it.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" aria-label={it.title} className="absolute inset-0 z-10 rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60" />
                  )}
                  {active && !it.href && it.onClick && (
                    <button type="button" onClick={it.onClick} aria-label={it.title} className="absolute inset-0 z-10 rounded focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60" />
                  )}
                  {/* reflet doux en haut de la bulle */}
                  <span aria-hidden="true" className={`absolute inset-x-0 top-0 h-24 ${active ? 'bg-[#EEF3FB]' : 'bg-white/10'}`} />
                  <span
                    className={`relative w-14 h-14 rounded flex items-center justify-center transition-colors duration-700 ${
                      active
                        ? 'bg-[#1449B0] text-white shadow-[0_14px_28px_-12px_rgb(20_73_176/0.45)]'
                        : 'bg-white/15 text-white'
                    }`}
                  >
                    <ItemIcon className="w-7 h-7" strokeWidth={1.7} />
                  </span>
                  <div className="relative mt-5 flex items-center gap-2 flex-wrap">
                    <span className={`text-[19px] leading-tight font-extrabold ${active ? 'text-[#0B2545]' : 'text-white'}`}>{it.title}</span>
                    {it.live && (
                      <span className="inline-flex items-center gap-1.5 rounded bg-[#E8F8EF] px-2 py-0.5 text-[11px] font-bold text-[#128C5E]">
                        <span className="activa-live-dot w-2 h-2 rounded bg-[#128C5E]" />
                        {liveLabel}
                      </span>
                    )}
                  </div>
                  {/* === AMÉLIORATION AJOUTÉE (coordonnées sur une ligne) === le numéro
                      et l'adresse e-mail ne sont jamais coupés (voir renderContactText). */}
                  <p className={`relative mt-2 leading-relaxed ${isEmailOnly(it.desc) ? 'text-[13px] ' : 'text-[14px] break-words'} ${active ? 'text-slate-600' : 'text-white/80'}`}>{renderContactText(it.desc)}</p>
                  <div className="relative mt-auto pt-5 flex items-center gap-3">
                    <span className={`text-[12px] font-bold tabular-nums ${active ? 'text-[#1449B0]' : 'text-white/70'}`}>
                      {String((i % n) + 1).padStart(2, '0')}
                      <span className={active ? 'text-slate-400' : 'text-white/50'}> / {String(n).padStart(2, '0')}</span>
                    </span>
                    <div className={`flex-1 h-[3px] rounded overflow-hidden ${active ? 'bg-slate-100' : 'bg-white/15'}`}>
                      {active && (
                        <span
                          className="activa-trust-progress block h-full rounded bg-[#1449B0] "
                          style={{ animationDuration: `${STEP_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }}
                        />
                      )}
                    </div>
                  </div>
                </div>
                {/* Version précédente des bulles, conservée et masquée. */}
                <div
                  hidden
                  className={`activa-bubble relative overflow-hidden rounded bg-white p-5 transition-all duration-700 ${
                    active ? 'opacity-100 scale-100 shadow-[0_30px_60px_-28px_rgb(0_0_0/0.65)]' : 'opacity-55 scale-[0.9] shadow-none'
                  }`}
                >
                  <span aria-hidden="true" className="absolute -right-4 -top-4 w-28 h-28 opacity-60 [background-image:radial-gradient(rgb(20_73_176/0.18)_1.2px,transparent_1.3px)] [background-size:10px_10px] [mask-image:radial-gradient(circle_at_top_right,#000,transparent_70%)]" />
                  <div className="relative flex items-center justify-between">
                    <span className="w-12 h-12 rounded bg-[#1449B0] text-white flex items-center justify-center">
                      <ItemIcon className="w-6 h-6" strokeWidth={1.8} />
                    </span>
                  </div>
                  <p className="relative mt-1 text-[13.5px] leading-relaxed text-slate-600">{it.desc}</p>
                </div>
                {/* queue de bulle (prise de parole) — masquée */}
                <span
                  aria-hidden="true"
                  className={`hidden absolute left-9 -bottom-2 w-5 h-5 rotate-45 rounded bg-white transition-all duration-700 ${active ? 'opacity-100' : 'opacity-0'}`}
                />
              </div>
            );
          })}
        </div>
      </div>

      {/* Points de navigation */}
      <div className="mt-3 flex items-center gap-2">
        {items.map((it, i) => (
          <button
            key={it.title}
            type="button"
            onClick={() => {
              setAnimate(true);
              setPos(i);
            }}
            aria-label={it.title}
            aria-current={i === index}
            className={`h-2 rounded transition-all duration-500 ${i === index ? 'w-8 bg-white' : 'w-2 bg-white/40 hover:bg-white/70'}`}
          />
        ))}
      </div>
    </div>
  );
}

// === AMÉLIORATION AJOUTÉE (carrousel des canaux v2) ===
// Sur demande explicite (« revoit également le carrousel ») : panneau en verre
// dépoli posé sur le nuage, avec en-tête « Choisissez votre canal », une pile
// de cartes (la carte active devant, les suivantes en retrait derrière) et des
// onglets En ligne / WhatsApp / E-mail dont la barre se remplit pendant
// l'affichage. Chaque carte porte un vrai bouton d'action (formulaire,
// WhatsApp, e-mail). Défilement automatique toutes les 5,5 s, en pause au
// survol, au focus clavier et au toucher ; balayage gauche/droite sur
// téléphone. Si l'utilisateur limite les animations : pas de défilement
// automatique, les onglets restent utilisables. L'ancienne vitrine
// (HeroTrustShowcase) reste définie ci-dessus, non affichée.
function HeroChannelDeck({
  items,
  label,
  heading,
  availability,
}: {
  items: TrustItem[];
  label: string;
  heading: string;
  availability: string;
}) {
  const n = items.length;
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const touchX = React.useRef<number | null>(null);
  const reduced = React.useMemo(
    () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );
  const STEP_MS = 5500;
  React.useEffect(() => {
    if (reduced || paused || n < 2) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % n), STEP_MS);
    return () => window.clearTimeout(id);
  }, [index, paused, reduced, n]);
  if (n === 0) return null;
  const go = (i: number) => setIndex(((i % n) + n) % n);
  const current = items[index];
  const CurrentIcon = current.Icon;
  const external = !!current.href && current.href.startsWith('http');
  const ctaClass =
    'group/cta mt-auto flex items-center justify-between gap-3 rounded bg-[#EEF3FB] hover:bg-[#1449B0] px-4 py-3 text-[14px] font-bold text-[#1449B0] hover:text-white transition-colors duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1449B0]/30';
  const ctaInner = (
    <>
      <span className="truncate">{current.cta ?? current.title}</span>
      <span className="w-8 h-8 shrink-0 rounded bg-white/80 group-hover/cta:bg-white/15 flex items-center justify-center transition-colors duration-300">
        {external ? (
          <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" strokeWidth={2.2} />
        ) : (
          <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/cta:translate-x-0.5" strokeWidth={2.2} />
        )}
      </span>
    </>
  );

  return (
    <div
      className="relative w-full max-w-[460px] mx-auto lg:mr-0 rounded p-4 sm:p-5 bg-[linear-gradient(160deg,rgb(255_255_255/0.16),rgb(255_255_255/0.05))] backdrop-blur-xl shadow-[0_40px_90px_-40px_rgb(2_12_40/0.9)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0]?.clientX ?? null;
        setPaused(true);
      }}
      onTouchEnd={(e) => {
        const start = touchX.current;
        const end = e.changedTouches[0]?.clientX;
        touchX.current = null;
        if (start != null && end != null && Math.abs(end - start) > 40) go(index + (end < start ? 1 : -1));
      }}
    >
      {/* En-tête du panneau */}
      <div className="px-1.5 pt-1 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold text-[#EEF3FB]">{label}</p>
          <p className="mt-1 text-[19px] sm:text-[21px] font-extrabold leading-tight text-white">{heading}</p>
        </div>
        <span className="shrink-0 mt-0.5 inline-flex items-center gap-1.5 rounded bg-[#128C5E]/15 ring-[#E8F8EF]/40 px-2.5 py-1 text-[11px] font-bold text-[#E8F8EF] whitespace-nowrap">
          <span className="activa-live-dot w-1.5 h-1.5 rounded bg-[#128C5E]" />
          <span className="sr-only">{availability}</span>
          <span aria-hidden="true">24/7</span>
        </span>
      </div>

      {/* Pile de cartes : la carte active devant, deux cartes en retrait derrière */}
      <div className="relative mt-4 mb-4">
        <span aria-hidden="true" className="absolute inset-x-7 -bottom-[18px] h-12 rounded bg-white/20 ring-white/20" />
        <span aria-hidden="true" className="absolute inset-x-3.5 -bottom-[9px] h-12 rounded bg-white/45 ring-white/30" />
        <div
          key={index}
          id="hero-channel-panel"
          role="tabpanel"
          aria-label={current.title}
          className={`${reduced ? '' : 'activa-deck-in'} relative z-10 min-h-[208px] flex flex-col rounded bg-white p-5 sm:p-6 shadow-[0_30px_60px_-30px_rgb(3_16_48/0.85)]`}
        >
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-24 rounded-t bg-[#EEF3FB] " />
          <div className="relative flex items-center gap-4">
            <span className="w-14 h-14 shrink-0 rounded bg-[#1449B0] text-white flex items-center justify-center shadow-[0_14px_28px_-12px_rgb(20_73_176/0.45)]">
              <CurrentIcon className="w-7 h-7" strokeWidth={1.7} />
            </span>
            <p className="min-w-0 text-[21px] leading-tight font-extrabold text-[#0B2545]">{current.title}</p>
          </div>
          <p className={`relative mt-4 mb-5 leading-relaxed text-slate-600 ${isEmailOnly(current.desc) ? 'text-[13.5px] ' : 'text-[15px] break-words'}`}>
            {renderContactText(current.desc)}
          </p>
          {current.href ? (
            <a href={current.href} target={external ? '_blank' : undefined} rel="noopener noreferrer" className={`relative ${ctaClass}`}>
              {ctaInner}
            </a>
          ) : (
            <button type="button" onClick={current.onClick} className={`relative ${ctaClass}`}>
              {ctaInner}
            </button>
          )}
        </div>
      </div>

      {/* Onglets : un par canal, barre de progression sous l'onglet actif */}
      <div role="tablist" aria-label={label} className="mt-7 grid gap-1.5 rounded bg-[#0B2545]/35 p-1.5 ring-white/15" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
        {items.map((it, i) => {
          const TabIcon = it.Icon;
          const active = i === index;
          return (
            <button
              key={it.title}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="hero-channel-panel"
              onClick={() => go(i)}
              className={`relative overflow-hidden flex items-center justify-center gap-1 sm:gap-1.5 rounded px-1 sm:px-2 py-2.5 text-[12px] sm:text-[13px] font-bold transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
                active ? 'bg-white text-[#1449B0] shadow-[0_8px_18px_-10px_rgb(0_0_0/0.6)]' : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <TabIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" strokeWidth={2} />
              <span className="truncate">{it.short ?? it.title}</span>
              {active && !reduced && (
                <span aria-hidden="true" className="absolute left-3 right-3 bottom-1 h-[2px] rounded bg-[#1449B0]/12 overflow-hidden">
                  <span
                    key={index}
                    className="activa-trust-progress block h-full rounded bg-[#1449B0] "
                    style={{ animationDuration: `${STEP_MS}ms`, animationPlayState: paused ? 'paused' : 'running' }}
                  />
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface WhistleblowerHomeProps {
  lang: Language;
  onStartNewAlert: () => void;
  onGoToTrack: () => void;
  onOpenDesk: () => void;
  // === AMÉLIORATION AJOUTÉE (Phase 18 — FAQ sortie de l'accueil) ===
  onGoToFaq: () => void;
  // === AMÉLIORATION AJOUTÉE (ligne d'assistance téléphonique) ===
  onGoToHelpline?: () => void;
}

export const WhistleblowerHome: React.FC<WhistleblowerHomeProps> = ({
  lang,
  onStartNewAlert,
  onGoToTrack,
  onOpenDesk,
  onGoToFaq,
  onGoToHelpline,
}) => {
  const t = TRANSLATIONS[lang];
  // === AMÉLIORATION AJOUTÉE (trois canaux qui défilent dans le haut de page) ===
  const channelItems: TrustItem[] = [
    { Icon: SendIcon, title: t.helpline_other_online_title, desc: t.helpline_other_online_desc, onClick: onStartNewAlert },
    { Icon: WhatsAppIcon, title: t.hero_channel_whatsapp_title, desc: t.hero_channel_whatsapp_desc, href: 'https://wa.me/237687454545' },
    { Icon: MailIcon, title: t.helpline_home_email_title, desc: 'activa.whistleblowing@group-activa.com', href: 'mailto:activa.whistleblowing@group-activa.com' },
  ];
  // === AMÉLIORATION AJOUTÉE (carrousel des canaux v2) === mêmes canaux, avec
  // libellé d'onglet court et texte du bouton d'action.
  const channelDeckItems: TrustItem[] = [
    // === AMÉLIORATION AJOUTÉE (moins de répétitions) === « Remplir le formulaire »
    // au lieu de « Signaler une préoccupation », déjà affiché dans l'en-tête et le bouton principal.
    { ...channelItems[0], short: t.helpline_other_online_title, cta: t.cta_online_form },
    { ...channelItems[1], short: 'WhatsApp', cta: t.helpline_whatsapp_btn },
    { ...channelItems[2], short: t.helpline_home_email_title, cta: t.helpline_email_btn },
  ];
  // === AMÉLIORATION AJOUTÉE (effet « ralenti » au défilement) === voir useScrollMotion.ts
  const motionRootRef = React.useRef<HTMLDivElement>(null);
  useScrollMotion(motionRootRef);

  // === AMÉLIORATION AJOUTÉE (retrait de la carte de valeurs flottante) ===
  // Carte "Transparence / Une culture d'ouverture" (et les 3 autres
  // messages défilants qu'elle affichait tour à tour) retirée du hero de
  // l'accueil public, sur demande explicite de l'utilisateur.

  return (
    <div ref={motionRootRef} className="space-y-8 pb-6">
      {/* === AMÉLIORATION AJOUTÉE (Phase 20 — hero plein cadre) ===
          Retour à une photo en arrière-plan sur toute la largeur du hero
          (au lieu de la colonne dédiée Phase 17), avec un léger voile bleu
          ciel qui s'estompe vers la droite — la photo reste visible côté
          droit, le texte reste lisible côté gauche. QR code et lien "Comment
          ça marche ?" retirés d'ici (sur demande) ; le lien reste accessible
          depuis la section elle-même, plus bas sur la page. */}
      {/* === AMÉLIORATION AJOUTÉE (Phase 28 — trop d'espace vide signalé) ===
          Hauteur minimale réduite (540px → 460px en desktop) : le contenu du
          hero laissait un grand vide sous la note "signalement anonyme"
          avant le bord inférieur du bandeau photo. */}
      {/* === AMÉLIORATION AJOUTÉE (Phase 32) === La fonctionnalité de
          téléversement/glisser-déposer d'une photo de fond personnalisée
          (introduite par un commit poussé directement sur `main`, hors de
          cette session — voir Phase 29) est retirée sur demande explicite
          (« supprime le bouton changer de photos ») : bouton, bouton de
          réinitialisation, zone de dépôt et état associé disparaissent ;
          l'image du hero redevient fixe comme sur toutes les maquettes de
          référence fournies depuis la Phase 17. */}
      {/* === AMÉLIORATION AJOUTÉE (Phase 33 — nouvelle photo du siège) ===
          Photo authentique du siège ACTIVA fournie directement par
          l'utilisateur (vue en contre-plongée, ciel bleu, tour vitrée),
          recadrée en bandeau large et servie depuis
          public/brand/activa-hq-hero.jpg (1600px de large, JPEG qualité 85),
          en remplacement de activa-hq.jpg. */}
      {/* === AMÉLIORATION AJOUTÉE (photo de fond lente à l'affichage) ===
          BUG PRÉEXISTANT CORRIGÉ, signalé par l'utilisateur (photo lente à
          l'affichage après déconnexion — cette page est la destination
          publique naturelle). `bg-slate-100` évite un flash blanc/vide
          pendant le chargement ; `fetchPriority="high"` + `decoding="async"`
          sur l'image, combinés au préchargement ajouté dans index.html,
          accélèrent son affichage réel. */}
      {/* === AMÉLIORATION AJOUTÉE (design modernisé — hero animé) ===
          Entrée orchestrée au chargement : la photo se pose (léger dézoom),
          puis le texte apparaît ligne par ligne, la barre d'accent se trace
          et les valeurs glissent depuis la droite (classes `activa-*` dans
          index.css, désactivées si l'utilisateur limite les animations).
          Marge basse agrandie : le bandeau de confiance vient désormais
          chevaucher le bas de la photo. */}
      {/* === AMÉLIORATION AJOUTÉE (accueil — version « B » retenue) ===
          Sur demande explicite (maquette B choisie) : voile bleu marine sur
          toute la photo, texte blanc centré, libellé « Canal de gestion des
          alertes du Groupe ACTIVA » en surtitre. Les valeurs du Groupe ne
          sont plus affichées sur l'accueil (demande explicite). */}
      {/* === AMÉLIORATION AJOUTÉE (haut de page sans photo — proposition 2
          retenue) === Sur demande explicite : fond bleu ACTIVA net sur tous
          les écrans (dégradé + grands cercles décoratifs), texte aligné à
          gauche, et à droite la vitrine de confiance animée (garanties en
          boucle). La photo du siège n'est plus affichée ici ; les images
          restent dans public/brand. Boutons, `id` et actions inchangés. */}
      {/* === AMÉLIORATION AJOUTÉE (sobriété visuelle) === aplat bleu uni (sans dégradé).
          === AMÉLIORATION AJOUTÉE (photo et motifs rétablis) === sur demande explicite :
          nuage de mots, halos et courbes de nouveau affichés. */}
      <div className="relative overflow-hidden bg-[#1449B0]">
        {/* === AMÉLIORATION AJOUTÉE (« Résonance abritée ») === ondes issues de la
            planche docs/design/resonance-abritee : elles partent de l'emblème
            de la vitrine (tremblantes puis apaisées) et respirent lentement.
            Remplacent les grands cercles décoratifs (conservés ci-dessous,
            masqués). */}
        {/* === AMÉLIORATION AJOUTÉE (motifs revus) === sur demande explicite :
            trame de points fine qui s'éclaire côté droit, deux halos de lumière
            qui dérivent lentement (bleu clair et vert ACTIVA) et une grande
            courbe fine. Les ondes « Résonance abritée » restent ci-dessous,
            masquées. */}
        <div aria-hidden="true" className="hidden pointer-events-none absolute inset-0 [background-image:radial-gradient(rgb(255_255_255/0.22)_1px,transparent_1.2px)] [background-size:22px_22px] [mask-image:linear-gradient(100deg,transparent_25%,rgb(0_0_0/0.5)_55%,#000_85%)]" />
        <div aria-hidden="true" className="activa-aurora pointer-events-none absolute -right-40 -top-40 w-[720px] h-[720px] rounded bg-[radial-gradient(closest-side,rgb(90_134_221/0.55),transparent)] blur-2xl" />
        <div aria-hidden="true" className="activa-aurora-2 pointer-events-none absolute right-[18%] bottom-[-220px] w-[520px] h-[520px] rounded bg-[radial-gradient(closest-side,rgb(127_188_10/0.16),transparent)] blur-2xl" />
        {/* === AMÉLIORATION AJOUTÉE (nuage « Business Ethics ») === image de
            couverture des Lignes directrices du Programme de lutte contre la
            fraude du Groupe (public/brand/ethique-nuage.webp), en filigrane deux
            tons : mots bleus en bleu ciel, mots gris en blanc translucide.
            Bureau : à droite, fondu vers le texte et les bords. Téléphone :
            derrière le bas du bandeau, plus discret. Décoratif uniquement. */}
        {/* === AMÉLIORATION AJOUTÉE (nuage v2 — plus beau) === sur demande
            explicite : image refaite en haute définition
            (public/brand/ethique-nuage-v2.webp, 2000 px) — contours nets, mots
            principaux (BUSINESS, ETHICS, CORPORATE…) plus présents que les
            petits mots (effet de profondeur). Trois couches superposées : halo
            flou lumineux, mots nets, et un reflet de lumière qui balaie
            lentement le nuage. La première version reste ci-dessous, masquée
            (`loading="lazy"` : jamais téléchargée tant qu'elle est masquée). */}
        <div aria-hidden="true" className="activa-nuage pointer-events-none absolute inset-0 overflow-hidden">
          <div
            className="activa-nuage-stage absolute aspect-[2000/1375]
 left-1/2 -translate-x-1/2 top-[56%] w-[170%]
 [mask-image:radial-gradient(closest-side,#000_45%,transparent_100%)]
 sm:top-[46%] sm:w-[118%]
 lg:left-auto lg:translate-x-0 lg:right-[-7%] lg:top-1/2 lg:-translate-y-1/2 lg:w-[min(1180px,80vw)]
 lg:[mask-image:radial-gradient(closest-side_at_58%_52%,#000_58%,rgb(0_0_0/0.5)_80%,transparent_100%)]"
          >
            <img src="/brand/ethique-nuage-v2.webp" alt="" decoding="async" className="activa-nuage-glow absolute inset-0 w-full h-full select-none" />
            <img src="/brand/ethique-nuage-v2.webp" alt="" decoding="async" className="absolute inset-0 w-full h-full select-none opacity-[0.17] sm:opacity-[0.2] lg:opacity-[0.27]" />
            <img src="/brand/ethique-nuage-v2.webp" alt="" decoding="async" className="activa-nuage-shine absolute inset-0 w-full h-full select-none" />
          </div>
          <img
            src="/brand/ethique-nuage.webp"
            alt=""
            decoding="async"
            loading="lazy"
            hidden
            className="absolute max-w-none select-none
 left-1/2 -translate-x-1/2 top-[58%] w-[165%] opacity-[0.2]
 [mask-image:radial-gradient(closest-side,#000_50%,transparent_100%)]
 sm:top-[50%] sm:w-[115%] sm:opacity-[0.22]
 lg:left-auto lg:translate-x-0 lg:right-[-6%] lg:bottom-auto lg:top-1/2 lg:-translate-y-1/2 lg:w-[min(1150px,78vw)] lg:opacity-[0.30]
 lg:[mask-image:radial-gradient(closest-side_at_58%_52%,#000_55%,rgb(0_0_0/0.55)_78%,transparent_100%)]"
          />
        </div>
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 1440 640">
          <path d="M -40 560 C 380 470, 760 640, 1480 300" fill="none" stroke="rgb(255 255 255 / 0.10)" strokeWidth="1.5" />
          <path d="M -40 600 C 420 520, 820 680, 1480 360" fill="none" stroke="rgb(255 255 255 / 0.06)" strokeWidth="1" />
        </svg>
        <div
          aria-hidden="true"
          className="hidden activa-ondes pointer-events-none absolute inset-0 bg-no-repeat bg-cover opacity-[0.22] lg:opacity-50 [mask-image:linear-gradient(90deg,transparent_0%,rgb(0_0_0/0.25)_35%,#000_60%)]"
          style={{ backgroundImage: "url('/brand/resonance-ondes.webp')", backgroundPosition: '66% 34%' }}
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="absolute rounded border-2"
              style={{ right: `${-260 + i * 85}px`, top: `${-120 + i * 85}px`, width: `${900 - i * 170}px`, height: `${900 - i * 170}px`, borderColor: `rgb(255 255 255 / ${0.08 + i * 0.03})` }}
            />
          ))}
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-10 lg:px-14 pt-14 pb-36 sm:pt-20 sm:pb-40 lg:pt-20 lg:pb-44 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-12 items-center">
          <div className="activa-parallax-text max-w-2xl">
            {/* === AMÉLIORATION AJOUTÉE (sobriété visuelle) === surtitre masqué. */}
            <p hidden className="activa-enter text-[11px] sm:text-xs font-bold leading-relaxed text-[#EEF3FB]" style={{ '--d': '100ms' } as React.CSSProperties}>
              <span aria-hidden="true" className="activa-pulse-dot inline-block align-middle w-2 h-2 rounded bg-white mr-2.5 -mt-0.5" />
              {t.hero_eyebrow}
            </p>

            <h1 className="text-[40px] sm:text-6xl lg:text-[64px] xl:text-[72px] font-extrabold leading-[1.04] text-white">
              <span className="activa-enter block" style={{ '--d': '200ms' } as React.CSSProperties}>{t.hero_headline_line1}</span>
              <span className="activa-enter block pb-1" style={{ '--d': '300ms' } as React.CSSProperties}>{t.hero_headline_line2}</span>
            </h1>

            <p className="activa-enter mt-5 text-lg sm:text-xl text-[#EEF3FB] leading-relaxed max-w-xl" style={{ '--d': '520ms' } as React.CSSProperties}>
              {t.hero_desc_line1}{' '}{t.hero_desc_line2}{' '}
              <span className="font-bold text-white">{t.hero_desc_cta}</span>
            </p>

            <div className="activa-enter mt-8 flex flex-col sm:flex-row sm:items-center gap-3" style={{ '--d': '620ms' } as React.CSSProperties}>
              {/* === AMÉLIORATION AJOUTÉE (contour blanc retiré) === sur demande
                  explicite : plus de liseré blanc autour du bouton « Signaler ». */}
              <button
                id="hero-btn-new-alert"
                onClick={onStartNewAlert}
                className="group flex items-center justify-center gap-2.5 px-8 py-4 rounded bg-white hover:bg-[#EEF3FB] text-[#1449B0] font-bold text-[15px] sm:text-base transition-colors duration-300 whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60"
              >
                <Send className="w-4 h-4" strokeWidth={1.75} />
                <span>{t.btn_new_alert}</span>
                <ChevronRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
              </button>

              <button
                id="hero-btn-track"
                onClick={onGoToTrack}
                className="flex items-center justify-center gap-2.5 px-8 py-4 rounded bg-white/10 hover:bg-white/20 text-white font-bold text-[15px] sm:text-base transition-colors duration-300 whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60"
              >
                <Search className="w-4 h-4" strokeWidth={1.75} />
                <span>{t.btn_track_existing}</span>
              </button>
            </div>

            <p className="activa-enter mt-6 text-sm sm:text-base font-medium text-white" style={{ '--d': '720ms' } as React.CSSProperties}>
              <Lock className="inline-block align-[-3px] w-4 h-4 mr-2 text-white" strokeWidth={2} />
              {t.hero_anonymous_note}
            </p>
          </div>

          <div className="activa-enter min-w-0" style={{ '--d': '500ms' } as React.CSSProperties}>
            {/* === AMÉLIORATION AJOUTÉE (carrousel des canaux v2) === remplace
                l'affichage de la vitrine précédente (conservée ci-dessous, masquée). */}
            {/* === AMÉLIORATION AJOUTÉE (carrousel des canaux v3 — proposition A
                retenue) === sur demande explicite : cartes en 3D, la carte du
                canal en cours de face, les deux autres pivotées de part et
                d'autre (voir home/HeroChannelShowcases.tsx). Le carrousel v2
                reste ci-dessous, non affiché. */}
            {/* === AMÉLIORATION AJOUTÉE (vitrine des canaux v4 — panneau en verre)
                === sur demande explicite (plaquettes plus modernes) : les trois
                canaux restent visibles, le canal en cours se déploie. Le
                carrousel 3D (proposition A) reste ci-dessous, non affiché. */}
            <HeroChannelGlass
              items={channelDeckItems}
              label={t.helpline_home_label}
              heading={t.helpline_home_heading}
              availability={t.helpline_available}
            />
            {false && <HeroChannelCoverflow
              items={channelDeckItems}
              label={t.helpline_home_label}
              heading={t.helpline_home_heading}
              availability={t.helpline_available}
            />}
            {false && <HeroChannelDeck
              items={channelDeckItems}
              label={t.helpline_home_label}
              heading={t.helpline_home_heading}
              availability={t.helpline_available}
            />}
          </div>
          <div hidden className="activa-enter min-w-0" style={{ '--d': '500ms' } as React.CSSProperties}>
            {false && <HeroTrustShowcase
              liveLabel={t.hero_trust_live}
              // === AMÉLIORATION AJOUTÉE (trois canaux qui défilent) === sur demande
              // explicite : les bulles présentent les trois canaux (en ligne,
              // WhatsApp Business, e-mail) ; les 5 garanties restent ci-dessous,
              // non affichées (`items` remplacé par `channelItems`).
              items={channelItems}
              trustItemsKept={[
                { Icon: ShieldCheck, title: t.hero_trust_1_title, desc: t.hero_trust_1_desc },
                { Icon: EyeOff, title: t.hero_trust_2_title, desc: t.hero_trust_2_desc },
                { Icon: UserCheck, title: t.hero_trust_3_title, desc: t.hero_trust_3_desc },
                { Icon: KeyRound, title: t.hero_trust_4_title, desc: t.hero_trust_4_desc },
                { Icon: Clock3, title: t.hero_trust_5_title, desc: t.hero_trust_5_desc, live: true },
              ]}
            />}
          </div>
        </div>
      </div>

      {/* === AMÉLIORATION AJOUTÉE (Phase 28) === space-y-12 → space-y-8 :
          resserre l'écart entre le bandeau de confiance et "Comment ça
          marche ?", jugé trop vide sur la capture de référence. */}
      <div className="space-y-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* === AMÉLIORATION AJOUTÉE (Phase 25 — fidélité à la capture
          fournie) === Retour à une carte à bordure/ombre (Phase 17), icône
          rond plein (fond bleu, glyphe blanc) à gauche du texte plutôt
          qu'icône pâle centrée au-dessus (Phase 23) — taille d'icône
          reprise précisément de la capture (rond de 36px, glyphe de 16px).
          === AMÉLIORATION AJOUTÉE (éclat + réaction au survol des bulles)
          === sur demande explicite de l'utilisateur : dégradé + ombre
          portée colorée (au lieu du bleu plat d'origine) pour plus d'éclat.
          === AMÉLIORATION AJOUTÉE (réaction de toute la bulle, pas
          seulement l'icône) === précision explicite de l'utilisateur : la
          réaction au survol (mise à l'échelle de l'icône + fond légèrement
          teinté) se déclenche désormais en survolant N'IMPORTE OÙ sur toute
          la carte (icône + texte, via `group`/`group-hover`), pas
          uniquement en pointant précisément l'icône.
          === AMÉLIORATION AJOUTÉE (réaction plus marquée de chaque bande)
          === précision explicite de l'utilisateur : le fond légèrement
          teinté seul passait pour "seule l'icône réagit" — chaque bande se
          soulève désormais (`hover:-translate-y-1`) avec une ombre propre
          (`hover:shadow-md`), même traitement que les cartes "Comment ça
          marche ?" ci-dessous ; `relative z-10` évite que l'ombre soit
          coupée par les séparateurs du conteneur. */}
      {/* === AMÉLIORATION AJOUTÉE (design modernisé — bandeau de confiance
          en verre) === Le bandeau chevauche le bas de la photo du hero
          (verre dépoli, ombre portée ample). Tuiles d'icône « squircle »
          dont la teinte pleine se fond au survol ; icône Anonymat plus
          parlante (œil barré). Soulèvement + ombre au survol de chaque
          bande conservés. */}
      {/* === AMÉLIORATION AJOUTÉE (couleurs ACTIVA — variante « tout bleu »)
          === Les trois garanties prennent le bleu ACTIVA (#1449B0).
          === AMÉLIORATION AJOUTÉE (bulles « cartes colorées » — proposition 2)
          === Sur demande explicite : chaque garantie a sa propre couleur
          (bleu, violet, vert) sur la tuile d'icône et un trait de couleur
          sous le bloc. Mêmes textes, même chevauchement de la photo, même
          réaction au survol (soulèvement, teinte pleine qui se fond). */}
      {/* === AMÉLIORATION AJOUTÉE (garanties — style « panneau en verre ») ===
          Sur demande explicite : même langage que la vitrine des canaux du
          haut de page — un seul panneau en verre dépoli qui chevauche le bas
          du bandeau bleu, trois garanties en cartes translucides qui passent
          en blanc plein (avec ombre) au survol. Mêmes textes, mêmes icônes. */}
      <div
        className="activa-enter relative z-20 -mt-[4.5rem] grid grid-cols-1 sm:grid-cols-3 gap-3"
        style={{ '--d': '820ms' } as React.CSSProperties}
      >
        {[
          { Icon: ShieldCheck, title: t.hero_feature_confidentiality_title, desc: t.hero_feature_confidentiality_desc, tile: 'bg-[#EEF3FB] text-[#1449B0]', solid: 'bg-[#1449B0]', bar: 'bg-[#1449B0]' },
          { Icon: EyeOff, title: t.hero_feature_anonymity_title, desc: t.hero_feature_anonymity_desc, tile: 'bg-[#EEF3FB] text-[#1449B0]', solid: 'bg-[#1449B0]', bar: 'bg-[#1449B0]' },
          { Icon: HeartHandshake, title: t.hero_feature_no_retaliation_title, desc: t.hero_feature_no_retaliation_desc, tile: 'bg-[#EEF3FB] text-[#1449B0]', solid: 'bg-[#1449B0]', bar: 'bg-[#1449B0]' },
        ].map(({ Icon, title, desc, tile, solid, bar }, i) => (
          <div
            key={title}
            data-reveal
            style={{ '--rd': `${i * 110}ms` } as React.CSSProperties}
            className="group relative overflow-hidden p-5 sm:p-6 flex items-start gap-4 rounded bg-white shadow-[0_1px_2px_rgb(11_37_69/0.06)]"
          >
            {/* === AMÉLIORATION AJOUTÉE (bulles revues) === bulles séparées,
                trame de points dans l'angle, filet dégradé en tête. */}
            <span aria-hidden="true" className="hidden absolute -right-4 -top-4 w-28 h-28 opacity-70 [background-image:radial-gradient(rgb(20_73_176/0.16)_1.2px,transparent_1.3px)] [background-size:10px_10px] [mask-image:radial-gradient(circle_at_top_right,#000,transparent_70%)]" />
            <span aria-hidden="true" className="hidden absolute inset-x-6 top-0 h-[3px] rounded-b bg-[#1449B0] " />
            <span className={`relative overflow-hidden w-11 h-11 rounded flex items-center justify-center shrink-0 ${tile}`}>
              <span aria-hidden="true" hidden className={`absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100 ${solid}`} />
              <Icon className="relative w-5 h-5" strokeWidth={1.75} />
            </span>
            <div className="relative">
              <div className="font-bold text-[#0B2545] text-sm sm:text-[15px] ">{title}</div>
              <div className="mt-0.5 text-xs sm:text-[13px] text-slate-500 leading-relaxed">{desc}</div>
            </div>
            <span aria-hidden="true" className={`hidden absolute left-6 right-6 bottom-0 h-[3px] rounded-t ${bar}`} />
          </div>
        ))}
      </div>

      {/* === AMÉLIORATION AJOUTÉE (ligne d'assistance — trois canaux) ===
          sur le modèle NAVEX : en ligne, par téléphone, par WhatsApp. Au
          survol, la bulle se soulève et l'icône s'anime. */}
      <div id="home-channels" className="hidden space-y-5 pt-4">
        <div data-reveal className="space-y-1">
          <span hidden className="text-xs font-bold text-[#1449B0]">{t.helpline_home_label}</span>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{t.helpline_home_heading}</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { id: 'online', Icon: SendIcon, title: t.helpline_other_online_title, desc: t.helpline_other_online_desc, onClick: onStartNewAlert, anim: 'group-hover:-translate-y-0.5 group-hover:translate-x-0.5' },
            { id: 'phone', Icon: PhoneIcon, title: t.helpline_home_phone_title, desc: t.helpline_home_phone_desc, onClick: onGoToHelpline, anim: 'activa-ring-hover', isNew: true },
            { id: 'email', Icon: MailIcon, title: t.helpline_home_email_title, desc: 'activa.whistleblowing@group-activa.com', href: 'mailto:activa.whistleblowing@group-activa.com', anim: 'group-hover:-rotate-6 group-hover:scale-110' },
          ].map(({ id, Icon, title, desc, onClick, href, anim, isNew }, i) => {
            const body = (
              <>
                <span className="relative w-14 h-14 rounded bg-[#1449B0] text-white flex items-center justify-center shrink-0 shadow-[0_12px_26px_-12px_rgb(20_73_176/0.45)]">
                  {id === 'phone' && <span aria-hidden="true" className="activa-ripple absolute inset-0 rounded border-[#1449B0]/35" />}
                  <Icon className={`relative w-6 h-6 transition-transform duration-300 ${anim}`} strokeWidth={1.8} />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="flex items-center gap-2">
                    <span className="font-bold text-[#0B2545] text-[16px] ">{title}</span>
                    {isNew && <span className="px-2 py-0.5 rounded bg-[#E8F8EF] text-[#4E7A00] text-[10.5px] font-bold ">{t.helpline_home_new}</span>}
                  </span>
                  <span className="block mt-1 text-[13px] text-slate-500 leading-relaxed break-words">{desc}</span>
                </span>
                <ArrowRight className="w-4 h-4 mt-1 shrink-0 text-[#1449B0] transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
              </>
            );
            const cls = 'group text-left w-full flex items-start gap-4 p-5 sm:p-6 rounded bg-white ring-1 ring-slate-200/90 shadow-[0_24px_50px_-30px_rgb(15_23_42/0.5)] hover:-translate-y-1 hover:shadow-[0_30px_60px_-28px_rgb(15_23_42/0.55)] transition-all duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1449B0]/25';
            return href ? (
              <a key={id} id={`home-channel-${id}`} data-reveal style={{ '--rd': `${i * 110}ms` } as React.CSSProperties} href={href} className={cls}>{body}</a>
            ) : (
              <button key={id} id={`home-channel-${id}`} data-reveal style={{ '--rd': `${i * 110}ms` } as React.CSSProperties} type="button" onClick={onClick} className={cls}>{body}</button>
            );
          })}
        </div>
      </div>

      {/* "Comment ça marche ?" — cartes à coins nets, libellé de l'étape 4
          et sous-titre alignés sur la maquette adoptée (Phase 17). */}
      <div id="how-it-works-section" className="space-y-6 pt-4">
        {/* === AMÉLIORATION AJOUTÉE (design modernisé) === apparition au
            défilement (navigateurs compatibles, sinon simplement visible). */}
        <div data-reveal className="space-y-1">
          <span hidden className="text-xs font-bold text-[#1449B0]">
            {t.process_label}
          </span>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {t.process_heading}
            </h3>
            <button
              onClick={onGoToFaq}
              className="group flex items-center gap-1.5 px-3.5 py-2 -mx-1 rounded text-sm font-semibold text-[#1449B0] hover:bg-[#EEF3FB] transition-colors shrink-0"
            >
              {t.process_view_faq}
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" strokeWidth={2} />
            </button>
          </div>
          <p className="text-xs sm:text-sm text-slate-600">{t.process_subtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: PenLine, title: t.process_step1_title, desc: t.process_step1_desc, tone: 'blue' as const,
              category: t.process_step1_category, backTitle: t.process_step1_back_title, backDesc: t.process_step1_back_desc,
            },
            {
              icon: KeyRound, title: t.process_step2_title, desc: t.process_step2_desc, tone: 'amber' as const,
              category: t.process_step2_category, backTitle: t.process_step2_back_title, backDesc: t.process_step2_back_desc,
            },
            {
              icon: MessagesSquare, title: t.process_step3_title, desc: t.process_step3_desc, tone: 'purple' as const,
              category: t.process_step3_category, backTitle: t.process_step3_back_title, backDesc: t.process_step3_back_desc,
            },
            {
              icon: BadgeCheck, title: t.process_step4_title, desc: t.process_step4_desc, tone: 'emerald' as const,
              category: t.process_step4_category, backTitle: t.process_step4_back_title, backDesc: t.process_step4_back_desc,
            },
          ].map((step, idx) => {
            // === AMÉLIORATION AJOUTÉE (éclat + réaction au survol des
            // bulles) === sur demande explicite de l'utilisateur : dégradé +
            // ombre portée colorée (par teinte) au lieu du fond plat
            // d'origine.
            // === AMÉLIORATION AJOUTÉE (réaction de toute la bulle, pas
            // seulement l'icône) === précision explicite de l'utilisateur :
            // `group-hover` (déclenché par le survol de la carte entière
            // ci-dessous), plus `hover:` local — même traitement que les 3
            // bulles Confidentialité/Anonymat/Pas de représailles ci-dessus.
            // === AMÉLIORATION AJOUTÉE (design modernisé) === tuile claire
            // au repos ; la teinte pleine (`toneSolid`) se fond au survol.
            const toneClasses: Record<string, string> = {
              blue: 'bg-[#EEF3FB] text-[#1449B0] ring-[#EEF3FB]/70 group-hover:shadow-lg group-hover:shadow-[#1449B0]/30',
              amber: 'bg-amber-50 text-amber-600 ring-amber-200/70 group-hover:shadow-lg group-hover:shadow-amber-500/30',
              purple: 'bg-[#EEF3FB] text-[#1449B0] ring-[#EEF3FB]/70 group-hover:shadow-lg group-hover:shadow-[#1449B0]/30',
              emerald: 'bg-[#E8F8EF] text-[#128C5E] ring-[#E8F8EF]/70 group-hover:shadow-lg group-hover:shadow-[#128C5E]/30',
            };
            const toneSolid: Record<string, string> = {
              blue: 'bg-[#1449B0] ',
              amber: 'bg-amber-400 ',
              purple: 'bg-[#1449B0] ',
              emerald: 'bg-[#128C5E] ',
            };
            // === AMÉLIORATION AJOUTÉE (cartes colorées — proposition 2) ===
            // === AMÉLIORATION AJOUTÉE (couleurs ACTIVA — variante « tout bleu »
            // retenue) === nuances du bleu du logo ACTIVA (#1449B0), de la plus
            // claire (étape 1) à la plus profonde (étape 4).
            const toneText: Record<string, string> = { blue: 'text-[#1449B0]', amber: 'text-[#1449B0]', purple: 'text-[#1449B0]', emerald: 'text-[#1449B0]' };
            const toneChip: Record<string, string> = { blue: 'bg-[#EEF3FB] text-[#1449B0]', amber: 'bg-[#EEF3FB] text-[#1449B0]', purple: 'bg-[#EEF3FB] text-[#1449B0]', emerald: 'bg-[#EEF3FB] text-[#1449B0]' };
            const activaBand: Record<string, string> = {
              blue: 'bg-[#1449B0]',
              amber: 'bg-[#1449B0]',
              purple: 'bg-[#1449B0]',
              emerald: 'bg-[#1449B0]',
            };
            return (
              <div key={idx} data-reveal className="h-full" style={{ '--rd': `${idx * 120}ms` } as React.CSSProperties}>
              <HowItWorksCard
                idx={idx}
                Icon={step.icon}
                title={step.title}
                desc={step.desc}
                toneClass={toneClasses[step.tone]}
                category={step.category}
                backTitle={step.backTitle}
                backDesc={step.backDesc}
                backButtonLabel={t.process_back_button}
                stepLabel={t.home_step_category.replace('{n}', String(idx + 1)).replace('{category}', step.category)}
                toneSolidClass={activaBand[step.tone]}
                flipHint={t.process_flip_hint}
                toneTextClass={toneText[step.tone]}
                toneChipClass={toneChip[step.tone]}
                textLang={lang}
              />
              </div>
            );
          })}
        </div>
      </div>

      {/* === AMÉLIORATION AJOUTÉE (accueil réorganisé) === sur demande
          explicite (« revoir l'organisation des informations ») : après le
          déroulé, le périmètre (que signaler ?), les réponses essentielles
          puis un bandeau de clôture — voir home/HomeSections.tsx. */}
      <HomeTopicsSection t={t} />
      <HomeFaqPreview t={t} onGoToFaq={onGoToFaq} />
      {/* === AMÉLIORATION AJOUTÉE (sobriété visuelle) === bandeau de clôture masqué :
          il répétait le titre du haut de page et ses deux boutons (« texte qui se répète »). */}
      <div hidden className="pt-6">
        <HomeClosingBand t={t} onStartNewAlert={onStartNewAlert} onGoToTrack={onGoToTrack} />
      </div>

      {/* === AMÉLIORATION AJOUTÉE (Phase 19) === section "Des sujets qui
          comptent" et bandeau d'appel à l'action final (Phase 17) retirés
          de la page d'accueil sur demande explicite — le contenu ne
          change pas ailleurs, ils sont simplement retirés d'ici. */}

      {/* === AMÉLIORATION AJOUTÉE (Phase 18 — FAQ sortie de l'accueil) ===
          La FAQ vit désormais dans son propre onglet public (`/faq`, voir
          FaqView.tsx et App.tsx) plutôt qu'ici — le bouton "Voir la FAQ" de
          la section précédente y navigue directement (onGoToFaq). */}
      </div>
    </div>
  );
};
