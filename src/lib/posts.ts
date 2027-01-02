export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  image?: string;
  category: string;
  date: string;
  updated?: string;
  readingTime: string;
  /** Contextual internal link to the most relevant service page. */
  relatedService?: { slug: string; anchor: string };
  /** Contextual internal link to a non-service page (e.g. the framework). */
  relatedGuide?: { href: string; anchor: string };
  /** Body as an array of blocks for simple, safe rendering. */
  body: Block[];
};

export type Block =
  | { type: "source"; href: string; text: string }
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "quote"; text: string };

export const posts: Post[] = [
  {
    "slug": "auto-glass-missed-call-audit",
    "title": "Ten missed calls at your auto glass shop. How many jobs did you lose?",
    "excerpt": "A ten-minute call review can separate repeat callers, status checks and real quote requests that slipped through.",
    "category": "Shop reporting",
    "relatedService": {
      "slug": "google-ads",
      "anchor": "See how we track calls from Google Ads"
    },
    "body": [
      {
        "type": "p",
        "text": "The phone rings while you’re helping a customer at the counter. It rings again while you’re looking up a piece of glass. By closing time, the phone system shows ten missed calls. Your first instinct might be to add another person to the front desk or cut back on ads. Before you do either, spend ten minutes finding out what happened to those calls."
      },
      {
        "type": "h2",
        "text": "Work through one day of calls"
      },
      {
        "type": "p",
        "text": "Here’s a fictional example. A shop sees ten missed calls on Tuesday. Three are repeat attempts by people already on the list. That leaves seven callers. Two are checking on vehicles the shop already has. The remaining five want quotes."
      },
      {
        "type": "p",
        "text": "Three drivers book after a callback. A fourth driver’s voicemail requests mobile service outside the shop’s territory. The last driver asked about a broken passenger window and never got a callback."
      },
      {
        "type": "p",
        "text": "That leaves one unanswered sales opportunity. You still don’t know whether the driver would have booked. Counting ten lost jobs would send you looking for a much bigger problem than the one the call log actually shows."
      },
      {
        "type": "h2",
        "text": "Build a list the front desk can use"
      },
      {
        "type": "p",
        "text": "Start with yesterday’s missed calls. Match each one to a customer conversation or work order in the system you already use. A phone number is a useful starting point. Check before combining records, especially when a household or a fleet has more than one vehicle."
      },
      {
        "type": "ul",
        "items": [
          "What did the caller need? Separate new quotes, existing jobs, suppliers and unknowns.",
          "Could you do the work? Note the service, area and timing that ruled a job in or out.",
          "What happened next? Use booked, waiting on the shop, waiting on the driver, declined or unknown.",
          "Who owns the next step, and when is it due? Give each open quote one person and one time."
        ]
      },
      {
        "type": "p",
        "text": "Keep unanswered calls with no message in the unknown group. If the person later fills out a form, connect the two inquiries before you count another lead."
      },
      {
        "type": "h2",
        "text": "Give the callback a specific purpose"
      },
      {
        "type": "p",
        "text": "For that passenger window, the next conversation might start like this."
      },
      {
        "type": "quote",
        "text": "Hi, this is Alex from the glass shop. I’m returning your call about the broken passenger window. Is it the glass that rolls down, or the smaller fixed piece behind it?"
      },
      {
        "type": "p",
        "text": "That gives the driver an easy question to answer. Once you have the vehicle details, explain what you’ll check and when you’ll call back. Only offer a time you can keep."
      },
      {
        "type": "h2",
        "text": "Check the handoff before closing"
      },
      {
        "type": "p",
        "text": "Have one person open the list before the last shift leaves. If a quote is waiting on a parts supplier, assign the supplier follow-up and the customer update separately. Otherwise, everyone can do their part and the driver can still go all evening without hearing from you."
      },
      {
        "type": "p",
        "text": "At the end of the week, count eligible quote requests still waiting on the shop. If most land during lunch, try staggered phone coverage for a week. If they pile up during parts lookups, change who owns the return call. Run the same review again to see whether the change helped."
      }
    ],
    "readingTime": "3 min read",
    "date": "2027-01-02"
  },
  {
    "slug": "car-door-glass-quote-page",
    "title": "What to put on a car door glass quote page after a break-in",
    "excerpt": "Help drivers identify the broken window, understand what the shop needs and request a quote without guessing at part names.",
    "category": "Web Design",
    "relatedService": {
      "slug": "web-design",
      "anchor": "Explore auto glass website design"
    },
    "body": [
      {
        "type": "p",
        "text": "A driver walks out to a parking lot and finds broken glass on the rear seat. They search for a shop on their phone. The first page asks whether the windshield has a chip or a crack."
      },
      {
        "type": "p",
        "text": "Try that search for your own shop. If the driver has to back out of a windshield form to explain what happened, start your redesign with the first screen."
      },
      {
        "type": "h2",
        "text": "Let the driver point to the window"
      },
      {
        "type": "p",
        "text": "Use a simple side view of a car with separate choices for front door glass, rear door glass and the small fixed side window. Include a choice for “I’m not sure.” Some vehicles have more than one small fixed pane. Let the person who checks the part make the final identification."
      },
      {
        "type": "p",
        "text": "Ask which side is damaged. In a U.S. shop, “driver side” and “passenger side” are usually easier to answer than left and right. If your shop works on right-hand-drive vehicles, confirm the actual side during the call."
      },
      {
        "type": "h2",
        "text": "Give the page a headline the front desk can stand behind"
      },
      {
        "type": "quote",
        "text": "Broken side window? Tell us which window broke and where the vehicle is. We’ll check the part and explain your appointment options."
      },
      {
        "type": "p",
        "text": "Use that wording only if it matches your process. If the shop only handles door glass in the bay, say so before asking for a mobile service address. If you need to check stock, put that information beside the quote button."
      },
      {
        "type": "h2",
        "text": "Keep the first request short"
      },
      {
        "type": "ul",
        "items": [
          "Year, make and model, with a way to continue if the exact trim is unknown.",
          "Damaged window and side, including an option to describe it in plain language.",
          "Service ZIP code if it affects availability.",
          "A contact method the shop actually monitors."
        ]
      },
      {
        "type": "p",
        "text": "A useful button label is “Request a side window quote.” Save the part number, tint questions and any additional vehicle identification for the follow-up. A driver shouldn’t need to know the difference between a vent and a quarter window to reach the counter."
      },
      {
        "type": "h2",
        "text": "Answer the questions that come up on the phone"
      },
      {
        "type": "p",
        "text": "Ask your office staff what the last few callers wanted to know. Does the estimate include removing loose glass from the door? Can the shop check a window that won’t move? When will someone confirm part availability? Answer only for work your team performs, and distinguish anything that needs a separate inspection."
      },
      {
        "type": "h2",
        "text": "Run a parking lot test"
      },
      {
        "type": "p",
        "text": "Open the page on a phone with one hand. Imagine the small fixed pane behind the rear door is broken. Can you describe that damage without choosing windshield replacement? Can you tell if you need to drive to the shop? Is it clear whether you’re requesting a quote or reserving an appointment?"
      },
      {
        "type": "p",
        "text": "Walk a second person through the same test without coaching them. The first question they ask out loud is a good candidate for your next edit."
      }
    ],
    "readingTime": "3 min read",
    "date": "2027-01-02"
  },
  {
    slug: "windshield-replacement-leads",
    title: "How to win windshield replacement jobs with ADAS questions",
    category: "Replacement marketing",
    date: "2027-01-01",
    readingTime: "2 min read",
    image: "/guide-replacement.svg",
    excerpt: "Show drivers who handles calibration, collect enough detail to quote and find out where replacement inquiries stall.",
    relatedService: { slug: "web-design", anchor: "See how we build replacement quote pages" },
    relatedGuide: { href: "/blog/auto-glass-ad-budget", anchor: "Set a budget for replacement jobs" },
    body: [
      { type: "p", text: "“Can you replace my windshield at work and handle the camera too?” A driver asking that question needs to know whether to arrange a ride, make two appointments or wait for a call. Answer that before asking for a phone number." },
      { type: "h2", text: "Give replacement searches their own destination" },
      { type: "p", text: "Open your ad on a planning screen and read its promise beside the first screen of the landing page. If the ad offers windshield replacement in town, the page should name that town, explain where installs happen and offer a replacement quote. A driver shouldn’t have to choose between chip repair, door glass and replacement a second time." },
      { type: "h2", text: "Describe how your shop handles calibration" },
      { type: "p", text: "Spell out advanced driver assistance systems (ADAS) once. Then use the words callers use, like “camera behind the mirror.” Say which work your shop handles and which work a partner handles. If you only accept calibration referrals from other shops, give those shops a separate contact path." },
      { type: "quote", text: "Example for a shop that coordinates with a partner — “Tell us the year, make and model. We’ll check what your vehicle needs and confirm where each part of the appointment takes place before you book.”" },
      { type: "h2", text: "Make the first reply useful" },
      { type: "ul", items: [
        "Ask for the vehicle, ZIP code and preferred way to reply. Let the driver say they’re unsure about the camera.",
        "Assign one person to check the glass options and coordinate availability with the partner.",
        "Reply with the proposed location, what the quote includes and what still needs confirmation. Offer a time once availability is clear."
      ] },
      { type: "h2", text: "Review the last ten replacement requests" },
      { type: "p", text: "Mark each request as outside your service, awaiting details, quoted, booked or completed. If three suitable drivers are waiting for a partner appointment, agree on a callback process before paying for more clicks. If the calls are mostly for repair kits, check the search terms and page headline first." },
    ],
  },
  {
    slug: "mobile-auto-glass-marketing",
    title: "Mobile auto glass marketing that keeps jobs closer together",
    category: "Local SEO",
    date: "2027-01-01",
    readingTime: "2 min read",
    image: "/guide-route.svg",
    excerpt: "Use travel time, job type and open route slots to decide which towns to advertise in and what to put on your service pages.",
    relatedService: { slug: "local-seo", anchor: "See how we plan local pages" },
    relatedGuide: { href: "/tools/shop-checkup", anchor: "Check your mobile quote process" },
    body: [
      { type: "p", text: "A repair ten miles away can be a good stop on Thursday and a poor one on Monday. Before adding another town to your marketing, check when the van will already be nearby." },
      { type: "h2", text: "Draw your service area from the last four weeks" },
      { type: "p", text: "Group completed stops by town, weekday and job type. Keep customer names and street addresses out of the worksheet. For each group, write down drive time between jobs, time on site and how often a trip ended without a completed job." },
      { type: "ul", items: [
        "Core towns have regular stops and room for another booking. Make the mobile quote option easy to find here.",
        "Route towns work on certain days. Explain when you visit and ask for a preferred day.",
        "For places you can’t serve by van, explain any in-shop option before the driver fills out a mobile request."
      ] },
      { type: "source", href: "https://support.google.com/business/answer/3038177?hl=en", text: "Check Google’s rules for service area businesses" },
      { type: "h2", text: "Show what a visit looks like" },
      { type: "quote", text: "Example — “Our van visits the industrial park on Thursdays. Send the ZIP code, vehicle and a photo of the damage. We’ll confirm whether we can do the work at your parking spot and offer a time.”" },
      { type: "p", text: "Publish a route day only if dispatch can honor it. Use one service area page when neighboring towns have the same offer. A separate town page earns its place when it explains a real difference such as visit days, parking access or where a driver can drop off the vehicle." },
      { type: "h2", text: "Compare the next stop with the next trip" },
      { type: "p", text: "Suppose a repair leaves $60 after materials and on-site labor. At an assumed $36 an hour for van and travel time, an extra 50 minutes costs $30. A ten-minute detour costs $6. That leaves $30 or $54 before advertising and overhead. Use extra travel time for the whole trip, including the return." },
    ],
  },
  {
    slug: "auto-glass-ad-budget",
    title: "How much should an auto glass shop spend on advertising?",
    category: "Google Ads",
    date: "2027-01-01",
    readingTime: "2 min read",
    image: "/guide-budget.svg",
    excerpt: "Work backward from completed jobs to a cost per qualified lead your shop can afford. Include cancellations, fees and open slots.",
    relatedService: { slug: "google-ads", anchor: "See Google Ads management" },
    relatedGuide: { href: "/blog/measure-auto-glass-marketing", anchor: "Review your monthly results" },
    body: [
      { type: "p", text: "Start with the jobs you have room to finish. A shop with six open replacement slots and a full repair route needs a different budget from a shop trying to fill a second van." },
      { type: "h2", text: "Set a ceiling per completed job" },
      { type: "p", text: "Here’s a fictional replacement campaign. After glass, labor, travel and partner costs, each completed install leaves $220. The owner needs $140 for overhead and profit. That leaves up to $80 for all marketing costs per completed install." },
      { type: "h2", text: "Allow for cancellations and fees" },
      { type: "ul", items: [
        "Last month 20 unique, qualified drivers asked for quotes. Eight booked and six completed the work.",
        "Six completed installs at $80 each allow $480 in total marketing costs. Subtract $120 in example fees allocated to this campaign. The remaining media budget is $360.",
        "Divide $360 by 20 qualified leads for an $18 ad cost ceiling per qualified lead. Divide by eight bookings for $45 per booking, or by six completions for $60 per completed job."
      ] },
      { type: "p", text: "These are example limits, not market rates. If setup costs apply, allocate them over the months you expect to use the work. Keep repair and replacement figures separate. A form and a call about the same job count as one inquiry." },
      { type: "h2", text: "Decide what to change next" },
      { type: "p", text: "If you paid $360 and only four installs went ahead, the same $120 fee brings the total to $120 per completed job. Check why the other bookings fell through. A parts delay calls for a different fix than calls from outside your service area." },
      { type: "p", text: "Use leads from one month and follow them through to completion, even if the work happens later. Recheck several months before relying on a small sample. A spending ceiling tells you when to pause and review, without predicting how many calls a budget will buy." },
    ],
  },
  {
    slug: "measure-auto-glass-marketing",
    image: "/guide-report.svg",
    title: "How to measure auto glass marketing from search to booked job",
    category: "Shop reporting",
    date: "2026-12-22",
    updated: "2027-01-01",
    readingTime: "3 min read",
    excerpt: "A monthly review for shop owners. Separate visibility, inquiries and bookings so you know where to look when the schedule slows down.",
    relatedService: { slug: "google-ads", anchor: "Google Ads for auto glass shops" },
    relatedGuide: { href: "/tools/auto-glass-lead-calculator", anchor: "Calculate ad cost per booked job" },
    body: [
      { type: "p", text: "Your calendar has gaps next week. Before you buy more clicks, find the first place where this month looks different. Use two complete months and keep the service area and job type the same. Compare the same month last year too if storms or seasonal travel affect your business." },
      { type: "h2", text: "Start with one service and one town" },
      { type: "p", text: "Take windshield replacements in your busiest town. Write down the service page and the searches you expect a driver to use. Keep chip repairs in a separate row. One hailstorm can change the mix enough to hide a problem with your regular replacement work." },
      { type: "ul", items: [
        "Visibility — record impressions, clicks and average position for that page and those searches in Search Console. Compare map rankings from the same locations each time.",
        "Visits — count visits to the page in your website analytics. Search clicks and visits measure different steps, so keep both.",
        "Inquiries — count unique drivers asking for work you perform in your area. A call and form from the same person about the same job count once. Keep unanswered calls in a list to check.",
        "Bookings — count the inquiries that became appointments. Attach late bookings to the original inquiry month and give both months the same follow-up time.",
      ] },
      { type: "source", href: "https://support.google.com/business/answer/9918094?hl=en", text: "How Google counts Business Profile interactions" },
      { type: "h2", text: "Find the first number that changed" },
      { type: "p", text: "If visibility dropped, check the old page address and whether the new one can be found. If visits held steady but requests fell, try the phone and quote paths on a small screen. If requests held steady, check callback times and the reasons drivers declined." },
      { type: "h2", text: "Compare a real cost with a real outcome" },
      { type: "p", text: "Here’s a hypothetical month. Spending $2,400 for 60 qualified leads comes to $40 each. When 24 book, each booked job costs $100 in ads. A different campaign at $30 per lead and one booking per five leads costs $150 per booking. The cheaper lead can cost more to put on the calendar." },
      { type: "p", text: "Keep calls directly from ads separate from website visits. Use only ad spend and bookings you can tie to the same campaign. If you can’t identify the source, mark it unknown. With no bookings, leave cost per booking blank." },
      { type: "h2", text: "Choose one change to check next month" },
      { type: "p", text: "Write down what you changed, the date and the number you expect it to affect. For example, assign missed calls to one person per shift and check how many get a callback. Review completed jobs and costs separately before deciding whether to spend more." },
    ],
  },
  {
    slug: "rank-in-google-map-pack-auto-glass",
    image: "/guide-maps.svg",
    title: "How Auto Glass Shops Can Rank in the Google Map Pack",
    excerpt:
      "Check your Google Business Profile, ask for honest reviews and compare results where your drivers actually search.",
    category: "Local SEO",
    date: "2026-06-18",
    updated: "2027-01-01",
    readingTime: "3 min read",
    relatedService: { slug: "local-seo", anchor: "See what Local SEO includes" },
    body: [
      { type: "p", text: "Your shop might be easy to find from the front counter and hard to find from the industrial park. The Map Pack is the group of local results Google shows for some searches. Start with a service you want to book and check it from the places your customers are likely to search." },
      { type: "h2", text: "1. Check what a driver sees" },
      { type: "p", text: "Google considers how well the shop matches the search, how far away it is and how well known it is. Better information can help a customer choose you. It cannot move your bay closer to the driver." },
      { type: "source", href: "https://support.google.com/business/answer/7091?hl=en", text: "How Google determines local results" },
      { type: "ul", items: [
        "Choose the most specific category that describes your main business. List only services you actually perform or arrange.",
        "Check the phone, website and hours. Use photos of your real work and make it clear which jobs need a shop visit.",
        "If drivers visit a staffed storefront, check the address and map pin. If you only travel to customers and never serve them at your base, hide the address on your Google Business Profile and list your service area."
      ] },
      { type: "source", href: "https://support.google.com/business/answer/3038177?hl=en", text: "Google’s storefront and service area guidelines" },
      { type: "h2", text: "2. Ask for honest reviews after each job" },
      { type: "p", text: "Give every customer the same opportunity to review their experience, including anyone who raised a concern. Never use a satisfaction survey to decide who gets the review link. Leave out incentives and requests for a specific star rating." },
      { type: "quote", text: "Example for a receipt — “Thank you for choosing our shop. Would you share an honest review of your visit? Your feedback helps us improve.”" },
      { type: "source", href: "https://support.google.com/contributionpolicy/answer/7400114?hl=en", text: "Google Maps policy on reviews and fake engagement" },
      { type: "h2", text: "3. Explain where your van goes" },
      { type: "p", text: "List towns with the same offer together on your service area page. A separate page is useful when it answers a local question. If the van visits the industrial park on Thursdays, explain where it can park and how to reserve a stop. Confirm those details with dispatch first." },
      { type: "h2", text: "4. Follow the inquiry to the schedule" },
      { type: "p", text: "A tap on the call button does not tell you whether anyone answered. Review the inquiries your team can connect to the listing. Count each driver once per job, then check how many booked and how many completed the work. Keep unknown sources separate." },
      { type: "source", href: "https://support.google.com/business/answer/9918094?hl=en", text: "What Business Profile performance measures" },
    ],
  },
  {
    slug: "google-ads-mistakes-auto-glass-shops",
    image: "/guide-ads.svg",
    title: "5 Google Ads Mistakes Draining Your Auto Glass Budget",
    excerpt:
      "Use your search terms, calls and booking records to spot five ways an auto glass campaign can waste money.",
    category: "Google Ads",
    date: "2026-05-30",
    updated: "2027-01-01",
    readingTime: "2 min read",
    relatedService: { slug: "google-ads", anchor: "See how we manage Google Ads" },
    body: [
      {
        type: "p",
        text: "Start with your last full month of ad spend. Pull the search terms report, your call log and the shop calendar. Look for the first place a suitable driver falls out of the process.",
      },
      { type: "h2", text: "1. Bidding on broad, low-intent keywords" },
      {
        type: "p",
        text: "Check the search terms report for patterns. A driver searching for a replacement at work may be a good fit. Someone searching for manufacturing jobs probably wants employment. Review related searches before adding a negative keyword.",
      },
      { type: "source", href: "https://support.google.com/google-ads/answer/2472708?hl=en", text: "Google Ads guide to the search terms report" },
      { type: "h2", text: "2. Sending clicks to your homepage" },
      {
        type: "p",
        text: "If the ad promises a mobile chip repair, the landing page should explain where the van goes and how to get a quote. Compare qualified requests per visit before and after you change the page.",
      },
      { type: "h2", text: "3. No call tracking" },
      {
        type: "p",
        text: "Call tracking can connect some calls to an ad. Check each matched inquiry against your calendar. For example, if six drivers book and four bookings match the campaign, count four for that campaign. Keep the other two unassigned until you can verify the source.",
      },
      {
        type: "ul",
        items: [
          "Track calls and form fills, not just clicks.",
          "Measure cost-per-job, not cost-per-click.",
          "Shift budget toward the campaigns booking real work.",
        ],
      },
      { type: "source", href: "https://support.google.com/google-ads/answer/6100664?hl=en", text: "What Google Ads phone call conversions measure" },
      { type: "h2", text: "4. Ignoring geography and hours" },
      {
        type: "p",
        text: "Compare bookings by service area and time of inquiry. If overnight requests convert after a morning callback, include those bookings before cutting overnight spend. Check who follows up when the team is out on an install.",
      },
      { type: "h2", text: "5. Set-and-forget management" },
      {
        type: "p",
        text: "Weather and local road work can change demand. Compare completed work, open slots and cost per booking with the same period last year. A week of extra calls won’t help if the van is already full.",
      },
    ],
  },
  {
    slug: "auto-glass-website-that-books-jobs",
    image: "/guide-quote.svg",
    title: "What Makes an Auto Glass Website Actually Book Jobs",
    excerpt:
      "A good-looking website isn't the goal. A booked bay is. Here's what separates a site that converts drivers from an expensive online brochure.",
    category: "Web Design",
    date: "2026-05-12",
    updated: "2027-01-01",
    readingTime: "2 min read",
    relatedService: { slug: "web-design", anchor: "Explore auto glass web design" },
    body: [
      {
        type: "p",
        text: "Plenty of auto glass shops have a website. Far fewer have a website that consistently turns visitors into paying jobs. The difference isn't how it looks. It's how it's built to convert.",
      },
      { type: "h2", text: "Speed and mobile come first" },
      {
        type: "p",
        text: "Open the site on a phone over a mobile connection. Can you find the service area and request a quote while the photos load? Check how quickly the main content appears, whether the controls respond and whether the page shifts when you tap.",
      },
      { type: "source", href: "https://web.dev/articles/vitals", text: "Google’s guide to measuring page experience" },
      { type: "h2", text: "Make contacting you effortless" },
      {
        type: "ul",
        items: [
          "A tap-to-call button that's always visible.",
          "A short quote form that asks only what you need to book.",
          "Your service area and hours front and center.",
          "Clear pricing guidance or a 'free quote' promise to reduce hesitation.",
        ],
      },
      { type: "h2", text: "Earn trust in seconds" },
      {
        type: "p",
        text: "Drivers are choosing who to trust with their vehicle. Reviews, guarantees, insurance and OEM details, and photos of real work do the convincing for you.",
      },
      {
        type: "quote",
        text: "Try this with a teammate. Ask them to find out whether you replace a passenger window at their workplace. Watch where they hesitate.",
      },
      { type: "h2", text: "Built to grow" },
      {
        type: "p",
        text: "Give each service a clear destination. Link the relevant ad and service area pages to it. Track how many visitors request a quote and how many qualified requests become appointments.",
      },
    ],
  },
  {
    slug: "invisible-to-fully-booked-framework",
    image: "/guide-stages.svg",
    title: "From Invisible to Dominant: The 4 Stages of Auto Glass Growth",
    excerpt:
      "Use four stages to decide what to check next. Your shop may be easy to find for repairs and hard to find for replacements.",
    category: "Strategy",
    date: "2026-04-22",
    updated: "2027-01-01",
    readingTime: "2 min read",
    relatedService: { slug: "local-seo", anchor: "Explore Local SEO for auto glass shops" },
    relatedGuide: {
      href: "/framework",
      anchor: "Explore the full Auto Glass Marketing Framework",
    },
    body: [
      {
        type: "p",
        text: "Pick one job type and a town. Walk through the Auto Glass Marketing Framework™ for that combination. Then repeat it for a second service. The same shop can be at different stages for each.",
      },
      { type: "h2", text: "Stage 1: Invisible" },
      {
        type: "p",
        text: "No real online presence. You rely on referrals and repeat customers and hope the phone rings. It works until it doesn't. The goal here is simply to get found.",
      },
      { type: "h2", text: "Stage 2: Visible" },
      {
        type: "p",
        text: "You show up on Google Maps and search, but the pipeline is inconsistent. Some weeks are packed, others are quiet. The goal is to make lead flow predictable.",
      },
      { type: "h2", text: "Stage 3: Growing" },
      {
        type: "p",
        text: "Your team handles a steady flow of inquiries. Compare booked work with completed jobs, then check which services leave enough margin after travel and materials.",
      },
      { type: "h2", text: "Stage 4: Dominant" },
      {
        type: "p",
        text: "You have several reliable sources of work. Check whether you could still fill the schedule if one channel slowed down. Monitor response times as the team grows.",
      },
      {
        type: "quote",
        text: "You don't have to leap from invisible to dominant overnight. You just have to take the next step.",
      },
      {
        type: "p",
        text: "The free audit checks your Google Business Profile and Maps positions. To judge the next stage, compare those findings with your own qualified inquiries, booked appointments and completed jobs.",
      },
    ],
  },
];

export function getPost(slug: string) {
  return posts.find((p) => p.slug === slug);
}

export const postSlugs = posts.map((p) => p.slug);

export function formatDate(input: string) {
  // Date-only ISO strings parse as UTC. Display timestamps in UTC too.
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
