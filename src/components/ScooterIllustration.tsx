import React from 'react';

export const ScooterIllustration: React.FC = () => {
  return (
    <svg
      className="zc-scene"
      viewBox="0 0 1440 620"
      preserveAspectRatio="xMidYMax slice"
      role="img"
      aria-label="Delivery courier on a gold scooter, on a golden road past a city skyline"
    >
      <defs>
        <linearGradient id="zc-rd" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd557" />
          <stop offset="1" stopColor="#ffb70f" />
        </linearGradient>
      </defs>
      <circle cx="1010" cy="170" r="150" fill="#fff" opacity=".22" />
      <circle cx="1010" cy="170" r="92" fill="#fff" />
      <g fill="#5dbdf0">
        <path d="M0 330h90v-90h80v60h70V180h84v150h60v-70h96v90h80V230h74v120h90V210h50l30-40 30 40v140h80V250h90v60h70V190h86v130h70v-80h100v90h60V220h110v400H0z" />
      </g>
      <g fill="#1878b4">
        <path d="M0 400h60V290h100v80h60V250l50-30v180h80v-90h90v90h70V300h66v110h110V320h70v90h96V270h80v-50h10v50h30v140h80V310h96v90h60V280l70 34v90h92v-70h70v290H0z" />
      </g>
      <g fill="#ffe08a">
        <path d="M84 316h14v18H84zM116 316h14v18h-14zM84 350h14v18H84zM236 280h14v18h-14zM236 316h14v18h-14zM372 334h14v18h-14zM402 334h14v18h-14zM532 326h14v18h-14zM716 346h14v18h-14zM882 300h14v18h-14zM914 300h14v18h-14zM882 338h14v18h-14zM1062 336h14v18h-14zM1096 336h14v18h-14zM1212 330h14v18h-14zM1240 330h14v18h-14zM1212 366h14v18h-14z" />
      </g>
      <path d="M0 440Q360 392 720 424T1440 404V620H0z" fill="#0c1116" />
      <path d="M0 520Q380 452 760 492T1440 462V620H0z" fill="url(#zc-rd)" />
      <path d="M0 520Q380 452 760 492T1440 462v10Q1080 540 760 502T0 532z" fill="#fff" />
      <path
        d="M0 586Q380 520 760 556T1440 530"
        fill="none"
        stroke="#fff"
        strokeWidth="9"
        strokeDasharray="70 46"
      />
      <g transform="translate(640 566) scale(1.36)">
        <ellipse cx="78" cy="2" rx="128" ry="8" fill="#0c1116" opacity=".25" />
        <g className="zc-spin">
          <circle cx="0" cy="-26" r="26" fill="#0c1116" />
          <circle cx="0" cy="-26" r="13" fill="#dfe7ec" />
          <path d="M0-39v26M-13-26h26" stroke="#0c1116" strokeWidth="3" />
        </g>
        <g className="zc-spin">
          <circle cx="154" cy="-26" r="26" fill="#0c1116" />
          <circle cx="154" cy="-26" r="13" fill="#dfe7ec" />
          <path d="M154-39v26M141-26h26" stroke="#0c1116" strokeWidth="3" />
        </g>
        <g className="zc-bob">
          <path d="M137-92 154-26" stroke="#5b6872" strokeWidth="8" strokeLinecap="round" />
          <path
            d="M-38-42Q-34-86 14-88L66-86Q72-62 82-46H112Q122-82 126-122H142Q142-84 152-62L128-46 120-30H34Q26-58 0-58-24-58-30-40z"
            fill="#ffbf1f"
          />
          <path d="M34-30H120L125-40H31z" fill="#d98f00" />
          <path
            d="M120-34Q126-62 154-62T190-36L178-34Q172-50 154-50T132-32z"
            fill="#ffbf1f"
          />
          <path d="M126-122 114-134" stroke="#0c1116" strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="146" cy="-106" rx="7" ry="10" fill="#fff" />
          <rect x="2" y="-98" width="68" height="13" rx="6" fill="#0c1116" />
          <rect x="-54" y="-172" width="74" height="74" rx="8" fill="#fff" />
          <path d="M2-172h10a8 8 0 0 1 8 8v58a8 8 0 0 1-8 8H2z" fill="#cfe4f0" />
          <path d="M-54-146h74" stroke="#19a7f0" strokeWidth="6" />
          <path
            d="M46-102 94-94 92-46"
            fill="none"
            stroke="#26313b"
            strokeWidth="21"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path d="M84-46h26a6 6 0 0 1 0 12H80z" fill="#fff" />
          <path d="M44-112 60-160" stroke="#e8442e" strokeWidth="36" strokeLinecap="round" />
          <path
            d="M62-158 90-134 116-134"
            fill="none"
            stroke="#b92f1d"
            strokeWidth="14"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <circle cx="70" cy="-201" r="25" fill="#fff" />
          <path d="M70-212h25q2 14-6 22H74q-8-10-4-22z" fill="#0c1116" />
          <path d="M46-206q24-8 48-6" stroke="#ffbf1f" strokeWidth="5" fill="none" />
        </g>
      </g>
    </svg>
  );
};
