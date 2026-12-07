"use client";
const flows=[
 ['Map destinations','Admin → Map places → Add / Edit place','Customer → Explore Places → destination pins and galleries'],
 ['Destination photos','Admin → Map places → Destination photo → Upload photo','Customer → map pins, destination gallery and discovery cards'],
 ['Hotel / resort creation','Admin → Resorts → Add resort','Admin resort list; customer listings after publication'],
 ['Hotel destination links','Admin or assigned hotel → Resorts → Edit details → Map destination','Customer → destination details → hotel selector; map stays and price pins'],
 ['Nearby hidden places','Admin or assigned hotel → Resorts → Edit details → Nearby places and hidden gems','Customer → destination details → Hidden gems & nearby discoveries'],
 ['Property photos','Admin or assigned hotel → Resorts → Edit details → Cover photo','Customer → hotel cards and photo gallery'],
 ['Hotel credentials','Admin → Hotel accounts → Create hotel login','Assigned manager can sign in to the hotel portal'],
 ['Rooms, rates and photos','Assigned hotel or admin → Rooms & rates → Add / Edit room','Customer → room cards, galleries and nightly rates'],
 ['Availability','Assigned hotel or admin → Availability → Block room dates','Customer → checkout date-specific room availability'],
 ['Booking requests','Customer → choose room and dates → submit demo booking','Hotel → Booking requests; customer → My trips'],
 ['Booking decisions','Assigned hotel → Booking requests → Confirm / Decline','Customer → My trips; declined requests create demo refunds'],
 ['Cancellations','Customer → My trips → Cancel request','Room inventory released; admin → Payments & refunds'],
 ['Refund completion','Admin → Payments & refunds → Complete demo refund','Recorded simulated refund status; no real money transfer'],
 ['Accounts and sessions','Customer sign-in / registration; admin password reset','Signed-in account access; password reset invalidates hotel sessions'],
 ['Search, saved stays and comparison','Customer → Book Hotel → search / filters / hearts / Compare','Filtered listings, saved collection and side-by-side comparison; preferences are browser-local'],
];
export default function WorkflowGuide(){return <section className="panel table-panel"><div className="panel-heading"><div><h2>Where to enter information and see results</h2><p>Admin manages places and hotel access. Assigned hotels manage their own properties. Customers discover and request stays.</p></div></div><div className="table-scroll"><table><thead><tr><th>Feature</th><th>Input section</th><th>Output section</th></tr></thead><tbody>{flows.map(([feature,input,output])=><tr key={feature}><td><strong>{feature}</strong></td><td>{input}</td><td>{output}</td></tr>)}</tbody></table></div><div className="form-note">Publish both the destination and its linked hotel to show them on the customer map. Changes refresh on portal focus and at short intervals. Payments and refunds are simulations; live payment collection is disabled.</div></section>;}
