import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
}

export default function Logo({ className = '', size = 120, showText = true }: LogoProps) {
  return (
    <div className={`flex flex-col items-center justify-center text-center ${className}`}>
      <div className="relative flex items-center justify-center bg-white rounded-full p-1.5 shadow-md shadow-orange-500/5 border border-orange-100/50">
        <svg
          width={size}
          height={size}
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="select-none shrink-0"
        >
          {/* Outer Circular Orange Ring */}
          <circle cx="100" cy="100" r="92" stroke="#EA580C" strokeWidth="6" fill="#FFFFFF" />

          {/* Green Clover-Like Shape (Daun Semanggi 4) */}
          <g transform="translate(100, 85)">
            {/* Top lobe */}
            <circle cx="0" cy="-14" r="16" fill="#22C55E" />
            {/* Bottom lobe */}
            <circle cx="0" cy="14" r="16" fill="#22C55E" />
            {/* Left lobe */}
            <circle cx="-14" cy="0" r="16" fill="#22C55E" />
            {/* Right lobe */}
            <circle cx="14" cy="0" r="16" fill="#22C55E" />
            {/* Center blending block */}
            <rect x="-15" y="-15" width="30" height="30" fill="#22C55E" />
            
            {/* White Plus Sign inside Clover */}
            <rect x="-4.5" y="-13" width="9" height="26" fill="#FFFFFF" rx="1.5" />
            <rect x="-13" y="-4.5" width="26" height="9" fill="#FFFFFF" rx="1.5" />
          </g>

          {/* Orange Cradling Hands (Left and Right) */}
          {/* Curved path representing cradling hands */}
          <path
            d="M 52 108 C 52 108, 62 128, 90 128 C 92 128, 94 125, 90 122 C 76 112, 65 98, 65 98"
            stroke="#EA580C"
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M 148 108 C 148 108, 138 128, 110 128 C 108 128, 106 125, 110 122 C 124 112, 135 98, 135 98"
            stroke="#EA580C"
            strokeWidth="7"
            strokeLinecap="round"
            fill="none"
          />

          {/* Subtitle text: KLINIK UTAMA RAWAT INAP */}
          <text
            x="100"
            y="146"
            textAnchor="middle"
            fill="#B45309"
            fontWeight="bold"
            fontSize="7.5"
            letterSpacing="0.2"
          >
            KLINIK UTAMA RAWAT INAP
          </text>

          {/* Main title text: RAHAYU */}
          <text
            x="100"
            y="166"
            textAnchor="middle"
            fill="#EA580C"
            fontWeight="900"
            fontSize="18"
            letterSpacing="1.2"
          >
            RAHAYU
          </text>

          {/* Bottom Green Wavy Line */}
          <path
            d="M 64 178 Q 82 172, 100 178 T 136 178"
            stroke="#16A34A"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      </div>
      {showText && (
        <div className="mt-2.5">
          <span className="block text-[10px] font-extrabold tracking-widest text-orange-600 uppercase">
            Sistem Informasi Terintegrasi
          </span>
        </div>
      )}
    </div>
  );
}
