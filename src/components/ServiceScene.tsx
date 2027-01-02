import type { paths } from "@/lib/shop-paths";

type Service = (typeof paths)[number]["slug"];

export const stories = {
  "google-ads": {
    hook: "Spend your ad budget on jobs your crew can take.",
    question: "Windshield replacement near me",
    caption: "A local driver needs a new windshield. Your ad takes them straight to a replacement quote.",
    ask: "Which jobs would you buy more of?",
    next: "Bring your monthly budget and the number of open spots on your schedule. We’ll talk through what a booking can cost.",
    action: "Discuss my ad budget",
  },
  "local-seo": {
    hook: "Help drivers find you in the towns you actually serve.",
    question: "Mobile chip repair in my town",
    caption: "A driver across town can see which repairs you handle on the road and which require a shop visit.",
    ask: "Where could your van take another stop?",
    next: "Tell us which towns you visit and what you can fix on site. We’ll look at how drivers find those services.",
    action: "Discuss my service area",
  },
  "google-maps": {
    hook: "See where your shop drops off the map.",
    question: "Rock chip repair near work",
    caption: "The same driver can see different shops at home and at work. Compare repair and replacement on the sample map below.",
    ask: "Can drivers find you across town?",
    next: "Start with a free review of your Google Business Profile and local rankings. Tell us which neighborhoods you’d like to reach.",
    action: "Get my free Maps audit",
  },
  "web-design": {
    hook: "Make it easy to request a quote from the parking lot.",
    question: "Can I send a photo of the damage?",
    caption: "A driver can send the damage, vehicle and location from a phone while standing beside the car.",
    ask: "How many steps does a quote take?",
    next: "Show us your current site and tell us what your team needs to price a job. We’ll walk through the request on a phone.",
    action: "Discuss my website",
  },
  "ai-search": {
    hook: "Check what AI tells drivers about your shop.",
    question: "Can you fix this at my office?",
    caption: "A useful answer tells the driver when you can send a van and when you need the car in your bay.",
    ask: "Does AI describe your shop accurately?",
    next: "Check your shop for free. Bring one question drivers ask your team so we can compare the answer with what you actually offer.",
    action: "Check my AI visibility",
  },
  directory: {
    hook: "Give drivers comparing local shops a direct way to reach you.",
    question: "Auto glass shops in my city",
    caption: "A driver checks your city, reads the services on your profile and contacts your shop directly.",
    ask: "What does your city listing say?",
    next: "Check the hours, phone number and services a local driver sees. Ask us about a Partner listing if you want quote requests through your profile.",
    action: "Discuss my listing",
  },
} as const;

function Shop() {
  return <g>
    <path fill="#6588a7" d="M0 0h270l50 28v148H0z"/>
    <path fill="#d9eaf3" d="M0 0h269v176H0z"/>
    <path fill="#eef5f8" d="M-8-7h282l54 29h-50z"/>
    <path fill="#172d48" d="M-8-7h286V9H-8zM15 48h92v128H15zm105 0h136v128H120z"/>
    <path fill="#527493" d="M21 55h80v73H21zm0 80h80v40H21z"/>
    <path fill="#85adc8" d="M21 55h30l-30 47zm0 62 40-62h11l-47 73h-4z"/>
    <path fill="#172d48" d="M58 54h5v76h-5z"/>
    <path fill="#85adc8" d="M126 54h124v36H126z"/>
    <path stroke="#527493" strokeWidth="3" d="M126 65h124m-124 12h124"/>
    <path fill="var(--color-action)" d="M0 19h269v6H0z"/>
    <path fill="#101f36" d="M34-40h196V4H34z"/>
    <path fill="var(--color-action)" d="M49-7l12-23h8L57-7zm15 0 12-23h8L72-7zm15 0 12-23h8L87-7z"/>
    <text x="112" y="-8" fontSize="28" letterSpacing="3" fontWeight="900" fill="white">GLASS</text>
    <path fill="#b9d1e2" d="M140 175v-38l12-25q34-7 71 0l13 25v38z"/>
    <path fill="#527493" d="M149 136l9-20h60l9 20z"/>
    <path stroke="#101f36" strokeWidth="6" d="M166 151h43m-40 9h37"/>
    <path stroke="var(--color-action)" strokeWidth="7" d="M143 147h17m55 0h18"/>
  </g>;
}

function Van() {
  return <g>
    <ellipse cx="141" cy="114" rx="147" ry="10" fill="#0b182c"/>
    <path fill="#eef5f8" d="M0 94V16Q0 3 16 3h179q11 0 19 9l34 40 29 9q10 3 10 15v22H0Z"/>
    <path fill="#172d48" d="M158 13h39l6 4 31 37h-76z"/>
    <path fill="#85adc8" d="M164 18h30v30h-30zm37 7 20 23h-20z"/>
    <path fill="var(--color-action)" d="M0 67h106l41-57v23l-32 46H0zm126 12 13-18h143v9H145l-7 9z"/>
    <path fill="#101f36" d="M-3 87h294v13H-3zM21 22h70l9 29H11z"/>
    <path fill="#b9d1e2" d="M26 27h60l6 19H19z"/>
    <path stroke="white" strokeWidth="4" d="M41 29l-9 15m20-15-9 15"/>
    {[51,229].map(x=><g key={x}><circle cx={x} cy="94" r="24" fill="#0b182c"/><circle cx={x} cy="94" r="13" fill="#b9d1e2"/><circle cx={x} cy="94" r="6" fill="#527493"/></g>)}
  </g>;
}

function Pin({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path fill="var(--color-action)" d="M0 0Q-29-32-29-49a29 29 0 1 1 58 0Q29-32 0 0"/>
    <circle cy="-49" r="12" fill="#101f36"/>
  </g>;
}

export function ServiceScene({ kind }: { kind: Service }) {
  const map = kind === "google-maps";
  const mobile = kind === "local-seo" || kind === "ai-search";
  const phone = kind === "web-design" || kind === "directory";
  return (
    <figure className="service-scene">
      <div className="service-query">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <circle cx="10" cy="10" r="7"/><path d="M15 15l7 7"/>
        </svg>
        {stories[kind].question}
      </div>
      <svg aria-hidden="true" viewBox="0 0 600 330" className="w-full">
        <path fill="#294363" d="M0 0h600v330H0z"/>
        <circle fill="#ffad79" cx={mobile ? 365 : 466} cy="97" r="62"/>
        <path fill="#426582" d="M0 120l85-64 86 42 90-74 117 86 63-27 55 31 104-53v200H0z"/>
        <path fill="#6588a7" d="M0 95l105 34 114-47 142 73 121-45 118 32v110H0z"/>
        {[0,78,167,250,335,428,504,568].map((x,i)=><g key={x} transform={`translate(${x} ${[97,125,112,138,89,128,119,80][i]})`}>
          <path fill="#355576" d="M0 0h68v160H0zM8-12h38V0H8z"/>
          <path stroke="#85adc8" strokeWidth="6" strokeDasharray="8 7" d="M7 14h54M7 30h54M7 46h54"/>
        </g>)}
        <path fill="#172d48" d="M0 222h600v110H0z"/>
        <path stroke="#85adc8" strokeWidth="5" strokeDasharray="46 26" d="M0 309h600"/>
        {map ? <>
          <path fill="#426582" d="M0 140h600v156H0z"/>
          <path stroke="#172d48" strokeWidth="21" fill="none" d="M0 260h600M0 174h600M89 140L24 296M270 140l36 156M475 140l64 156"/>
          <path stroke="#ffab7d" strokeWidth="5" strokeDasharray="10 6" fill="none" d="M74 174h205l19 86h226"/>
          <g transform="translate(174 69) scale(.58)"><Shop/></g><Pin x={74} y={174}/><Pin x={524} y={260}/>
        </> : <>
          <g transform={mobile ? "translate(28 108) scale(.68)" : phone ? "translate(24 81) scale(.94)" : "translate(24 75)"}><Shop/></g>
          {mobile && <Pin x={490} y={157}/>}
          {!phone && <g transform={mobile ? "translate(169 145) scale(1.25)" : "translate(293 170) scale(.96)"}><Van/></g>}
          {kind === "ai-search" && <g transform="translate(147 12)">
            <path fill="white" d="M0 0h270v51H99L84 66V51H0z"/>
            <text x="17" y="33" fontSize="22" fontWeight="800" fill="#101f36">Mobile repair available</text>
          </g>}
          {kind === "google-ads" && <g transform="translate(352 28)">
            <path fill="#fff" d="M0 0h220v92h-80l-19 19V92H0z"/>
            <text x="16" y="29" fill="#a63e0b" fontWeight="800" fontSize="18">Sponsored</text>
            <text x="16" y="62" fill="#101f36" fontWeight="800" fontSize="22">Get a quote</text>
            <path fill="#ff783b" stroke="#101f36" strokeWidth="4" d="M160 49l46 23-19 4 10 19-12 6-10-20-14 13z"/>
          </g>}
          {phone && <g transform="translate(365 12)">
            <rect width="192" height="295" rx="25" fill="#0b182c" stroke="#85adc8" strokeWidth="4"/>
            <rect x="10" y="12" width="172" height="271" rx="17" fill="#eef5f8"/>
            <path stroke="#101f36" strokeWidth="8" strokeLinecap="round" d="M77 23h38"/>
            {kind === "web-design" ? <>
              <path fill="#85adc8" stroke="#294363" strokeWidth="5" d="M30 128l18-65q50-9 96 0l17 65q-62-8-131 0z"/>
              <path stroke="#fff" strokeWidth="4" fill="none" d="M80 122l13-20-5-10 14-6 8-24M88 92L63 89m30 13 21 7 12-5"/>
            </> : <><Pin x={96} y={130}/></>}
            <text x="96" y="163" textAnchor="middle" fill="#101f36" fontSize="20" fontWeight="800">{kind === "directory" ? "Glass shop" : "Photo added"}</text>
            <path stroke="#85adc8" strokeWidth="7" d="M37 182h118m-118 17h78"/>
            <rect x="26" y="223" width="140" height="40" rx="6" fill="var(--color-action)"/>
            <text x="96" y="249" textAnchor="middle" fontSize="18" fill="#101f36" fontWeight="800">{kind === "directory" ? "Call shop" : "Get quote"}</text>
          </g>}
        </>}
      </svg>
      <figcaption><span>Driver example</span>{stories[kind].caption}</figcaption>
    </figure>
  );
}
