import React from "react"

// A stack of learning materials, drawn on one shared isometric grid.
export function Artwork(){
  return <svg className="art" viewBox="0 0 540 454" aria-hidden="true">
    <defs>
      <pattern id="dots" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.2" fill="#91b5a8"/></pattern>
      <linearGradient id="mint" x2=".85" y2=".9"><stop stopColor="#d9ffe9"/><stop offset="1" stopColor="#63ddb0"/></linearGradient>
      <linearGradient id="paper" x2=".7" y2="1"><stop stopColor="#fffbef"/><stop offset="1" stopColor="#ffdaa6"/></linearGradient>
      <filter id="shade" x="-60%" width="220%" y="-60%" height="220%"><feGaussianBlur stdDeviation="10"/></filter>
      <path id="tile" d="M-167 -9L-16 -81Q0 -89 16 -81L167 -9Q185 0 167 10L16 84Q0 92 -16 84L-167 10Q-185 0 -167 -9Z"/>
      <g id="spark"><path d="M0 -20Q2 -2 17 0Q2 2 0 20Q-2 2 -17 0Q-2 -2 0 -20" fill="#ffd563" stroke="#103b33" strokeWidth="2.7"/></g>
    </defs>
    <ellipse cx="272" cy="228" rx="264" ry="210" fill="url(#dots)" opacity=".54"/>
    <g fill="none" stroke="#51987f" strokeWidth="1.6" strokeDasharray="5 6"><path d="M74 170V268L277 373L478 273V113L361 58"/><path d="M78 305L272 412L459 317"/></g>
    <path d="M88 336L267 252L455 337L278 436Z" fill="#23634e" opacity=".2" filter="url(#shade)"/>
    {[["#113f39","#092e2c","#276858"],["#ffcf5e","#d89f3f","#ffe49b"],["url(#mint)","#32ad88","#67cf9f"]].map(([top,right,left],i)=>
      <g key={i} transform={"translate(272 "+(315-i*61)+")"} stroke="#113831" strokeWidth="3" strokeLinejoin="round">
        <path d="M-176 0V24Q-176 30 -164 36L-16 108Q0 116 16 108L164 36Q176 30 176 24V0Z" fill={left}/>
        <path d="M0 112Q8 112 16 108L164 36Q176 30 176 24V0H0" stroke="none" fill={right}/>
        <use href="#tile" fill={top}/>
        <path d="M-156 26L-119 44M-107 50L-97 55" stroke={i===0?"#86f7c6":"#133930"} strokeWidth="5" strokeLinecap="round"/>
        {[0,1,2].map(n=><circle key={n} cx={130+n*12} cy={39-n*6} r="3.4" stroke="none" fill="#fff7d6"/>)}
      </g>)}
    <ellipse cx="275" cy="204" rx="95" ry="31" fill="#0c7452" opacity=".36" filter="url(#shade)"/>
    <g stroke="#20352d" strokeWidth="3.7" strokeLinejoin="round">
      <path d="M253 60Q276 59 298 41Q298 50 292 58C330 64 386 108 377 157C370 203 318 223 263 222C201 222 156 194 164 146C171 103 215 84 253 60Z" fill="url(#paper)"/>
      <path d="M184 187Q275 235 370 159Q358 211 268 213Q208 212 184 187" stroke="none" fill="#efb780" opacity=".62"/>
      <path d="M204 119Q217 88 266 69M245 108Q251 84 276 66M293 69Q309 85 310 102M308 72Q333 85 344 111" fill="none" stroke="#d9945d" strokeLinecap="round"/>
      <g stroke="none" fill="#fc9790"><ellipse cx="201" cy="165" rx="14" ry="8"/><ellipse cx="315" cy="166" rx="14" ry="8"/></g>
      {[219,297].map(x=><g key={x}><circle cx={x} cy="146" r="12" fill="#133932"/><circle cx={x-3} cy="142" r="4" fill="white" stroke="none"/></g>)}
      <path d="M246 159Q258 165 271 159Q260 189 246 159Z" fill="#ff928b"/>
    </g>
    <g transform="translate(40 105) rotate(-10)"><rect y="6" width="76" height="61" rx="14" fill="#103b33"/><rect width="76" height="61" rx="14" fill="#fff" stroke="#103b33" strokeWidth="3"/><path d="M24 21L14 31L24 41M51 21L62 31L51 41M42 15L33 46" fill="none" stroke="#08765c" strokeWidth="5" strokeLinecap="round"/></g>
    <g transform="translate(418 100) rotate(10)"><rect y="5" width="74" height="74" rx="14" fill="#103b33"/><rect width="74" height="74" rx="14" fill="#357ad5" stroke="#103b33" strokeWidth="3"/><text x="14" y="60" fontSize="39" fontWeight="800" fill="white">TS</text></g>
    <use href="#spark" x="166" y="57"/><use href="#spark" x="482" y="284"/><use href="#spark" x="62" y="306"/>
    <circle cx="398" cy="61" r="6" fill="#49c49c" stroke="#103b33" strokeWidth="2"/>
  </svg>
}
