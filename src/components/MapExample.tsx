"use client";

import { useState } from "react";

const searches = ["Chip repair", "Replacement", "Calibration"];
const colors = ["#086757", "#ffbf62", "#aa4026"];

export function MapExample() {
  const [chosen, setChosen] = useState(0);
  // Illustrative data, never a customer's search results.
  const ranks = Array.from({ length: 100 }, (_, i) => {
    const x = i % 10, y = Math.floor(i / 10);
    const distance = Math.hypot(x - [3, 6, 4][chosen], y - [5, 3, 6][chosen]);
    return Math.min(21, 1 + Math.floor(distance * distance * [0.47, 0.32, 0.76][chosen] + ((i * 13) % 5) * .32));
  });
  return (
    <figure className="searchMap">
      <figcaption>Sample rankings <span>100 locations</span></figcaption>
      <div className="mapQueries" role="group" aria-label="Choose an example search">
        {searches.map((name, i) => (
          <button key={name} type="button" aria-pressed={i === chosen} onClick={() => setChosen(i)}>{name}</button>
        ))}
      </div>
      <svg viewBox="0 0 460 350" aria-hidden="true">
        <defs>
          <pattern id="blocks" width="39" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(-19)">
            <rect width="39" height="26" fill="#fdfcf6" />
            <rect width="36" height="23" rx="2" fill="#e0e5e6" />
            <path stroke="#f4f6f4" d="M18 0V23" />
          </pattern>
        </defs>
        <rect width="460" height="350" fill="url(#blocks)" />
        <path fill="#c1d8c4" d="M0 0H106L83 49 34 77 0 73ZM460 214l-66 18-36 65 9 53h93ZM0 255l67-16 16 37-83 28Z" />
        <path d="M359-10C228 99 412 71 297 180S218 264 251 370" stroke="#a0cde1" strokeWidth="17" fill="none"/>
        <g fill="none" stroke="#fff" strokeWidth="7">
          <path d="M-8 237L161 174 221 175 463 92M3 100L104 80 356 336M204-5L162 235 79 355M408-4L415 199 361 365"/>
          <path d="M-5 305C118 203 228 349 466 150" strokeWidth="11"/>
          <path d="M-5 305C118 203 228 349 466 150" stroke="#f7d1a2" strokeWidth="5"/>
        </g>
        {ranks.map((rank,i) => (
          <g key={i} transform={`translate(${32+(i%10)*44} ${22+Math.floor(i/10)*34})`}>
            <circle r="13.4" fill={colors[rank<=3?0:rank<=10?1:2]} stroke="white" strokeWidth="1.6"/>
            <text y="4.2" textAnchor="middle" fill={rank>3&&rank<=10?"#17263b":"#fff"} fontSize={rank>20?10:12} fontWeight="700">{rank>20?"20+":rank}</text>
          </g>
        ))}
      </svg>
      <div className="mapKey">{["Top 3","4–10","11+"].map((text,i)=><span key={text}><i style={{background:colors[i]}}/>{text}</span>)}</div>
      <div role="status"><strong>{ranks.filter(n=>n<=3).length} of 100</strong> locations rank in the top three for {searches[chosen].toLowerCase()} in this example. Compare the same service across town before choosing an area to work on.</div>
    </figure>
  );
}
