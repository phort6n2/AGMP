import { frameworkStages } from "@/lib/framework";
import styles from "./StageJourney.module.css";

const scenes = {
  Invisible: (
    <>
      <path fill="#294363" d="M0 89h26V55h33v19h16V42h24v65H0zM167 57h40v15h19V38h27v71h-86z" />
      <path stroke="#6588a7" strokeWidth="4" strokeDasharray="4 5" d="M31 64h25m-25 10h25m25-22h14m-14 10h14m138-13h17m-17 10h17" />
      <path fill="#527493" d="M0 96h39v26H0zm196-6h64v32h-64z" />
      <path fill="#b9d1e2" d="M47 69h147v54H47z" />
      <path fill="#6588a7" d="M194 69l20 12v42h-20z" />
      <path fill="#eef5f8" d="M40 62h156l19 12H40z" />
      <path fill="#172d48" d="M54 85h54v38H54zm61 0h70v38h-70z" />
      <path stroke="#527493" strokeWidth="3" d="M116 91h68m-68 7h68m-68 7h68m-68 7h68" />
      <path fill="#426582" d="M57 88h48v30H57z" />
      <path stroke="#b9d1e2" strokeWidth="3" d="M78 86v36m-23-21h52" />
      <path fill="#85adc8" d="M58 100l9-12h8l-9 12zm23 17l21-29h3v9l-15 20z" />
      <path fill="#172d48" d="M67 42h100v20H67z" />
      <path fill="var(--color-action)" d="M77 57l5-11h4l-5 11zm7 0l5-11h4l-5 11zm7 0l5-11h4l-5 11z" />
      <text x="105" y="56" fill="white" fontSize="11" fontWeight="800" letterSpacing="1">GLASS</text>
      <path fill="none" stroke="#172d48" strokeWidth="3" d="M27 25v98m-9-94h18M231 25v98m-8-94h16" />
      <path fill="none" stroke="#6588a7" strokeWidth="1.5" d="M0 23l27 6q102 18 204 0l29-6" />
    </>
  ),
  Visible: (
    <>
      <g transform="translate(15 24) skewX(-18)">
        <path fill="#365578" d="M34 10h198v90H34z" />
        <path fill="none" stroke="#799ab6" strokeWidth="5" d="M35 36h196M35 75h196M74 10v90m50-90v90m67-90v90" />
        <path fill="none" stroke="#bccfdf" strokeWidth="9" d="M35 72h63q12 0 12-12V50q0-13 12-13h110" />
        <path fill="none" stroke="var(--color-action)" strokeWidth="4" d="M35 72h63q12 0 12-12V50q0-13 12-13h110" />
        <path fill="#192f49" d="M40 16h26v12H40zm93 34h49v15h-49zm0 32h49v12h-49zm67-66h25v12h-25z" />
      </g>
      <g transform="translate(0 10)">
      <ellipse cx="129" cy="93" rx="29" ry="7" fill="#10243a" />
      <path fill="var(--color-action)" d="M129 93C119 77 92 55 92 34a37 37 0 0174 0c0 21-27 43-37 59z" />
      <path fill="#ffac81" d="M96 32a33 33 0 0133-31q-26 8-33 31z" />
      <circle cx="129" cy="34" r="19" fill="#10243a" />
      <path fill="#eef5f8" d="M114 29q15-5 30 0l-4 12q-11-3-22 0z" />
      <path fill="#85adc8" d="M117 30q12-4 24 0l-3 8q-9-3-18 0z" />
      <path stroke="#fff" strokeWidth="2" d="M126 29l-5 7m10-7l-5 7" />
      </g>
    </>
  ),
  Growing: (
    <>
      <path fill="#294363" d="M0 93V58h43v12h23V41h46v52h20V60h46V48h55v24h27v38H0z" />
      <path stroke="#527493" strokeWidth="6" strokeDasharray="5 6" d="M7 69h30m37-17h33m78 7h42m-42 12h42" />
      <path fill="#6588a7" d="M56 42h114v5H56zm16-7h81v5H72zM80 39h6v5h-6zm52 0h6v5h-6z" />
      <path fill="#b9d1e2" d="M79 22q30-5 60 0l-5 13H84z" />
      <path fill="#85adc8" d="M84 24q25-4 50 0l-3 9H87z" />
      <path fill="#eef5f8" d="M25 57q0-11 12-11h118q13 0 20 9l22 26 30 9q7 2 7 11v16H25z" />
      <path fill="#b9d1e2" d="M25 96h207v21H25z" />
      <path fill="#172d48" d="M157 58h15l19 24h-34zm40 25l-20-27 6 2 19 25z" />
      <path fill="#85adc8" d="M161 61h10l15 19h-25z" />
      <path fill="#eef5f8" d="M164 61h6l-9 12v-7zm10 5l3 4-8 10h-6z" />
      <path fill="none" stroke="#6588a7" strokeWidth="1.5" d="M150 49v66m44-30v29m-49-62H43v42h102zm-89 0v42" />
      <path fill="#172d48" d="M23 107h214v10H23zm144-18h9v3h-9zm16-11h9v6h-9z" />
      <path fill="var(--color-action)" d="M25 94h128l-6 10H25zm201 1h8v7h-8zM23 80h6v15h-6z" />
      <path fill="#294363" d="M76 63q24-7 48 0l-6 19q-18-4-36 0z" />
      <path fill="#85adc8" d="M80 65q20-5 40 0l-5 14q-15-4-30 0z" />
      <path stroke="#fff" strokeWidth="3" d="M95 64l-8 11m15-12l-8 11" />
      {[60, 201].map(x => (
        <g key={x} transform={`translate(${x} 111)`}>
          <circle r="18" fill="#0b182c" />
          <circle r="11" fill="#6588a7" />
          <circle r="7" fill="#b9d1e2" />
          <circle r="3" fill="#294363" />
        </g>
      ))}
    </>
  ),
  Dominant: (
    <>
      <path fill="#527493" d="M0 52h260v71H0z" />
      <path fill="#b9d1e2" d="M11 35h249v88H11z" />
      <path fill="#eef5f8" d="M6 28h254v8H6z" />
      <path fill="#172d48" d="M23 52h103v71H23zm115 0h103v71H138z" />
      <path fill="#294363" d="M23 52h103l-18 16H42zm115 0h103l-18 16h-66z" />
      <path stroke="white" strokeWidth="3" d="M46 60h57m60 0h55" />
      <path stroke="var(--color-action)" strokeWidth="5" d="M23 48h103m12 0h103" />
      <path fill="#6588a7" d="M33 119V77h5v42zm78 0V77h5v42zm38 0V77h5v42zm78 0V77h5v42z" />
      {[74, 189].map((x, i) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path fill="#0b182c" d="M-36 99h72v26H-36z" />
          <path fill={i ? "#85adc8" : "#eef5f8"} d="M-38 94l11-7 6-13q21-6 42 0l6 13 11 7v21h-76z" />
          <path fill="#294363" d="M-23 87l5-11q18-5 36 0l5 11z" />
          <path fill="#85adc8" d="M-16 77l12-2-8 11h-10zm16-2h5l-8 11h-5z" />
          <path stroke="#0b182c" strokeWidth="2" d="M-19 86l17-3m20 3L2 83" />
          <path fill="#0b182c" d="M-17 99h34v11h-34z" />
          <path stroke="#6588a7" strokeWidth="2" d="M-14 102h28m-28 4h28" />
          <path fill="white" d="M-35 97h14v6h-14zm56 0h14v6H21z" />
          <path fill="var(--color-action)" d="M-35 105h6v3h-6zm64 0h6v3h-6z" />
        </g>
      ))}
      <path fill="#172d48" d="M92 9h81v19H92z" />
      <path fill="var(--color-action)" d="M103 24l6-12h4l-6 12zm8 0l6-12h4l-6 12zm8 0l6-12h4l-6 12z" />
      <path fill="#eef5f8" d="M135 14h29v3h-29zm0 6h23v3h-23z" />
    </>
  ),
};

export function StageJourney() {
  return (
    <nav className={styles.journey} aria-label="Framework stages">
      <div className={styles.axis}>
        <span>Referral-dependent</span>
        <span>Broader, measured demand</span>
      </div>
      <ol className={styles.route}>
        {frameworkStages.map((stage) => (
          <li key={stage.n}>
            <a href={"#" + stage.name.toLowerCase()} className={styles.stop}>
              <svg viewBox="0 0 260 144" aria-hidden="true" className={styles.scene}>
                <path fill="#192f49" d="M0 88l43-25 31 13 41-24 48 30 32-17 65 23v41H0z" />
                <path fill="#233e5b" d="M0 119h260v25H0z" />
                <path fill="#101f36" d="M0 128h260v16H0z" />
                {scenes[stage.name as keyof typeof scenes]}
                <path stroke="#6588a7" strokeWidth="2" strokeDasharray="20 13" d="M0 136h260" />
              </svg>
              <span className={styles.number}>{stage.n}</span>
              <div className={styles.copy}>
                <h3>{stage.name} <span aria-hidden="true">→</span></h3>
                <p>{stage.headline}</p>
              </div>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
