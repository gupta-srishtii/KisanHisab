import { useEffect, useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import type { AppLanguage } from '../types/sale';
import { BrandMark } from './BrandMark';

interface SplashIntroProps {
  language: AppLanguage;
  onComplete: () => void;
}

export function SplashIntro({ language, onComplete }: SplashIntroProps) {
  const [fadingOut, setFadingOut] = useState(false);
  const t = TRANSLATIONS[language];

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => {
      setFadingOut(true);
    }, 2050);

    const completeTimer = window.setTimeout(() => {
      onComplete();
    }, 2500);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(completeTimer);
    };
  }, [onComplete]);

  const handleSkip = () => {
    if (fadingOut) return;
    setFadingOut(true);
    window.setTimeout(onComplete, 220);
  };

  return (
    <div
      role="dialog"
      aria-label="KisanHisab Welcome"
      onClick={handleSkip}
      className={`absolute inset-0 z-50 overflow-hidden cursor-pointer select-none transition-opacity duration-500 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Golden-hour Indian sunset farm sky */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #451A03 0%, #9A3412 28%, #EA580C 56%, #F59E0B 78%, #FDE68A 100%)',
        }}
      />

      {/* Glowing golden sun */}
      <div className="absolute inset-x-0 top-[24%] flex justify-center animate-sunset-glow">
        <div
          className="w-52 h-52 rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(254,243,199,0.95) 0%, rgba(251,191,36,0.75) 45%, rgba(245,158,11,0) 75%)',
          }}
        />
      </div>

      {/* Distant warm horizon + Indian farm crop silhouettes */}
      <svg
        viewBox="0 0 430 280"
        preserveAspectRatio="none"
        className="absolute bottom-0 inset-x-0 w-full h-[38%]"
        aria-hidden="true"
      >
        {/* Distant hills */}
        <path
          d="M0 150 Q110 105 230 138 T430 128 L430 280 L0 280 Z"
          fill="#5C2D0C"
          opacity="0.55"
        />
        {/* Mid crop ridge */}
        <path
          d="M0 175 Q140 152 260 170 T430 160 L430 280 L0 280 Z"
          fill="#144D19"
          opacity="0.85"
        />
        {/* Foreground soil & crop stalks silhouette */}
        <path
          d="M0 205 Q120 190 230 202 T430 196 L430 280 L0 280 Z"
          fill="#0D3311"
        />
        {/* Golden-lit wheat/paddy stalks */}
        <g stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" opacity="0.65">
          <path d="M36 220 Q42 185 32 162" />
          <path d="M58 224 Q66 188 56 158" />
          <path d="M84 218 Q90 184 82 165" />
          <path d="M128 220 Q135 180 124 155" />
          <path d="M162 225 Q170 190 160 166" />
          <path d="M268 222 Q262 184 274 156" />
          <path d="M304 226 Q298 188 310 160" />
          <path d="M342 218 Q336 184 348 164" />
          <path d="M384 222 Q378 182 392 156" />
        </g>
      </svg>

      {/* Center brand reveal */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-6 pb-16 text-center">
        <div className="animate-title-rise flex flex-col items-center">
          <div className="mb-4 p-2 rounded-3xl bg-white/15 backdrop-blur-sm shadow-2xl border border-amber-200/40">
            <BrandMark size={72} />
          </div>
          <h1 className="text-4xl sm:text-[42px] font-extrabold tracking-tight text-white drop-shadow-[0_3px_12px_rgba(0,0,0,0.55)]">
            {t.brandName}
          </h1>
        </div>
        <p className="animate-subtitle-rise mt-3 px-4 py-1.5 rounded-full bg-stone-950/35 backdrop-blur-sm text-amber-100 text-lg sm:text-xl font-semibold tracking-wide drop-shadow">
          {t.subtitle}
        </p>
      </div>

      {/* Left parting dark rich-green crop leaves */}
      <div className="absolute inset-y-0 left-0 w-[58%] z-20 pointer-events-none animate-leaf-left origin-left">
        <svg
          viewBox="0 0 260 800"
          preserveAspectRatio="none"
          className="w-full h-full drop-shadow-[12px_0_24px_rgba(0,0,0,0.45)]"
          aria-hidden="true"
        >
          <path
            d="M0 0 H245 C225 140 258 260 232 400 C208 530 255 660 230 800 H0 Z"
            fill="#0B2E10"
          />
          <path
            d="M-10 40 C130 85 215 160 245 255 C165 245 85 205 -10 140 Z"
            fill="#14532D"
          />
          <path
            d="M-10 220 C140 275 230 350 255 445 C160 430 70 380 -10 315 Z"
            fill="#1B5E20"
          />
          <path
            d="M-10 430 C135 480 225 555 248 655 C155 635 75 585 -10 515 Z"
            fill="#14532D"
          />
          <path
            d="M-10 610 C125 655 205 725 235 805 H-10 Z"
            fill="#0F3D15"
          />
          {/* Leaf midribs */}
          <path d="M0 95 Q135 165 230 245" stroke="#4ADE80" strokeWidth="2.5" opacity="0.28" fill="none" />
          <path d="M0 270 Q145 345 240 435" stroke="#4ADE80" strokeWidth="2.5" opacity="0.28" fill="none" />
          <path d="M0 475 Q135 545 232 640" stroke="#4ADE80" strokeWidth="2.5" opacity="0.28" fill="none" />
        </svg>
      </div>

      {/* Right parting dark rich-green crop leaves */}
      <div className="absolute inset-y-0 right-0 w-[58%] z-20 pointer-events-none animate-leaf-right origin-right">
        <svg
          viewBox="0 0 260 800"
          preserveAspectRatio="none"
          className="w-full h-full drop-shadow-[-12px_0_24px_rgba(0,0,0,0.45)]"
          aria-hidden="true"
        >
          <path
            d="M260 0 H15 C35 140 2 260 28 400 C52 530 5 660 30 800 H260 Z"
            fill="#0B2E10"
          />
          <path
            d="M270 50 C130 95 45 170 15 265 C95 255 175 215 270 150 Z"
            fill="#14532D"
          />
          <path
            d="M270 230 C120 285 30 360 5 455 C100 440 190 390 270 325 Z"
            fill="#1B5E20"
          />
          <path
            d="M270 440 C125 490 35 565 12 665 C105 645 185 595 270 525 Z"
            fill="#14532D"
          />
          <path
            d="M270 620 C135 665 55 735 25 805 H270 Z"
            fill="#0F3D15"
          />
          {/* Leaf midribs */}
          <path d="M260 105 Q125 175 30 255" stroke="#4ADE80" strokeWidth="2.5" opacity="0.28" fill="none" />
          <path d="M260 280 Q115 355 20 445" stroke="#4ADE80" strokeWidth="2.5" opacity="0.28" fill="none" />
          <path d="M260 485 Q125 555 28 650" stroke="#4ADE80" strokeWidth="2.5" opacity="0.28" fill="none" />
        </svg>
      </div>

      {/* Subtle tap-to-skip pill */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          handleSkip();
        }}
        className="absolute bottom-7 right-5 z-30 min-h-[44px] px-4 py-2 rounded-full bg-stone-950/45 text-amber-100 text-sm font-semibold border border-amber-200/30 backdrop-blur-sm hover:bg-stone-950/65 active:scale-95 transition"
      >
        {t.tapToSkip} →
      </button>
    </div>
  );
}
