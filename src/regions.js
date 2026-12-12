// Score scales for the NC and Atlanta searches (0–100). The roles themselves
// live in cityTrackerRoles.js, inside the main tracker.
// Score = fit + hire odds + return-readiness (+ commute for Atlanta) + travel freedom + pay + COO path − penalty.
export const REGIONS = {
 "raleigh": {
  "label": "Raleigh-Durham",
  "home": "Cary (Prestonwood) / Triangle",
  "partLabels": [
   "Fit",
   "Hire odds",
   "Return-ready",
   "Travel freedom",
   "Pay",
   "COO path"
  ],
  "partMax": [
   25,
   15,
   25,
   10,
   10,
   15
  ]
 },
 "charlotte": {
  "label": "Charlotte",
  "home": "Ballantyne Country Club",
  "partLabels": [
   "Fit",
   "Hire odds",
   "Return-ready",
   "Travel freedom",
   "Pay",
   "COO path"
  ],
  "partMax": [
   25,
   15,
   25,
   10,
   10,
   15
  ]
 },
 "atlanta": {
  "label": "Atlanta",
  "home": "St. Ives / Windermere / Brookhaven",
  "partLabels": [
   "Fit",
   "Hire odds",
   "Return-ready",
   "Commute",
   "Travel",
   "Pay",
   "COO path"
  ],
  "partMax": [
   25,
   15,
   20,
   10,
   5,
   10,
   15
  ]
 }
};
