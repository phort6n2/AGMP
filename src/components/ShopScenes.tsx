import styles from "./ShopScenes.module.css";

const search = (<svg viewBox="0 0 300 160" aria-label="A search for windshield replacement near a shop" role="img">
<path fill="#24425e" d="M0 0H300V160H0z"/>
    <path stroke="#527493" strokeWidth="11" fill="none" d="M0 100L150 64L300 106M30 160L85 0M220 160L263 0M0 134H300M154 160V0"/>
    <path stroke="#ff783b" strokeWidth="4" strokeDasharray="7 3" fill="none" d="M40 140L58 86L150 65L226 89"/>
    <circle cx="40" cy="140" r="6" fill="#fff"/>
<path fill="#ff783b" d="M226 93Q179 45 226 39Q273 45 226 93"/>
    <circle cx="226" cy="57" r="8" fill="#101f36"/>
<rect x="13" y="9" width="274" height="31" rx="5" fill="#fff"/>
    <circle cx="30" cy="23" r="6" stroke="#101f36" fill="none" strokeWidth="2"/>
    <path d="M34 28l5 5" stroke="#101f36" strokeWidth="2"/>
    <text x="46" y="29" fontSize="13" fontWeight="700" fill="#101f36">Windshield replacement near me</text>
</svg>);
const quote = (<svg viewBox="0 0 300 160" role="img" aria-label="A quote request with a damaged windshield and camera details">
<rect width="300" height="160" fill="#24425e"/>
    <path fill="#85adc8" stroke="#eef5f8" strokeWidth="4" d="M9 124L35 45Q104 32 174 45L197 124Q105 113 9 124Z"/>
    <path fill="#b9d1e2" d="M41 53L74 47L29 114H21ZM76 70L91 48H100L82 70Z"/>
    <path fill="#101f36" d="M84 41H126L119 63H92Z"/>
    <circle cx="105" cy="53" r="5" fill="#ff783b"/>
    <path d="M47 119L65 101L62 90L83 84L95 70M62 90L42 87M65 101L89 105L112 96" fill="none" stroke="white" strokeWidth="2"/>
<rect x="166" y="11" width="112" height="138" rx="12" fill="#101f36" stroke="#6588a7" strokeWidth="2"/>
    <rect x="175" y="24" width="94" height="111" rx="5" fill="#fff"/>
    <path d="M175 24h94v26h-94Z" fill="#ff783b"/><g fill="#101f36" fontSize="12" fontWeight="700">
    <text x="186" y="42">Quote details</text>
    <text x="185" y="70">2022 SUV</text>
    <text x="185" y="92">Camera fitted</text>
    <text x="185" y="114">Photo added</text></g></svg>);
const bay = (<svg viewBox="0 0 300 160" role="img" aria-label="A replacement booked at a two-bay glass shop">
<rect width="300" height="160" fill="#24425e"/>
    <path fill="#b9d1e2" d="M22 50H274V139H22Z"/>
    <path fill="#eef5f8" d="M12 40H273L286 52H12Z"/>
    <path fill="#101f36" d="M32 70H138V140H32ZM148 70H264V140H148Z"/>
    <rect x="33" y="74" width="103" height="64" fill="#6588a7"/>
    <path d="M33 87H136M33 100H136M33 113H136M33 126H136" stroke="#24425e" strokeWidth="3"/>
    <rect x="41" y="20" width="82" height="28" fill="#101f36"/>
    <text x="51" y="39" fontSize="14" fontWeight="800" fill="#fff">{"/// GLASS"}</text>
<path d="M160 139V115L171 93Q205 86 239 93L251 115V139Z" fill="#eef5f8"/>
    <path d="M169 113L177 97H234L242 113Z" fill="#527493"/>
    <path d="M182 125H230M186 131H226" stroke="#24425e" strokeWidth="4"/>
    <path d="M162 119H178M232 119H249" stroke="#ff783b" strokeWidth="6"/>
    <rect x="154" y="15" width="130" height="38" rx="5" fill="#ff783b"/>
    <text x="219" textAnchor="middle" y="39" fontSize="12" fontWeight="800" fill="#101f36">Tue 9 AM · Booked</text></svg>);

const local = (
  <svg viewBox="0 0 300 160" role="img" aria-label="A glass shop and two nearby service areas connected by a road">
    <path fill="#24425e" d="M0 0h300v160H0z"/>
    <path fill="#355576" d="M0 95L66 32l26 22L153 5l65 61 28-30 54 50v74H0Z"/>
    <path fill="#527493" d="M0 91l72-35 43 26 60-42 125 58v62H0Z"/>
    <path d="M0 131h115q11 0 11-11V95q0-12 13-12h161" fill="none" stroke="#101f36" strokeWidth="20"/>
    <path d="M0 131h115q11 0 11-11V95q0-12 13-12h161" fill="none" stroke="#ff783b" strokeWidth="3" strokeDasharray="7 4"/>
    <path fill="#dcecf6" d="M18 66h80v51H18Z"/>
    <path fill="#101f36" d="M25 80h30v37H25ZM61 80h30v37H61ZM26 46h62v22H26Z"/>
    <text x="35" y="61" fontSize="13" fill="white" fontWeight="800">GLASS</text>
    <path stroke="#85adc8" strokeWidth="4" d="M29 88h22m-22 8h22m13-8h22m-22 8h22"/>
    {[166,253].map((x,i)=><g key={x} transform={`translate(${x} ${i ? 105 : 25})`}>
      <path fill="#eef5f8" d="M0 18L16 3l16 15v22H0Z"/>
    <path fill="#101f36" d="M-4 17L16 0l20 17-3 4L16 7-1 21ZM13 25h8v15h-8Z"/>
    </g>)}
    <path fill="#ff783b" d="M224 80q-22-27-22-39a22 22 0 0 1 44 0q0 12-22 39Z"/>
    <circle cx="224" cy="41" r="9" fill="#101f36"/>
  </svg>
);

const listing = (
  <svg viewBox="0 0 300 160" role="img" aria-label="Illustrated directory page with a highlighted glass shop, services and contact details">
    <path fill="#24425e" d="M0 0h300v160H0z"/>
    <rect x="20" y="13" width="260" height="134" rx="6" fill="#eef5f8"/>
    <path fill="#101f36" d="M20 13h260v29H20Z"/>
    <text fill="#fff" fontWeight="700" fontSize="13" x="34" y="33">Auto glass shops nearby</text>
    <path fill="#85adc8" d="M33 54h74v80H33Z"/>
    <path fill="none" stroke="#eef5f8" strokeWidth="7" d="M33 82l74 32M58 54l29 80M33 123l74-63"/>
    <path fill="#ff783b" stroke="#101f36" strokeWidth="2" d="M70 114Q52 93 52 82a18 18 0 0 1 36 0Q88 93 70 114Z"/>
    <circle cx="70" cy="82" r="6" fill="#101f36"/>
    <g fill="#101f36" fontSize="12">
    <text x="118" y="68" fontSize="14" fontWeight="800">Example Glass</text>
    <text x="118" y="88">Mobile chip repair</text>
    <text x="118" y="106">Service area · Hours</text>
    <text x="118" y="127" fontWeight="700">Quote request →</text></g>
  </svg>
);

const check = (
  <svg viewBox="0 0 300 160" role="img" aria-label="Broken side window beside a three-point quote checklist">
    <path fill="#24425e" d="M0 0h300v160H0z" />
    <path fill="#85adc8" d="M0 70h23l40-47h135v137H0Z" />
    <path fill="#101f36" d="M24 82l43-51h68v51Z" />
    <path fill="#527493" d="M36 77l34-42h60v42Z" />
    <path stroke="#eef5f8" fill="none" strokeWidth="1.8" d="M76 35l16 19-31 18m31-18 15 23M92 54l23-19m-23 19 38 6m-57-7 14-4 12-3 8 11-13 9-11-7z" />
    <path stroke="#355576" fill="none" d="M25 83v58h111V20" />
    <path stroke="#101f36" strokeWidth="5" d="M96 97h29" />
    <rect x="149" y="19" width="132" height="125" rx="6" fill="#eef5f8" />
    <path fill="#ff783b" d="M183 13h64v18h-64Z" />
    {["Photo", "Vehicle", "ZIP code"].map((v,i)=><g key={v} transform={`translate(164 ${51+i*32})`}>
      <path stroke="#a44012" strokeWidth="3" fill="none" d="M0 0l5 6L16-6" />
      <text x="24" y="5" fontSize="14" fontWeight="700" fill="#101f36">{v}</text>
    </g>)}
  </svg>
);

const tools = (
  <svg viewBox="0 0 300 160" role="img" aria-label="Worked example of $600 in ads divided by six booked jobs">
    <path fill="#24425e" d="M0 0h300v160H0z" />
    <rect x="21" y="12" width="102" height="135" rx="9" fill="#eef5f8" />
    <rect x="30" y="23" width="84" height="32" rx="3" fill="#101f36" />
    <text x="103" y="46" textAnchor="end" fontSize="19" fill="white">$100</text>
    {Array.from({length:12},(_,i)=>
    <rect key={i} x={31+(i%3)*29} y={64+Math.floor(i/3)*19} width="23" height="14" rx="3" fill={i===11?"#ff783b":"#527493"}/>)}
    <g fontSize="14" fill="white">
    <text x="146" y="42">$600 in ads</text>
    <text x="146" y="66">6 bookings</text>
      <path d="M146 80h126" stroke="#85adc8" />
      <text x="146" y="108" fontSize="25" fontWeight="800" fill="#ff965e">$100</text>
    <text x="146" y="128">per booked job</text>
    </g>
  </svg>
);

const ai = (
  <svg viewBox="0 0 300 160" role="img" aria-label="A driver asks about mobile chip repair and gets an incomplete answer">
    <path fill="#24425e" d="M0 0h300v160H0z" />
    <path fill="#eef5f8" d="M18 17h224v45H55L38 75V62H18Z" />
    <text x="31" y="45" fill="#101f36" fontSize="14" fontWeight="700">Do they offer mobile repair?</text>
    <path fill="#101f36" d="M72 82h210v47h-20v15l-18-15H72Z" />
    <text x="87" y="111" fill="white" fontSize="14" fontWeight="600">I only see in-shop service.</text>
    <circle cx="39" cy="106" r="16" fill="#ff783b" />
    <text x="39" y="113" textAnchor="middle" fill="#101f36" fontSize="21" fontWeight="800">?</text>
  </svg>
);

const walkthrough = (
  <svg viewBox="0 0 300 160" role="img" aria-label="Directory path from city page to shop profile to contact">
    <path fill="#24425e" d="M0 0h300v160H0z" />
    <path fill="#355576" d="M0 102V53h27V25h38v48h43V42h57v26h18V35h62v34h35V24h20v104H0Z" />
    <path stroke="#85adc8" strokeWidth="5" strokeDasharray="6 6" d="M33 38h24m-24 13h24M190 46h50m-50 12h50" />
    <path stroke="#ff783b" strokeWidth="3" d="M44 94H257" />
    {["City", "Shop", "Contact"].map((v,i)=><g key={v} transform={`translate(${45+105*i} 94)`}>
      <circle r="22" fill="#ff783b"/>
    <text textAnchor="middle" y="7" fill="#101f36" fontSize="20" fontWeight="800">{i+1}</text>
      <text textAnchor="middle" y="46" fontSize="15" fontWeight="700" fill="white">{v}</text>
    </g>)}
  </svg>
);

const examples = {
  "google-ads": [search, "Which search would you pay for?", "A local replacement request fits a shop that installs glass. A search for a DIY resin kit can spend the same budget without a job to quote."],
  "local-seo": [local, "One shop, two service areas", "Your mobile team can fix chips across town. A replacement with calibration may need a bay. Explain the difference on the page for each area."],
  "web-design": [quote, "Before your team calls back", "A photo shows the damage. Vehicle details help you check parts. A ZIP code tells you whether the driver is on your route."],
  directory: [listing, "What the driver compares", "Check your hours, services and coverage. Claim your listing to manage your details. A Partner listing lets drivers request a quote."],
  walkthrough: [walkthrough, "From a city to a shop", "Choose a city, open a shop profile and look for a way to reach the shop. Follow the live example below without sending a request."],
  check: [check, "Could you quote this request?", "Check whether a driver can send a photo, describe the damage and reach your team from a phone."],
  tools: [tools, "What did the booking cost?", "The calculator compares spend with scheduled work. The seven-question check shows where a driver might give up."],
  ai: [ai, "“Can someone fix this chip at my office?”", "Suppose an AI answer only mentions in-shop service. Check whether your website and business listing both describe mobile repair and the towns you cover."],
} as const;

export function ShopExample({ kind }: { kind: keyof typeof examples }) {
  const [scene, title, caption] = examples[kind];
  return (
    <figure className={styles.example}>
      {scene}
      <figcaption>
        <span>Illustrative example</span>
        <strong>{title}</strong>
        {caption}
      </figcaption>
    </figure>
  );
}

export function JobScene({ stage }: { stage: string }) {
  return <div className={styles.scene}>{stage === "01" ? search : stage === "02" ? quote : bay}</div>;
}
