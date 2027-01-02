# Measuring shop inquiries

Use Clarity sessions to compare intent by landing page and campaign. Exclude
`traffic_type=owner_test` for visits tagged with both `utm_source=agmp_qa` and
`utm_medium=test` on first touch. This is a reporting label only. It does not
suppress a real audit, change the lead record or disable provider emails.
Exclude known historical test campaigns separately. Visits with blocked
storage or analytics can be missing from these comparisons.

| Question | Signal | Limit |
| --- | --- | --- |
| Did a visitor start an audit? | `audit_started`, split by `maps_audit_started` and `ai_audit_started` | First input per widget mount. Focus and page loads do not qualify. |
| Did the widget confirm submission? | `audit_submitted`, split by `maps_audit_submitted` and `ai_audit_submitted` | A browser callback cannot confirm inbox delivery. |
| Did a visitor ask about a consultation? | `consultation_link`, then `consultation_email_draft` or `consultation_text_draft` | These clicks cannot establish that a message was sent or a time booked. |
| Did a visitor use another contact path? | `call_tap`, `text_tap`, `email_tap` | A consultation text also counts as a text tap. Do not add counts together. |

For each widget, compare distinct closed sessions with a start to the subset
that later submitted that same widget. Divide the difference by starting
sessions to estimate drop-off. Leave the rate blank when there are no starts.
Review non-completing sessions for loading issues or alternate contact paths.
The two AI placements share a widget, so filter on the visited service page.

Report qualified shops and bookings separately using verified contact
outcomes. Keep website activity separate from contact records until the two
systems provide the same submission identifier. Never match by time alone.
Notification delivery, emailed report views and qualification each require
their own evidence. No form values are read by the new event listeners.
