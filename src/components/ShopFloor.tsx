"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

const work = [
  {
    image: "replacement",
    label: "Windshield replacement",
    copy: "Got room for more replacements? We build your Google Ads, local SEO and website around the jobs you want in your bays.",
  },
  {
    image: "repair",
    label: "Chip repair",
    copy: "A short repair can eat up a morning on the road. We target searches close to your route and ask for a damage photo before you send a tech.",
  },
  {
    image: "adas",
    label: "ADAS calibration",
    copy: "Help drivers with a windshield camera find a shop that can handle the glass and the calibration. Get the vehicle details you need to quote both.",
  },
] as const;

export function ShopFloor() {
  const [index, setIndex] = useState(0);
  const job = work[index];
  return (
    <section className="shopFloor" aria-label="Auto glass marketing by job">
      <div className="floorPhoto" aria-hidden="true">
        {work.map((item, i) => (
          <Image key={item.image} src={"/service-" + item.image + ".webp"} alt=""
            priority={i === 0} unoptimized width={1200} height={900}
            data-current={i === index} data-shot={item.image} />
        ))}
      </div>
      <div className="wrap">
        <div className="floorCopy">
          <small>For independent glass shops</small>
          <h1>Auto glass <br />marketing for <br /><span>the jobs you want.</span></h1>
          <p>{job.copy}</p>
          <div className="actions">
            <Link className="primary" href="/audit">Get my free audit <span aria-hidden="true">→</span></Link>
            <a href="#jobs">Pick a job ↓</a>
          </div>
        </div>
        <div className="floorControls">
          <span aria-live="polite" aria-atomic="true"><b>0{index + 1} / 03</b>{job.label}</span>
          {[-1, 1].map(direction => (
            <button type="button" key={direction} aria-label={direction < 0 ? "Previous job" : "Next job"}
              onClick={() => setIndex((i) => (i + direction + work.length) % work.length)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <path d={direction < 0 ? "M21 12H3m7-7-7 7 7 7" : "M3 12h18m-7-7 7 7-7 7"} />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
