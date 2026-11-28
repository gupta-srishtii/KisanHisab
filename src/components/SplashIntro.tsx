import { useEffect, useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations';
import '../styles/splash.css';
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
    }, 1950);

    const completeTimer = window.setTimeout(() => {
      onComplete();
    }, 2400);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div
      role="dialog"
      aria-label="KisanHisab Welcome"
      className={`absolute inset-0 z-50 overflow-hidden select-none transition-opacity duration-500 ease-out ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Golden-hour Indian morning farm sky */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #3B1808 0%, #8C2F0F 22%, #D9601A 48%, #F59E0B 72%, #FDE68A 92%, #FEF3C7 100%)',
        }}
      />

      {/* Soft horizon atmospheric mist & sun rays */}
      <div
        className="splash-rays-reveal absolute inset-x-0 top-[8%] h-[58%] pointer-events-none"
        style={{
          background:
            'conic-gradient(from 160deg at 50% 42%, transparent 0deg, rgba(254,243,199,0.34) 16deg, transparent 34deg, rgba(253,224,71,0.28) 52deg, transparent 74deg, rgba(254,243,199,0.3) 96deg, transparent 120deg)',
        }}
      />

      {/* Warm rising golden sun orb */}
      <div className="absolute inset-x-0 top-[21%] flex justify-center splash-sun-rise pointer-events-none">
        <div
          className="w-60 h-60 rounded-full flex items-center justify-center"
          style={{
            background:
              'radial-gradient(circle, rgba(255,251,235,0.96) 0%, rgba(253,224,71,0.82) 34%, rgba(245,158,11,0.34) 60%, rgba(245,158,11,0) 76%)',
          }}
        />
      </div>

      {/* Layered distant hills, morning mist & swaying crop silhouettes */}
      <svg
        viewBox="0 0 430 320"
        preserveAspectRatio="none"
        className="absolute bottom-0 inset-x-0 w-full h-[42%] pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="splashHillBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7C3412" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#451A03" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="splashHillMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1E5622" />
            <stop offset="100%" stopColor="#0E3412" />
          </linearGradient>
          <linearGradient id="splashHillFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#124217" />
            <stop offset="100%" stopColor="#071F0A" />
          </linearGradient>
        </defs>

        {/* Distant warm hills */}
        <path
          d="M0 148 Q95 96 205 132 T430 120 L430 320 L0 320 Z"
          fill="url(#splashHillBack)"
        />
        {/* Golden morning haze between hills and crop fields */}
        <path
          d="M0 166 Q140 142 275 162 T430 150 L430 220 L0 220 Z"
          fill="#FDE68A"
          opacity="0.16"
        />
        {/* Mid-ground crop ridge */}
        <path
          d="M0 182 Q135 156 260 176 T430 166 L430 320 L0 320 Z"
          fill="url(#splashHillMid)"
          opacity="0.92"
        />
        {/* Foreground fertile soil ridge */}
        <path
          d="M0 222 Q115 204 230 218 T430 210 L430 320 L0 320 Z"
          fill="url(#splashHillFront)"
        />

        {/* Swaying golden-rimmed wheat & paddy stalks */}
        <g className="splash-crop-sway">
          <g stroke="#FCD34D" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.82">
            <path d="M30 236 Q38 192 26 164" />
            <path d="M52 240 Q62 196 50 156" />
            <path d="M78 232 Q86 190 76 162" />
            <path d="M114 236 Q124 188 112 152" />
            <path d="M148 242 Q158 198 146 168" />
            <path d="M276 240 Q268 192 282 156" />
            <path d="M310 242 Q302 196 316 160" />
            <path d="M346 234 Q338 192 352 164" />
            <path d="M382 238 Q374 188 390 154" />
            <path d="M406 244 Q400 202 414 172" />
          </g>
          {/* Wheat heads */}
          <g fill="#FDE68A" opacity="0.85">
            <ellipse cx="25" cy="162" rx="4" ry="8" transform="rotate(-14 25 162)" />
            <ellipse cx="49" cy="154" rx="4.5" ry="9" transform="rotate(-10 49 154)" />
            <ellipse cx="75" cy="160" rx="4" ry="8" transform="rotate(-12 75 160)" />
            <ellipse cx="111" cy="150" rx="4.5" ry="9" transform="rotate(-10 111 150)" />
            <ellipse cx="283" cy="154" rx="4.5" ry="9" transform="rotate(12 283 154)" />
            <ellipse cx="317" cy="158" rx="4.5" ry="9" transform="rotate(14 317 158)" />
            <ellipse cx="353" cy="162" rx="4" ry="8" transform="rotate(12 353 162)" />
            <ellipse cx="391" cy="152" rx="4.5" ry="9" transform="rotate(14 391 152)" />
          </g>
        </g>
      </svg>

      {/* Center brand reveal */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full px-6 pb-14 text-center">
        <div className="splash-brand-title flex flex-col items-center">
          <div className="mb-4 p-2.5 rounded-3xl bg-white/18 backdrop-blur-sm shadow-2xl border border-amber-200/45">
            <BrandMark size={74} />
          </div>
          <h1 className="text-4xl sm:text-[42px] font-extrabold tracking-tight text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.58)]">
            {t.brandName}
          </h1>
        </div>
        <p className="splash-brand-subtitle mt-3 px-4 py-1.5 rounded-full bg-stone-950/38 backdrop-blur-sm text-amber-100 text-lg sm:text-xl font-semibold tracking-wide drop-shadow border border-amber-200/20">
          {t.subtitle}
        </p>
      </div>

      {/* Left Back Leaf Layer */}
      <div className="absolute inset-y-0 left-0 w-[62%] z-20 pointer-events-none splash-leaf-left-back origin-left">
        <svg
          viewBox="0 0 280 800"
          preserveAspectRatio="none"
          className="w-full h-full drop-shadow-[14px_0_22px_rgba(0,0,0,0.5)]"
          aria-hidden="true"
        >
          <path
            d="M0 0 H255 C235 135 268 255 242 395 C215 535 264 665 236 800 H0 Z"
            fill="#0A280F"
          />
          <path
            d="M-12 30 C138 78 228 158 262 252 C175 242 90 198 -12 135 Z"
            fill="#14532D"
          />
          <path
            d="M-12 290 C145 348 238 425 268 520 C172 505 82 455 -12 385 Z"
            fill="#166534"
          />
          <path
            d="M-12 560 C130 612 218 690 248 795 H-12 Z"
            fill="#0F3D17"
          />
        </svg>
      </div>

      {/* Left Front Sunlit Leaf Layer */}
      <div className="absolute inset-y-0 left-0 w-[56%] z-30 pointer-events-none splash-leaf-left-front origin-left">
        <svg
          viewBox="0 0 260 800"
          preserveAspectRatio="none"
          className="w-full h-full drop-shadow-[10px_0_18px_rgba(0,0,0,0.4)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="leafLitLeft" x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor="#14532D" />
              <stop offset="72%" stopColor="#2E7D32" />
              <stop offset="100%" stopColor="#65A30D" />
            </linearGradient>
          </defs>
          <path
            d="M-10 110 C125 155 215 225 245 315 C158 308 75 265 -10 205 Z"
            fill="url(#leafLitLeft)"
          />
          <path
            d="M-10 385 C120 432 210 502 238 592 C148 578 72 532 -10 470 Z"
            fill="url(#leafLitLeft)"
          />
          {/* Leaf midribs and delicate lateral veins */}
          <path d="M0 155 Q128 225 232 308" stroke="#BEF264" strokeWidth="2.4" opacity="0.45" fill="none" />
          <path d="M90 198 L142 182 M138 228 L188 214" stroke="#D9F99D" strokeWidth="1.4" opacity="0.3" fill="none" />
          <path d="M0 432 Q122 496 226 582" stroke="#BEF264" strokeWidth="2.4" opacity="0.45" fill="none" />
          <path d="M85 472 L138 456 M134 504 L182 490" stroke="#D9F99D" strokeWidth="1.4" opacity="0.3" fill="none" />
        </svg>
      </div>

      {/* Right Back Leaf Layer */}
      <div className="absolute inset-y-0 right-0 w-[62%] z-20 pointer-events-none splash-leaf-right-back origin-right">
        <svg
          viewBox="0 0 280 800"
          preserveAspectRatio="none"
          className="w-full h-full drop-shadow-[-14px_0_22px_rgba(0,0,0,0.5)]"
          aria-hidden="true"
        >
          <path
            d="M280 0 H25 C45 135 12 255 38 395 C65 535 16 665 44 800 H280 Z"
            fill="#0A280F"
          />
          <path
            d="M292 40 C142 88 52 168 18 262 C105 252 190 208 292 145 Z"
            fill="#14532D"
          />
          <path
            d="M292 300 C135 358 42 435 12 530 C108 515 198 465 292 395 Z"
            fill="#166534"
          />
          <path
            d="M292 570 C150 622 62 700 32 805 H292 Z"
            fill="#0F3D17"
          />
        </svg>
      </div>

      {/* Right Front Sunlit Leaf Layer */}
      <div className="absolute inset-y-0 right-0 w-[56%] z-30 pointer-events-none splash-leaf-right-front origin-right">
        <svg
          viewBox="0 0 260 800"
          preserveAspectRatio="none"
          className="w-full h-full drop-shadow-[-10px_0_18px_rgba(0,0,0,0.4)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="leafLitRight" x1="1" y1="0" x2="0" y2="0.4">
              <stop offset="0%" stopColor="#14532D" />
              <stop offset="72%" stopColor="#2E7D32" />
              <stop offset="100%" stopColor="#65A30D" />
            </linearGradient>
          </defs>
          <path
            d="M270 120 C135 165 45 235 15 325 C102 318 185 275 270 215 Z"
            fill="url(#leafLitRight)"
          />
          <path
            d="M270 395 C140 442 50 512 22 602 C112 588 188 542 270 480 Z"
            fill="url(#leafLitRight)"
          />
          {/* Leaf midribs and delicate lateral veins */}
          <path d="M260 165 Q132 235 28 318" stroke="#BEF264" strokeWidth="2.4" opacity="0.45" fill="none" />
          <path d="M170 208 L118 192 M122 238 L72 224" stroke="#D9F99D" strokeWidth="1.4" opacity="0.3" fill="none" />
          <path d="M260 442 Q138 506 34 592" stroke="#BEF264" strokeWidth="2.4" opacity="0.45" fill="none" />
          <path d="M175 482 L122 466 M126 514 L78 500" stroke="#D9F99D" strokeWidth="1.4" opacity="0.3" fill="none" />
        </svg>
      </div>
    </div>
  );
}
