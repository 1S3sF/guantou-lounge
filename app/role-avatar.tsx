export default function RoleAvatar({ roleIndex }: { roleIndex: number }) {
  return <svg className="role-portrait" viewBox="0 0 100 100" fill="none" aria-hidden="true">
    {roleIndex === 0 ? <>
      <path d="M22 44L19 18L39 30Q50 26 61 30L81 18L78 44Q88 83 50 85Q12 83 22 44Z" fill="#E7B17D" stroke="#80553D" strokeWidth="2.5" strokeLinejoin="round"/>
      <path d="M24 26L27 40L35 33M76 26L73 40L65 33" fill="#CB8067"/>
      <path d="M41 30L44 42M51 29V41M61 31L58 42" stroke="#AA714B" strokeWidth="4" strokeLinecap="round"/>
      <g className="cat-eyes"><ellipse cx="35" cy="56" rx="3.3" ry="4" fill="#684936"/><ellipse cx="65" cy="55" rx="3.3" ry="4" fill="#684936"/></g>
      <path d="M46 65L51 69L56 65" fill="#9D6855"/><path d="M51 69V73L45 75M51 73L57 75M23 63L12 61M23 69L12 72M77 63L88 61M77 69L88 72" stroke="#80553D" strokeWidth="2" strokeLinecap="round"/>
    </> : roleIndex === 1 ? <>
      <path d="M27 36Q19 35 16 49L10 70Q7 86 20 85L37 72H63L80 85Q93 86 90 70L84 49Q81 35 73 36Z" fill="#97B28D" stroke="#50664D" strokeWidth="2.5"/>
      <path d="M26 57H42M34 49V65" stroke="#405B41" strokeWidth="5" strokeLinecap="round"/><circle className="game-button-first" cx="68" cy="52" r="4" fill="#EEF1CB"/><circle className="game-button-second" cx="77" cy="61" r="4" fill="#D9A77D"/>
      <rect x="43" y="55" width="14" height="7" rx="3.5" fill="#DDE6D3"/>
      <path d="M47 34V24H59V15" stroke="#70886A" strokeWidth="2.5" strokeLinecap="round"/><path className="game-flag" d="M55 15H67L63 22H55Z" fill="#BECD9B"/>
      <path d="M25 77L34 70M76 77L67 70" stroke="#D9E5D1" strokeWidth="3" strokeLinecap="round"/>
    </> : <>
      <path d="M31 59Q19 76 24 85H69Q75 73 62 59" fill="#B3A4C6" stroke="#716083" strokeWidth="2.5"/>
      <circle cx="47" cy="45" r="22" fill="#EED8BF" stroke="#716083" strokeWidth="2.5"/>
      <path d="M21 35H75L64 26L57 14L43 19L35 14L29 29Z" fill="#9B8DAE" stroke="#716083" strokeWidth="2.5" strokeLinejoin="round"/>
      <path d="M27 30H69" stroke="#716083" strokeWidth="4"/><circle cx="39" cy="46" r="2.5" fill="#62536F"/><path d="M38 57Q43 60 47 57" stroke="#957477" strokeWidth="2" strokeLinecap="round"/>
      <path d="M38 68L47 77L56 68" stroke="#E3DCEB" strokeWidth="3"/><g className="detective-glass"><path d="M68 65L83 83" stroke="#716083" strokeWidth="7" strokeLinecap="round"/>
      <circle cx="61" cy="56" r="15" fill="#ECE8F3" fillOpacity=".75" stroke="#716083" strokeWidth="4"/><path d="M54 51Q56 47 61 47" stroke="#FFFDF8" strokeWidth="3" strokeLinecap="round"/></g>
    </>}
  </svg>
}
