import { IconSearch, IconMessage } from "./Icons";

const scenarios = {
  "google-ads": {
    question: "Which search is worth paying for?",
    choices: [
      ["Replacement", "Windshield replacement near work", "A job to quote", "The driver wants an installer. Show a replacement page that asks for the vehicle, ZIP code and camera details."],
      ["DIY kit", "Windshield repair resin kit", "A parts shopper", "If your crew only installs glass, review this search for exclusion before paying for more clicks like it."],
    ],
  },
  "local-seo": {
    question: "Where can the driver get help?",
    choices: [
      ["Chip repair", "Can you fix a chip at my office?", "Send the van", "If your crew visits the business park on Tuesdays, put that on the service page. Let the driver check their ZIP code."],
      ["Calibration", "Can you calibrate in the parking lot?", "Explain the bay visit", "If this vehicle needs a controlled setup, explain where to bring it and how to arrange both parts of the job."],
    ],
  },
  "web-design": {
    question: "Could your team price this request?",
    choices: [
      ["Basic form", "My passenger window broke. Call me.", "A callback just to get started", "Your team still needs the vehicle, which window broke and where the car is parked."],
      ["Quote form", "2022 RAV4 · front passenger door · 85201 · photo attached", "Start checking the part", "Your team can check coverage and narrow down the glass before calling to confirm the exact fit and price."],
    ],
  },
  directory: {
    question: "Which listing earns the call?",
    choices: [
      ["Old listing", "Auto glass · Call for hours", "The driver has to guess", "Can the crew come out today? Is the phone number current? A driver comparing shops may keep looking."],
      ["Updated listing", "Mobile chip repair · Mesa · Mon–Fri, 8–5", "A clear next step", "The driver knows the service, area and hours before calling. The shop can confirm the appointment directly."],
    ],
  },
  "ai-search": {
    question: "Does the answer match your route?",
    choices: [
      ["Incomplete", "Visit the shop for chip repair.", "The mobile option is missing", "Check the pages the answer cites. Do they mention your Thursday visits to the office park?"],
      ["Accurate", "The van serves the office park on Thursdays. Call to confirm.", "The driver knows when to call", "This example matches the dispatcher’s schedule. Repeat the question later to see whether the answer stays accurate."],
    ],
  },
};

export function DriverExample({ kind }: { kind: keyof typeof scenarios }) {
  const { question, choices } = scenarios[kind];
  const Icon = kind === "google-ads" ? IconSearch : IconMessage;
  return (
    <div className="driver-example">
      <div className="sg-label">Illustrative example</div>
      <fieldset>
        <legend>{question}</legend>
        <div className="driver-choices">
          {choices.map(([label], i) => (
            <label key={label}>
              <input className="sr-only" name="scenario" type="radio" value={i} defaultChecked={i === 0} />
              {label}
            </label>
          ))}
        </div>
        <div aria-live="polite">
          {choices.map(([label, query, title, explanation]) => (
            <div key={label} className="driver-result">
              <div><Icon className="h-5 w-5 shrink-0" aria-hidden="true" />{query}</div>
              <h3>{title}</h3>
              <p>{explanation}</p>
            </div>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
