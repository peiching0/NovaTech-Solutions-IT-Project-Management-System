"use strict";

/*
  NovaTech sample dataset
  -----------------------------------------------------------------------
  Everything the application shows on first launch comes from
  buildSeedData(). The function returns the same collection shape that
  data.js / app.js already use (users, requests, proposals, projects, ...),
  so it can be swapped for API responses later without touching the UI.

  * All dates are relative to the day the app is first opened, so overdue,
    upcoming and "last month" logic always looks current.
  * Business rules mirrored from app.js: developer skills and open-task
    limits, supplier capacity and monthly budget caps, 30% initial deposits,
    final balance = budget - other invoices, prorated supplier statements
    and partnership charges.
  * Set USE_SAMPLE_DATA to false in data.js to start with an empty system.
*/

const SEED_VERSION = 1;

/* ---------- small file generators (so Download buttons give real files) ---------- */

function seedPdf(title, lines) {
  const clean = s => String(s).replace(/[^\x20-\x7E]/g, "-").replace(/[\\()]/g, "\\$&");
  let y = 780;
  let content = `BT /F1 17 Tf 56 ${y} Td (${clean(title)}) Tj ET\n`;
  y -= 34;
  for (const line of lines) {
    content += `BT /F1 11 Tf 56 ${y} Td (${clean(line)}) Tj ET\n`;
    y -= 19;
  }
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${content.length} >>\nstream\n${content}endstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [];
  objects.forEach((body, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  pdf += offsets.map(o => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return "data:application/pdf;base64," + btoa(pdf);
}

function seedTextFile(mime, text) {
  return `data:${mime};charset=utf-8,${encodeURIComponent(text)}`;
}

function buildSeedData() {
  /* ---------- date helpers (relative to today) ---------- */
  const pad = x => String(x).padStart(2, "0");
  const anchor = new Date();
  anchor.setHours(12, 0, 0, 0);
  const ymd = off => {
    const d = new Date(anchor);
    d.setDate(d.getDate() + off);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  };
  const ts = (off, hm = "09:00") => `${ymd(off)}T${hm}:00.000Z`;
  const prevMonth = (() => {
    const d = new Date(anchor.getFullYear(), anchor.getMonth() - 1, 1);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  })();
  const addMonth = m => {
    const [y, mo] = m.split("-").map(Number);
    return `${y + (mo === 12 ? 1 : 0)}-${pad(mo === 12 ? 1 : mo + 1)}`;
  };
  const PW = "Nova@2026";

  /* ---------- users ---------- */
  const users = [
    { id: 1, name: "Sarah Lim", email: "client@demo.com", password: "123456", role: "client", active: true },
    { id: 2, name: "Daniel Tan", email: "manager@demo.com", password: "123456", role: "manager", active: true },
    { id: 3, name: "Alex Wong", email: "developer@demo.com", password: "123456", role: "developer", skills: "Java, JavaScript, Testing", maxTasks: 3, position: "Software Engineer", availableFrom: "", availableUntil: "", active: true },
    { id: 4, name: "Michelle Lee", email: "finance@demo.com", password: "123456", role: "finance", active: true },
    { id: 5, name: "Jason Ng", email: "supplier@demo.com", password: "123456", role: "supplier", active: true },
    { id: 6, name: "Rachel Goh", email: "management@demo.com", password: "123456", role: "management", active: true },
    { id: 7, name: "System Admin", email: "admin@demo.com", password: "123456", role: "admin", active: true },
    { id: 8, name: "Farhan Ismail", email: "farhan.ismail@borneoharvest.com.my", password: PW, role: "client", active: true },
    { id: 9, name: "Priya Nair", email: "priya.nair@harbourline.com.my", password: PW, role: "client", active: true },
    { id: 10, name: "Wei Jie Chong", email: "weijie.chong@kopitiamkita.my", password: PW, role: "client", active: true },
    { id: 11, name: "Aisyah Rahman", email: "aisyah.rahman@auroraboutique.com.my", password: PW, role: "client", active: true },
    { id: 12, name: "Amirah Zulkifli", email: "amirah.zulkifli@novatech-solutions.com.my", password: PW, role: "manager", active: true },
    { id: 13, name: "Kavitha Subramaniam", email: "kavitha.subramaniam@novatech-solutions.com.my", password: PW, role: "developer", skills: "UI/UX Design, Figma, Accessibility", maxTasks: 4, position: "UI/UX Designer", availableFrom: "", availableUntil: "", active: true },
    { id: 14, name: "Ravi Chandran", email: "ravi.chandran@novatech-solutions.com.my", password: PW, role: "developer", skills: "Python, SQL, Data Engineering, Cloud Deployment", maxTasks: 4, position: "Software Engineer", availableFrom: "", availableUntil: "", active: true },
    { id: 15, name: "Jia Hao Lim", email: "jiahao.lim@novatech-solutions.com.my", password: PW, role: "developer", skills: "React, TypeScript, JavaScript", maxTasks: 4, position: "Software Engineer", availableFrom: "", availableUntil: "", active: true },
    { id: 16, name: "Nadia Yusof", email: "nadia.yusof@novatech-solutions.com.my", password: PW, role: "developer", skills: "Business Analysis, Requirements Gathering, Documentation", maxTasks: 3, position: "Business Analyst", availableFrom: "", availableUntil: "", active: true },
    { id: 17, name: "Brandon Koh", email: "brandon.koh@novatech-solutions.com.my", password: PW, role: "developer", skills: "Testing, Test Automation, Selenium", maxTasks: 4, position: "Software Tester", availableFrom: "", availableUntil: ymd(210), active: true },
    { id: 18, name: "Elaine Chua", email: "elaine.chua@novatech-solutions.com.my", password: PW, role: "developer", skills: "Flutter, Mobile Development, Kotlin", maxTasks: 3, position: "Software Engineer", availableFrom: "", availableUntil: "", active: true },
    { id: 19, name: "Haziq Roslan", email: "haziq.roslan@novatech-solutions.com.my", password: PW, role: "developer", skills: "PHP, MySQL, Laravel", maxTasks: 3, position: "Software Engineer", availableFrom: "", availableUntil: ymd(-150), active: false },
    { id: 20, name: "Hafiz Abdullah", email: "hafiz.abdullah@novatech-solutions.com.my", password: PW, role: "finance", active: true },
    { id: 21, name: "Vincent Lau", email: "vincent.lau@novatech-solutions.com.my", password: PW, role: "management", active: true },
    { id: 22, name: "Kenneth Yap", email: "kenneth.yap@securenet.com.my", password: PW, role: "supplier", active: true },
    { id: 23, name: "Meera Pillai", email: "meera.pillai@licensehub.my", password: PW, role: "supplier", active: true },
    { id: 24, name: "Lina Hashim", email: "lina.hashim@datacore-infra.com.my", password: PW, role: "supplier", active: true },
    { id: 25, name: "Anand Krishnan", email: "anand.krishnan@insightedge.my", password: PW, role: "supplier", active: true },
    { id: 26, name: "Zulkifli Hamid", email: "zulkifli.hamid@quickbyte.com.my", password: PW, role: "supplier", active: true },
    { id: 27, name: "Teo Boon Kiat", email: "boonkiat.teo@teohardware.com.my", password: PW, role: "client", active: true }
  ];
  const DT = 2, AZ = 12, ML = 4, HA = 20; // managers and finance officers

  /* ---------- suppliers ---------- */
  const supplierRows = [
    // id, userId, company, service, unit, rate, capacity, registered(off), status, charge%, agreement seq
    [1, 5, "CloudSphere Ltd", "Cloud Hosting", "Hosting Instance", 400, 24, -330, "Approved", 8, 1],
    [2, 22, "SecureNet Solutions Sdn Bhd", "Cybersecurity", "Subscription", 2200, 8, -300, "Approved", 7.5, 2],
    [3, 23, "LicenseHub Malaysia Sdn Bhd", "Software Licensing", "Software Licence", 135, 150, -260, "Approved", 5, 3],
    [4, 24, "DataCore Infrastructure Sdn Bhd", "IT Infrastructure", "Device", 320, 40, -220, "Approved", 10, 4],
    [5, 25, "InsightEdge Consulting", "Consulting", "Service Hour", 260, 120, -9, "Pending Approval", null, 6],
    [6, 26, "QuickByte Hosting Sdn Bhd", "Other", "Service Unit", 90, 200, -60, "Rejected", null, 5]
  ];
  const suppliers = supplierRows.map(([id, userId, company, service, unit, rate, capacity, regOff, status, charge, seq]) => {
    const date = ymd(regOff);
    const agreement = `AGR-${date.slice(0, 4)}-${String(seq).padStart(3, "0")}`;
    const slug = company.split(" ")[0].replace(/[^A-Za-z]/g, "");
    const agreementFile = {
      name: `${slug}-Service-Agreement.pdf`,
      data: seedPdf("Supplier Service Agreement", [
        `Agreement reference: ${agreement}`,
        "Parties: NovaTech Solutions Sdn Bhd and " + company,
        `Service category: ${service}`,
        `Unit of supply: ${unit}`,
        `Monthly unit rate: RM ${rate.toFixed(2)} per ${unit}`,
        `Committed capacity: ${capacity} ${unit}(s)`,
        charge === null ? "Partnership service charge: to be confirmed on review" : `Partnership service charge: ${charge}% of monthly gross service fees`,
        `Signed: ${date}`
      ])
    };
    const supportFile = {
      name: `${slug}-SSM-Company-Profile.pdf`,
      data: seedPdf("Company Registration Profile", [
        "Registered company: " + company,
        "Registry: Companies Commission of Malaysia (SSM)",
        `Authorised signatory: ${users.find(u => u.id === userId).name}`,
        `Registered with NovaTech: ${date}`
      ])
    };
    const s = {
      id, userId, company, service, unit, rate, capacity, agreement, status, date,
      agreementFile, supportFile,
      reviewedFiles: status === "Approved", chargeConfirmed: status === "Approved",
      serviceChargePercent: status === "Approved" ? charge : null,
      rejectionReason: ""
    };
    if (status === "Approved") s.reviewedBy = 7;
    if (status === "Rejected") {
      s.reviewedBy = 7;
      s.rejectionReason = "The signed agreement is missing the authorised signatory page and the SSM company profile provided has expired. Upload current, complete documents and resubmit.";
    }
    return s;
  });

  /* ---------- requests ---------- */
  // [id, clientId, title, estimate, expectedCompletion(off), status, requestDate(off), reviewedBy, description, objectives, features]
  const requestRows = [
    [1, 9, "Harbourline Fleet Tracking Portal", 160000, -64, "Project Confirmed", -250, DT,
      "Replace spreadsheet-based dispatch with a web portal and driver companion that tracks our 74-vehicle trucking fleet in real time.",
      "Cut late deliveries by 20%, give customers self-service shipment tracking, and reduce status-chasing calls to the dispatch desk.",
      "Live GPS map, route playback, driver check-in, ETA alerts by email and SMS, customer tracking links, monthly utilisation reports."],
    [2, 10, "Kopitiam Kita Loyalty & Ordering App", 90000, -10, "Project Confirmed", -205, AZ,
      "Customer app for our 18 kopitiam outlets covering pre-ordering, table pickup and a points-based loyalty programme.",
      "Reduce queue times at peak hours and grow repeat visits by 15% within six months of launch.",
      "Menu browsing, pre-order and pay, pickup QR codes, stamp and points wallet, outlet-level promotions, FPX and e-wallet payments."],
    [3, 1, "Lumina Dental Appointment Booking & Reminder System", 70000, -47, "Project Confirmed", -175, DT,
      "Online booking and automated reminder system for the 9 Lumina Dental clinics in the Klang Valley.",
      "Lower no-show rates from 14% to under 6% and take phone booking load off front-desk staff.",
      "Dentist and slot selection, reschedule and cancel, SMS and WhatsApp reminders, waitlist, clinic-level calendar view."],
    [4, 1, "Lumina Patient Records Migration & Analytics Dashboard", 120000, 31, "Project Confirmed", -125, DT,
      "Migrate 11 years of patient records from the legacy clinic software to a secure cloud database and provide management analytics.",
      "Consolidate records from 9 clinics, meet PDPA data-protection requirements and give management a single view of clinic performance.",
      "Data cleansing and de-duplication, encrypted migration pipeline, role-based access, treatment and revenue dashboards."],
    [5, 8, "Borneo Harvest Supply Chain Analytics Platform", 200000, 52, "Project Confirmed", -170, AZ,
      "Analytics platform that combines farm yield, cold-chain sensor and distributor data to forecast demand and spot supply risks.",
      "Reduce spoilage by 12%, improve forecast accuracy for palm and pineapple products, and score distributor reliability.",
      "Data lake ingestion, IoT sensor feeds, demand forecasting, executive dashboards, supplier scorecards, scheduled report exports."],
    [6, 9, "Harbourline Customs Documentation Automation", 100000, 30, "Project Confirmed", -100, DT,
      "Automate preparation and submission of customs declarations for cross-border consignments.",
      "Cut declaration preparation from 45 minutes to under 10 and reduce rejected submissions caused by data-entry errors.",
      "Document OCR, field validation against HS codes, submission workflow with approvals, audit trail, officer mobile scanner."],
    [7, 1, "Lumina Staff Rostering Mobile App", 60000, 6, "Project Confirmed", -150, AZ,
      "Mobile app for clinic staff to view rosters, swap shifts and submit leave across all Lumina clinics.",
      "Remove the manual WhatsApp-based roster process and give clinic managers visibility of coverage gaps.",
      "Monthly roster view, shift swap approvals, leave requests, push notifications, coverage warnings for clinic managers."],
    [8, 10, "Kopitiam Kita Central Kitchen Inventory System", 80000, 120, "Awaiting Initial Payment", -20, DT,
      "Inventory and ordering system linking our central kitchen with outlet stock requests and supplier purchase orders.",
      "Reduce food wastage, automate outlet replenishment and give finance accurate cost-of-goods reporting.",
      "Stock levels per outlet, replenishment suggestions, purchase orders, batch and expiry tracking, wastage reports."],
    [9, 8, "Borneo Harvest Mobile Field Reporting App", 65000, 110, "Awaiting Initial Payment", -26, AZ,
      "Offline-capable mobile app for field officers to record harvest volumes, crop health and incidents from remote estates.",
      "Replace paper forms and cut weekly data-entry backlog from three days to same-day.",
      "Offline forms, photo capture, GPS tagging, background sync, supervisor approval queue."],
    [10, 11, "Aurora Boutique Hotels Direct Booking Engine", 150000, -70, "Project Confirmed", -200, DT,
      "Direct booking engine for our four boutique hotels to reduce reliance on online travel agencies.",
      "Shift 25% of bookings to direct channels within a year and cut OTA commission costs.",
      "Room search and rates, promo codes, payment gateway, channel manager sync, guest booking portal."],
    [11, 27, "Teo Hardware Inventory & POS Modernisation", 85000, -270, "Project Confirmed", -420, AZ,
      "Replace the aging point-of-sale and stock system used across our three hardware stores.",
      "Real-time stock visibility across stores and faster checkout with fewer pricing errors.",
      "POS, barcode scanning, stock transfers between stores, supplier reorder alerts, daily sales reports."],
    [12, 8, "Borneo Harvest Farm Traceability Portal", 120000, -225, "Project Confirmed", -360, DT,
      "Traceability portal linking harvest batches to estates, processing dates and export shipments.",
      "Meet buyer traceability audits within one working day instead of one week.",
      "Batch registry, QR labels, shipment linking, audit export, buyer read-only access."],
    [13, 11, "Aurora Boutique Hotels Guest Experience App", 105000, -160, "Project Confirmed", -300, AZ,
      "Guest app for mobile check-in, digital room keys integration, concierge requests and local experiences.",
      "Raise guest satisfaction scores and free front-desk staff from routine requests.",
      "Mobile check-in, concierge chat, service requests, experience bookings, push notifications."],
    [14, 9, "Harbourline Warehouse Barcode Scanning System", 70000, -120, "Project Confirmed", -275, DT,
      "Barcode-based goods receiving and put-away system for our Shah Alam warehouse.",
      "Bring receiving accuracy above 99.5% and cut pallet put-away time by a third.",
      "Handheld scanner app, goods receipt matching, location assignment, discrepancy reports."],
    [15, 10, "Kopitiam Kita Franchise Onboarding Portal", 75000, 150, "Proposal Sent", -14, AZ,
      "Portal to onboard new franchise partners, covering documents, training and equipment ordering.",
      "Reduce onboarding time for a new outlet from 10 weeks to 6.",
      "Application tracking, document upload and checklists, training modules, equipment ordering, franchisee dashboard."],
    [16, 1, "Lumina Insurance Claims Pre-Authorisation Integration", 95000, 160, "Proposal Sent", -9, DT,
      "Integrate our clinic system with panel insurers for electronic pre-authorisation and claims submission.",
      "Shorten claim approval times and reduce claim rejections from missing information.",
      "Insurer API connectors, pre-authorisation requests, claim status tracking, rejection analysis report."],
    [17, 8, "Borneo Harvest Cold-Chain Provenance Ledger", 150000, 140, "Rejected", -75, AZ,
      "Distributed ledger recording temperature and custody events for chilled exports.",
      "Provide tamper-evident provenance records to premium buyers.",
      "Ledger service, sensor event signing, buyer verification portal."],
    [18, 11, "Aurora Smart Room Controls Integration", 60000, 90, "Cancelled (Proposal Expired)", -60, DT,
      "Integrate in-room tablets with lighting, air-conditioning and curtains for the Penang property.",
      "Offer guests a modern in-room experience with energy savings when rooms are vacant.",
      "Device integration layer, tablet control app, occupancy-based energy rules."],
    [19, 11, "Aurora Revenue Management Dashboard", 45000, 100, "Accepted", -3, DT,
      "Dashboard that combines occupancy, rate and booking pace data from all four hotels.",
      "Support weekly pricing decisions with a single trusted view of performance.",
      "Occupancy and ADR trends, pickup pace, competitor rate inputs, scheduled PDF summary."],
    [20, 1, "Lumina Telehealth Video Consultation Module", 88000, 180, "Pending Review", -1, null,
      "Secure video consultation module integrated with our booking system for follow-up and triage appointments.",
      "Offer remote follow-ups for 20% of review appointments and reduce travel burden for elderly patients.",
      "Video rooms, consent capture, e-prescription handoff, payment collection, clinician scheduling."],
    [21, 9, "Harbourline Warehouse Slot Optimisation", 52000, 120, "Pending Review", 0, null,
      "Optimise dock-door scheduling and pallet slotting using historical throughput data.",
      "Reduce truck turnaround time at the dock by 25%.",
      "Dock appointment calendar, slotting recommendations, throughput reports."],
    [22, 9, "Harbourline Drone Delivery Pilot", 120000, 200, "Rejected", -40, AZ,
      "Proof of concept for drone-assisted last-mile delivery in industrial zones.",
      "Evaluate feasibility of drone delivery for urgent small parcels.",
      "Flight planning interface, parcel handoff workflow, regulatory compliance tracking."]
  ];
  const requests = requestRows.map(r => ({
    id: r[0], clientId: r[1], title: r[2], description: r[8], budget: r[3],
    objectives: r[9], features: r[10], expectedCompletion: ymd(r[4]),
    status: r[5], date: ymd(r[6]),
    ...(r[7] ? { reviewedBy: r[7] } : {})
  }));

  /* ---------- proposals ---------- */
  const TERMS = "30% initial deposit is due on approval and work begins once Finance verifies it. The remaining balance is invoiced on final client acceptance. Approved change requests are invoiced separately. Supplier services are billed monthly and are not part of the quotation. 60-day defect-warranty period after acceptance.";
  // [id, requestId(=same), managerId, amount, duration, proposalDate(off), expiryDate(off), status, details, schedule, deliverables]
  const proposalRows = [
    [1, 1, DT, 168000, "26 weeks", -243, -229, "Approved",
      "Responsive fleet tracking portal with live map, route playback, ETA alerting and customer tracking links, plus a driver check-in web companion.",
      "Discovery and design: weeks 1-4. Core build: weeks 5-18. Integration and pilot: weeks 19-23. Rollout and handover: weeks 24-26.",
      "Dispatcher portal, driver web companion, customer tracking pages, GPS device integration, admin guide, training session."],
    [2, 2, AZ, 92000, "24 weeks", -198, -184, "Approved",
      "iOS and Android ordering and loyalty app with outlet-level menus, pickup QR codes and a points wallet backed by an admin console.",
      "Design: weeks 1-3. App build: weeks 4-16. Payments and loyalty: weeks 14-20. UAT and launch: weeks 21-24.",
      "Mobile apps, admin console, payment gateway integration, loyalty rules engine, store submission support."],
    [3, 3, DT, 74500, "20 weeks", -168, -154, "Approved",
      "Online booking portal and reminder engine for nine clinics, including slot management, reschedule and waitlist handling.",
      "Requirements: weeks 1-2. Build: weeks 3-14. Reminder channels and testing: weeks 12-18. Go-live: weeks 19-20.",
      "Patient booking site, clinic admin calendar, SMS and email reminders, reporting, user guide."],
    [4, 4, DT, 128000, "20 weeks", -118, -104, "Approved",
      "Secure migration of legacy patient records to the cloud with duplicate reconciliation, followed by a management analytics dashboard.",
      "Audit and mapping: weeks 1-3. Cleansing and migration pipeline: weeks 4-10. Dashboard: weeks 8-16. Cutover: weeks 17-20.",
      "Data mapping document, migration pipeline, reconciled dataset, analytics dashboard, cutover runbook, staff training guide."],
    [5, 5, AZ, 215000, "30 weeks", -163, -149, "Approved",
      "Cloud analytics platform ingesting farm, sensor and distributor data with demand forecasting and executive dashboards.",
      "Requirements: weeks 1-3. Data platform: weeks 4-12. Forecasting and dashboards: weeks 10-24. Hardening and handover: weeks 25-30.",
      "Data lake, ingestion pipelines, forecasting model, dashboards, supplier scorecards, deployment and training pack."],
    [6, 6, DT, 96000, "18 weeks", -92, -78, "Approved",
      "Customs declaration automation with document OCR, validation and approval workflow, plus a mobile scanner for field officers.",
      "Analysis: weeks 1-3. OCR and validation: weeks 4-9. Authority API integration: weeks 8-14. Pilot: weeks 15-18.",
      "OCR service, declaration workflow, authority API connector, mobile scanner, audit reports."],
    [7, 7, AZ, 58000, "16 weeks", -142, -128, "Approved",
      "Flutter mobile app for staff rosters, shift swaps and leave requests with a clinic manager view.",
      "Requirements: weeks 1-2. UX: weeks 2-4. Build: weeks 4-12. Device testing and release: weeks 13-16.",
      "Mobile app for Android and iOS, roster API, push notifications, onboarding guide."],
    [8, 8, DT, 83500, "24 weeks", -12, 2, "Approved",
      "Central kitchen inventory platform covering outlet stock requests, purchase orders and batch tracking.",
      "Analysis: weeks 1-3. Core stock and ordering: weeks 4-14. Reporting and training: weeks 15-24.",
      "Inventory web app, outlet ordering screens, purchase order workflow, wastage reports, training."],
    [9, 9, AZ, 64000, "20 weeks", -15, -1, "Approved",
      "Offline-first mobile field reporting app with supervisor review and background sync.",
      "Discovery: weeks 1-2. Build: weeks 3-14. Field pilot: weeks 15-18. Rollout: weeks 19-20.",
      "Android app, supervisor web queue, sync service, pilot report, user guide."],
    [10, 10, DT, 142000, "28 weeks", -192, -178, "Approved",
      "Direct booking engine with channel manager sync and payment gateway for four boutique hotels.",
      "Design: weeks 1-5. Build: weeks 6-20. Integrations and testing: weeks 18-26. Launch: weeks 27-28.",
      "Booking engine, rate and promo management, channel manager connector, guest portal, payment gateway."],
    [11, 11, AZ, 88000, "24 weeks", -413, -399, "Approved",
      "POS and stock system for three hardware stores with barcode scanning and inter-store transfers.",
      "Analysis: weeks 1-3. Build: weeks 4-18. Store rollout: weeks 19-24.",
      "POS application, stock management, barcode integration, daily sales reports, staff training."],
    [12, 12, DT, 124000, "26 weeks", -353, -339, "Approved",
      "Traceability portal with batch registry, QR labels and audit export for buyers.",
      "Design: weeks 1-4. Build: weeks 5-20. Audit pilot and handover: weeks 21-26.",
      "Batch registry, label generator, shipment linking, audit export, buyer access."],
    [13, 13, AZ, 109500, "24 weeks", -293, -279, "Approved",
      "Guest mobile app for check-in, concierge requests and experience bookings.",
      "Design: weeks 1-4. Build: weeks 5-18. Property pilot and launch: weeks 19-24.",
      "iOS and Android guest app, staff service console, property system integration."],
    [14, 14, DT, 71200, "18 weeks", -268, -254, "Approved",
      "Handheld barcode scanning for goods receiving and put-away at the Shah Alam warehouse.",
      "Analysis: weeks 1-2. Build: weeks 3-12. Warehouse pilot and rollout: weeks 13-18.",
      "Scanner app, receipt matching service, location assignment rules, discrepancy reports."],
    [15, 15, AZ, 76800, "22 weeks", -7, 9, "Pending Client Approval",
      "Franchise onboarding portal with application tracking, checklists, training modules and equipment ordering.",
      "Discovery: weeks 1-3. Build: weeks 4-16. Pilot with two franchisees: weeks 17-20. Launch: weeks 21-22.",
      "Franchisee portal, HQ review console, training content hosting, equipment ordering, user guides."],
    [16, 16, DT, 98500, "24 weeks", -5, 6, "Pending Client Approval",
      "Integration layer between the clinic system and panel insurers for pre-authorisation and claims status.",
      "Insurer onboarding: weeks 1-4. Connectors: weeks 5-16. UAT with insurers: weeks 17-22. Go-live: weeks 23-24.",
      "Insurer connectors, pre-authorisation UI, claims status tracking, rejection analysis report."],
    [17, 17, AZ, 185000, "32 weeks", -68, -54, "Rejected",
      "Distributed ledger service recording temperature and custody events with a buyer verification portal.",
      "Design: weeks 1-6. Ledger and sensor signing: weeks 7-22. Buyer portal and audit: weeks 23-32.",
      "Ledger service, sensor event signing, verification portal, operational runbook."],
    [18, 18, DT, 54000, "14 weeks", -55, -41, "Expired",
      "Integration layer and tablet app for lighting, air-conditioning and curtain control in guest rooms.",
      "Device survey: weeks 1-2. Integration layer: weeks 3-9. Tablet app and trial: weeks 10-14.",
      "Device integration layer, tablet app, occupancy energy rules, trial report."]
  ];
  const proposals = proposalRows.map(r => ({
    id: r[0], requestId: r[1], managerId: r[2],
    title: requests.find(x => x.id === r[1]).title,
    amount: r[3], duration: r[4], details: r[8],
    expiryDate: ymd(r[6]), schedule: r[9], deliverables: r[10], terms: TERMS,
    status: r[7], date: ymd(r[5])
  }));

  /* ---------- projects ---------- */
  // [id, status, startOff, deadlineOff, acceptedOff, approvedOff, supplierCap, change cost already included in budget]
  const projectRows = [
    [1, "Accepted", -234, -50, -44, -238, 5000, 18500],
    [2, "Accepted", -189, -10, -12, -193, 6000, 0],
    [3, "Accepted", -160, -42, -38, -164, 2000, 4500],
    [4, "In Progress", -105, 38, null, -112, 6500, 9800],
    [5, "In Progress", -150, 52, null, -158, 12000, 0],
    [6, "In Progress", -72, 30, null, -86, 3500, 0],
    [7, "Awaiting Client Acceptance", -130, 6, null, -137, 1500, 0],
    [8, "Awaiting Payment", null, null, null, -4, null, 0],
    [9, "Awaiting Payment", null, null, null, -3, null, 0],
    [10, "Cancelled", -178, -70, null, -186, 4000, 0],
    [11, "Accepted", -400, -270, -262, -408, 0, 0],
    [12, "Accepted", -340, -225, -215, -348, 2000, 0],
    [13, "Accepted", -280, -160, -150, -288, 0, 0],
    [14, "Accepted", -255, -120, -110, -263, 0, 0]
  ];
  const projects = projectRows.map(([id, status, startOff, deadlineOff, acceptedOff, approvedOff, cap, change]) => {
    const prop = proposals.find(x => x.id === id);
    const req = requests.find(x => x.id === id);
    const budget = prop.amount + change;
    const p = {
      id, proposalId: prop.id, requestId: req.id, title: prop.title, description: prop.details,
      clientId: req.clientId, managerId: prop.managerId,
      budget, baseBudget: prop.amount,
      reference: startOff === null ? "" : `NVT-${ymd(startOff).slice(0, 4)}-${String(id).padStart(4, "0")}`,
      supplierMonthlyBudget: cap === null ? budget : cap,
      progress: 0, status,
      reviewStatus: status === "Accepted" ? "Accepted" : status === "Awaiting Client Acceptance" ? "Awaiting Client Acceptance" : status === "Cancelled" ? "Cancelled" : "Not Submitted",
      deadline: deadlineOff === null ? "" : ymd(deadlineOff),
      date: ymd(approvedOff)
    };
    if (startOff !== null) p.startDate = ymd(startOff);
    if (acceptedOff !== null) { p.acceptedDate = ymd(acceptedOff); p.earlySubmission = false; }
    return p;
  });
  const proj = id => projects.find(p => p.id === id);
  proj(1).correctionsVersion = 1;
  proj(1).reviewReason = "Route playback skipped GPS points when a vehicle lost signal in tunnels. Please interpolate gaps and show a signal-lost marker.";
  proj(7).earlySubmission = false;
  proj(6).cancellation = {
    status: "Pending Approval", requestedBy: 9, requestedDate: ymd(-3),
    reason: "Harbourline has frozen discretionary IT spending until Q2 following the board's cost review. We would like to stop the project and revisit the scope once budgets reopen."
  };
  proj(10).cancellation = {
    status: "Approved", requestedBy: 11, requestedDate: ymd(-104),
    reason: "Aurora's owners have decided to move to a hotel-chain booking platform after the group acquisition, so a standalone booking engine is no longer required.",
    decisionReason: "Accepted. Work completed to date is documented, supplier services are being closed and Finance will reconcile the deposit against delivered milestones.",
    decidedBy: DT, decisionDate: ymd(-100)
  };
  proj(10).cancelledDate = ymd(-100);
  proj(10).cancellationReason = proj(10).cancellation.reason;

  /* ---------- tasks ---------- */
  const [ALEX, KAV, RAVI, JIA, NAD, BRA, ELA, HAZ] = [3, 13, 14, 15, 16, 17, 18, 19];
  const C = "Completed", IP = "In Progress", AR = "Awaiting Manager Review", PE = "Pending";
  // [key, projectId, title, assignee, skill, priority, startOff, dueOff, status, progress, predecessorKey, extra]
  const taskRows = [
    // P1 Fleet tracking (accepted)
    ["1a", 1, "Fleet operations requirements & KPI workshop", NAD, "Requirements Gathering", "High", -234, -218, C, 100, null],
    ["1b", 1, "Dispatcher portal UX and map interaction design", KAV, "UI/UX Design", "High", -222, -196, C, 100, "1a"],
    ["1c", 1, "GPS device ingestion service", RAVI, "Python", "High", -205, -160, C, 100, "1a"],
    ["1d", 1, "Live map and route playback", JIA, "React", "High", -190, -120, C, 100, "1b", { reviewReason: "Route playback does not handle overnight trips that cross midnight. Please correct the timeline and resubmit.", reviewDate: ymd(-123) }],
    ["1e", 1, "ETA engine and alert notifications", ALEX, "Java", "Medium", -165, -110, C, 100, "1c"],
    ["1f", 1, "Customer tracking links and public pages", HAZ, "PHP", "Medium", -140, -100, C, 100, "1c"],
    ["1g", 1, "Geofence alerts for restricted zones", ALEX, "Java", "Medium", -105, -75, C, 100, "1e", { changeId: 1 }],
    ["1h", 1, "System, load and UAT testing", BRA, "Test Automation", "High", -95, -62, C, 100, "1d"],
    ["1i", 1, "Dispatcher training and handover documentation", NAD, "Documentation", "Low", -75, -56, C, 100, "1h"],
    // P2 Kopitiam Kita app (accepted)
    ["2a", 2, "Outlet workflow and loyalty rules analysis", NAD, "Business Analysis", "High", -189, -172, C, 100, null],
    ["2b", 2, "App design system and ordering flows", KAV, "Figma", "High", -175, -145, C, 100, "2a"],
    ["2c", 2, "Flutter ordering and pickup flows", ELA, "Flutter", "High", -150, -80, C, 100, "2b"],
    ["2d", 2, "Loyalty points engine and admin console", JIA, "TypeScript", "Medium", -140, -70, C, 100, "2a"],
    ["2e", 2, "FPX and e-wallet payment integration", ALEX, "Java", "High", -100, -55, C, 100, "2c"],
    ["2f", 2, "Device compatibility and load testing", BRA, "Testing", "Medium", -65, -30, C, 100, "2e"],
    ["2g", 2, "App store submission and launch support", ELA, "Mobile Development", "Medium", -35, -14, C, 100, "2f"],
    // P3 Lumina booking (accepted)
    ["3a", 3, "Booking requirements and clinic workflow mapping", NAD, "Requirements Gathering", "High", -160, -145, C, 100, null],
    ["3b", 3, "Patient booking UX", KAV, "UI/UX Design", "High", -148, -118, C, 100, "3a"],
    ["3c", 3, "Slot management and calendar service", RAVI, "SQL", "High", -140, -95, C, 100, "3a"],
    ["3d", 3, "Patient booking front end", JIA, "React", "Medium", -115, -70, C, 100, "3b"],
    ["3e", 3, "SMS and WhatsApp reminder gateway", ALEX, "JavaScript", "Medium", -90, -60, C, 100, "3c", { changeId: 2 }],
    ["3f", 3, "End-to-end regression testing", BRA, "Selenium", "Medium", -70, -48, C, 100, "3d"],
    // P4 Lumina records migration (in progress)
    ["4a", 4, "Legacy database schema audit and mapping", RAVI, "SQL", "High", -105, -90, C, 100, null],
    ["4b", 4, "Patient record cleansing and duplicate reconciliation", RAVI, "Python", "High", -90, -62, C, 100, "4a"],
    ["4c", 4, "Encrypted migration pipeline", RAVI, "Cloud Deployment", "High", -62, -38, C, 100, "4b"],
    ["4d", 4, "Analytics dashboard UX design", KAV, "UI/UX Design", "Medium", -80, -55, C, 100, null],
    ["4e", 4, "Clinic performance dashboard front end", JIA, "React", "High", -50, 10, IP, 70, "4d"],
    ["4f", 4, "Role-based access control and audit logging", ALEX, "Java", "High", -26, 14, IP, 45, "4c", { changeId: 3 }],
    ["4g", 4, "Staff data dictionary and training guide", NAD, "Documentation", "Low", -35, -2, AR, 100, null],
    ["4h", 4, "Migration UAT test pack", BRA, "Test Automation", "Medium", 5, 22, PE, 0, "4c"],
    ["4i", 4, "Production cutover rehearsal", RAVI, "Cloud Deployment", "High", 16, 30, PE, 0, "4h"],
    // P5 Borneo Harvest analytics (in progress)
    ["5a", 5, "KPI definition and data source workshops", NAD, "Business Analysis", "High", -150, -130, C, 100, null],
    ["5b", 5, "Data lake architecture and ingestion pipelines", RAVI, "Data Engineering", "High", -135, -85, C, 100, "5a"],
    ["5c", 5, "Cold-chain IoT sensor feed integration", ALEX, "Java", "High", -110, -70, C, 100, "5b"],
    ["5d", 5, "Demand forecasting model v1", RAVI, "Python", "High", -90, -45, C, 100, "5b"],
    ["5e", 5, "Requirements sign-off and data governance rules", NAD, "Requirements Gathering", "Medium", -125, -100, C, 100, "5a"],
    ["5f", 5, "Executive dashboard UX design", KAV, "UI/UX Design", "Medium", -110, -78, C, 100, "5e"],
    ["5g", 5, "Distributor data onboarding (12 distributors)", RAVI, "SQL", "Medium", -120, -85, C, 100, "5b"],
    ["5h", 5, "Sensor alerting rules and thresholds", ALEX, "Java", "Medium", -80, -50, C, 100, "5c"],
    ["5i", 5, "Forecast tuning and backtesting", RAVI, "Python", "High", -45, 12, IP, 60, "5d"],
    ["5j", 5, "Executive dashboards", JIA, "TypeScript", "High", -60, 8, IP, 75, "5f"],
    ["5k", 5, "Supplier performance scorecards", JIA, "React", "Medium", -30, 5, IP, 90, "5f", { reviewReason: "Scorecard weights do not match the agreed KPI sheet (on-time delivery should carry 40%). Adjust the weighting and resubmit.", reviewDate: ymd(-4) }],
    ["5l", 5, "Scheduled report exports", ALEX, "JavaScript", "Medium", -14, -1, AR, 100, "5h"],
    ["5m", 5, "Load and performance testing", BRA, "Testing", "Medium", 10, 28, PE, 0, "5i"],
    ["5n", 5, "End-user training materials", NAD, "Documentation", "Low", 20, 40, PE, 0, null],
    ["5o", 5, "Production hardening and deployment", RAVI, "Cloud Deployment", "High", 30, 48, PE, 0, "5m"],
    // P6 Harbourline customs automation (in progress)
    ["6a", 6, "Customs forms data model and HS-code rules", NAD, "Requirements Gathering", "High", -72, -55, C, 100, null],
    ["6b", 6, "Declaration workflow UX", KAV, "UI/UX Design", "Medium", -60, -35, C, 100, "6a"],
    ["6c", 6, "Document OCR extraction service", RAVI, "Python", "High", -55, -20, C, 100, "6a"],
    ["6d", 6, "Customs authority API integration", ALEX, "Java", "High", -30, -3, IP, 35, "6c"],
    ["6e", 6, "Officer mobile scanner companion", ELA, "Mobile Development", "Medium", -15, 20, IP, 20, "6b"],
    ["6f", 6, "Regression and compliance test pack", BRA, "Selenium", "Medium", 10, 25, PE, 0, "6d"],
    // P7 Lumina rostering app (awaiting acceptance)
    ["7a", 7, "Roster rules and shift swap analysis", NAD, "Business Analysis", "High", -130, -112, C, 100, null],
    ["7b", 7, "Roster app prototypes", KAV, "Figma", "Medium", -115, -90, C, 100, "7a"],
    ["7c", 7, "Flutter roster and swap screens", ELA, "Flutter", "High", -95, -35, C, 100, "7b"],
    ["7d", 7, "Roster API and push notifications", ALEX, "Java", "High", -90, -40, C, 100, "7a"],
    ["7e", 7, "Android and iOS device testing", BRA, "Testing", "Medium", -45, -12, C, 100, "7c"],
    ["7f", 7, "Clinic manager onboarding guide", NAD, "Documentation", "Low", -20, -5, C, 100, "7e"],
    // P10 Aurora booking engine (cancelled)
    ["10a", 10, "Booking journey analysis", NAD, "Business Analysis", "High", -178, -160, C, 100, null],
    ["10b", 10, "Booking engine UX concepts", KAV, "Figma", "High", -165, -130, C, 100, "10a"],
    ["10c", 10, "Rate and availability service", RAVI, "SQL", "High", -150, -105, "Closed", 60, "10a"],
    ["10d", 10, "Channel manager connector", ALEX, "Java", "Medium", -120, -80, "Closed", 25, "10c"],
    ["10e", 10, "Payment gateway integration", JIA, "TypeScript", "Medium", -110, -70, "Closed", 0, "10c"],
    // Older delivered projects
    ["11a", 11, "Store workflow analysis", NAD, "Business Analysis", "High", -400, -380, C, 100, null],
    ["11b", 11, "POS front end", HAZ, "PHP", "High", -380, -320, C, 100, "11a"],
    ["11c", 11, "Stock and inter-store transfer module", HAZ, "MySQL", "High", -360, -300, C, 100, "11a"],
    ["11d", 11, "Barcode scanner integration", ALEX, "Java", "Medium", -330, -290, C, 100, "11b"],
    ["11e", 11, "Store rollout testing", BRA, "Testing", "Medium", -300, -272, C, 100, "11d"],
    ["12a", 12, "Traceability data model", RAVI, "SQL", "High", -340, -310, C, 100, null],
    ["12b", 12, "Batch registry and label generator", HAZ, "PHP", "High", -320, -260, C, 100, "12a"],
    ["12c", 12, "Buyer audit export", JIA, "JavaScript", "Medium", -280, -245, C, 100, "12b"],
    ["12d", 12, "Audit pilot testing", BRA, "Selenium", "Medium", -250, -225, C, 100, "12c"],
    ["13a", 13, "Guest journey UX", KAV, "Figma", "High", -280, -250, C, 100, null],
    ["13b", 13, "Guest app build", ELA, "Flutter", "High", -250, -190, C, 100, "13a"],
    ["13c", 13, "Property management system integration", ALEX, "Java", "Medium", -220, -175, C, 100, "13b"],
    ["13d", 13, "Pilot and launch testing", BRA, "Testing", "Medium", -185, -160, C, 100, "13c"],
    ["14a", 14, "Warehouse receiving analysis", NAD, "Requirements Gathering", "High", -255, -240, C, 100, null],
    ["14b", 14, "Handheld scanner app", ELA, "Kotlin", "High", -240, -190, C, 100, "14a"],
    ["14c", 14, "Receipt matching service", RAVI, "Python", "Medium", -230, -180, C, 100, "14a"],
    ["14d", 14, "Warehouse pilot testing", BRA, "Test Automation", "Medium", -170, -135, C, 100, "14c"]
  ];
  const taskIdByKey = {};
  taskRows.forEach((r, i) => { taskIdByKey[r[0]] = i + 1; });
  const tasks = taskRows.map((r, i) => {
    const [key, projectId, title, assigneeId, requiredSkill, priority, s, d, status, progress, pred, extra] = r;
    const t = {
      id: i + 1, projectId, assigneeId, title, requiredSkill, priority,
      start: ymd(s), due: ymd(d), predecessor: pred ? taskIdByKey[pred] : 0, changeId: 0,
      status, progress, ...(extra || {})
    };
    if (status === "Completed") { t.approvedBy = proj(projectId).managerId; t.approvedDate = ymd(Math.min(0, d + 1)); }
    return t;
  });
  const taskCountDone = pid => tasks.filter(t => t.projectId === pid && t.status === "Completed").length;
  for (const p of projects) {
    const all = tasks.filter(t => t.projectId === p.id).length;
    p.progress = all ? Math.round(100 * taskCountDone(p.id) / all) : 0;
  }

  /* ---------- milestones ---------- */
  // [projectId, title, description, startOff, dueOff, status, completedOff]
  const milestoneRows = [
    [1, "Design sign-off", "Dispatcher portal wireframes and map interaction model approved by Harbourline operations.", -234, -196, C, -197],
    [1, "Core platform build", "GPS ingestion, live map, ETA engine and alerts working in the staging environment.", -196, -140, C, -138],
    [1, "Pilot with 20 vehicles", "Two weeks of live pilot with 20 trucks and the dispatch desk.", -140, -95, C, -96],
    [1, "Full fleet rollout", "All 74 vehicles onboarded with devices registered and drivers trained.", -95, -60, C, -58],
    [1, "Handover and warranty start", "Documentation, training and administrator handover completed.", -60, -50, C, -49],
    [2, "Prototype approval", "Clickable prototype of ordering, pickup and loyalty flows approved by Kopitiam Kita.", -189, -160, C, -160],
    [2, "Staff beta in 3 outlets", "Beta release used by staff and friendly customers at three outlets.", -160, -90, C, -88],
    [2, "Payments and loyalty live", "FPX, e-wallet payments and points wallet certified in production.", -90, -40, C, -42],
    [2, "Public launch", "App store release and launch campaign support across 18 outlets.", -40, -14, C, -15],
    [3, "Booking flow approved", "Patient booking journey and clinic calendar approved.", -160, -130, C, -131],
    [3, "Reminder pilot at 2 clinics", "SMS and WhatsApp reminders live at Subang and Bangsar clinics.", -130, -85, C, -86],
    [3, "All-clinic go-live", "Booking portal and reminders rolled out to all nine clinics.", -85, -48, C, -49],
    [4, "Schema audit and mapping sign-off", "Legacy schema documented and field mapping approved by Lumina's clinical lead.", -105, -90, C, -90],
    [4, "Migration pipeline dry run", "Full dry-run migration of 11 years of records with reconciliation report.", -90, -40, C, -41],
    [4, "Dashboard user acceptance testing", "Clinic managers validate revenue, treatment and utilisation views.", -40, 14, "Scheduled", null],
    [4, "Production cutover", "Final migration weekend, legacy system switched to read-only.", 14, 34, "Scheduled", null],
    [5, "Data platform live", "Ingestion pipelines running for farm, sensor and distributor feeds.", -150, -85, C, -86],
    [5, "Forecast model v1 accepted", "First demand forecasting model reviewed and accepted by Borneo Harvest operations.", -85, -45, C, -44],
    [5, "Executive dashboards beta", "Beta dashboards and supplier scorecards available to the leadership team.", -45, 8, "Scheduled", null],
    [5, "Go-live readiness review", "Performance, training and hardening complete; go/no-go decision.", 25, 45, "Scheduled", null],
    [6, "Requirements and HS-code rules signed off", "Declaration fields and validation rules approved with customs brokers.", -72, -55, C, -54],
    [6, "OCR accuracy at 95%", "OCR extraction reaches 95% field accuracy on 500 historical declarations.", -55, -20, C, -18],
    [6, "Authority API sandbox certification", "Declarations submitted successfully to the customs sandbox.", -30, -1, "Scheduled", null],
    [6, "Pilot with 10 live consignments", "Pilot submissions processed end to end with broker approval.", 10, 25, "Scheduled", null],
    [7, "Roster and swap prototype approved", "Prototype reviewed with clinic managers and approved.", -130, -90, C, -90],
    [7, "Beta with 3 clinics", "Beta used by staff at three clinics for a full roster cycle.", -90, -35, C, -34],
    [7, "Store release", "Android and iOS apps released to staff devices.", -35, -5, C, -6],
    [10, "Discovery complete", "Booking journey and channel mix analysed with Aurora's revenue team.", -178, -160, C, -161],
    [10, "Booking UX approved", "Search, rates and checkout concepts approved.", -160, -125, C, -126],
    [10, "Rate service MVP", "Availability and rate service ready for integration.", -125, -90, "Cancelled", null],
    [11, "POS pilot in flagship store", "New POS and stock system running in the Kepong flagship store.", -380, -320, C, -322],
    [11, "All stores live", "Stock transfers and barcode scanning live in all three stores.", -320, -272, C, -270],
    [12, "Batch registry live", "Batch and label workflow in production at two estates.", -320, -260, C, -258],
    [12, "Buyer audit pilot", "First buyer audit completed using the portal export.", -260, -225, C, -222],
    [13, "Guest app pilot", "Pilot with two properties and 200 guests.", -250, -190, C, -192],
    [13, "Launch in all four hotels", "Guest app live in all properties with staff console trained.", -190, -160, C, -158],
    [14, "Scanner pilot", "Receiving pilot on two dock doors for four weeks.", -240, -190, C, -192],
    [14, "Warehouse rollout", "All inbound doors on handheld scanning.", -190, -135, C, -132]
  ];
  const milestones = milestoneRows.map((r, i) => ({
    id: i + 1, projectId: r[0], title: r[1], description: r[2],
    startDate: ymd(r[3]), dueDate: ymd(r[4]), status: r[5],
    ...(r[6] !== null ? { completedDate: ymd(r[6]) } : {}),
    createdBy: proj(r[0]).managerId
  }));

  /* ---------- issues ---------- */
  // [projectId, title, description, severity, status, reportedBy, dateOff, resolution, resolvedOff]
  const issueRows = [
    [1, "GPS gaps in tunnels cause route jumps", "Vehicles that lose signal in tunnels draw a straight line across the map once the signal returns.", "High", "Resolved", JIA, -130, "Missing points are now interpolated and a signal-lost marker is shown on the route.", -118],
    [1, "Duplicate SMS alerts for geofence breaches", "Dispatchers received up to three SMS messages for the same geofence breach.", "Medium", "Resolved", BRA, -80, "Added event de-duplication with a 10 minute suppression window.", -72],
    [1, "Dispatcher map slow with all 74 vehicles", "Map becomes sluggish when every vehicle is visible at once.", "Medium", "Resolved", NAD, -88, "Vehicle markers are now clustered and updates are batched every 5 seconds.", -80],
    [2, "Pickup QR code fails under bright outlet lighting", "Scanners at two outlets could not read the pickup QR code on bright phone screens.", "Medium", "Resolved", BRA, -60, "QR contrast and size increased; scanner exposure profile updated.", -52],
    [2, "Loyalty points credited twice on retried payments", "A payment retry after a timeout credited points twice.", "High", "Resolved", ALEX, -70, "Payment callbacks are now idempotent using the gateway reference.", -62],
    [3, "Reminder sent for cancelled appointments", "Patients still received SMS reminders after cancelling.", "High", "Resolved", BRA, -62, "Reminder queue now re-checks appointment status immediately before sending.", -57],
    [4, "Duplicate patient IDs across Subang and Klang clinics", "Same patient registered at two clinics under different IDs.", "High", "Resolved", RAVI, -70, "Matching rules on NRIC, date of birth and phone number applied; 1,284 records merged with clinical lead approval.", -62],
    [4, "Treatment code mapping differs between two clinics", "Two clinics used local codes for scaling and polishing.", "Low", "Resolved", NAD, -66, "Codes mapped to the standard treatment code list.", -60],
    [4, "Dashboard queries time out on 11-year revenue view", "Revenue by clinic over the full history exceeds the 30 second limit.", "High", "Open", JIA, -3, "", null],
    [4, "Legacy x-ray images not linked to patient records", "About 3% of image files have no patient reference in the legacy database.", "Medium", "Open", RAVI, -6, "", null],
    [5, "Sensor timestamps in mixed time zones", "Cold-chain sensors report in UTC and local time, breaking temperature trend lines.", "High", "Resolved", ALEX, -95, "All sensor timestamps normalised to UTC on ingestion with local display.", -88],
    [5, "Distributor CSV feeds missing weekly cutoff column", "Three distributors omit the weekly cutoff column required for the forecast.", "Medium", "Open", NAD, -9, "", null],
    [5, "Forecast accuracy below target for pineapple SKUs", "Backtesting shows 78% accuracy against the 85% target.", "High", "Open", RAVI, -5, "", null],
    [5, "Dashboard chart colours fail contrast checks", "Two chart palettes do not meet WCAG AA contrast.", "Low", "Open", KAV, -12, "", null],
    [6, "Customs sandbox returns intermittent 503 errors", "About 1 in 5 sandbox submissions fail with a 503 response, blocking certification testing.", "Critical", "Open", ALEX, -7, "", null],
    [6, "OCR misreads handwritten HS codes", "Handwritten digits on older forms are misread in roughly 8% of cases.", "Medium", "Resolved", RAVI, -30, "Added digit-level confidence check and manual verification prompt for low-confidence fields.", -22],
    [6, "Missing approval step for high-value declarations", "Declarations over RM 500,000 should need a second approver.", "High", "Open", NAD, -4, "", null],
    [7, "Shift swap notification delayed on iOS", "Swap approval push notifications arrive several minutes late on iOS.", "Medium", "Resolved", BRA, -50, "Switched to high-priority APNs delivery for swap events.", -44],
    [7, "Leave calendar shows wrong week start", "Calendar starts weeks on Sunday while rosters run Monday to Sunday.", "Low", "Resolved", BRA, -42, "Week start made consistent with roster configuration.", -40],
    [10, "Channel manager sandbox limits blocked rate sync", "Sandbox rate limits prevented bulk rate updates.", "Medium", "Resolved", RAVI, -110, "Batched updates and agreed higher sandbox quota with provider.", -100],
    [11, "Barcode scanner misreads damaged labels", "Scratched labels fail to scan at the trade counter.", "Medium", "Resolved", BRA, -295, "Added manual SKU lookup fallback with code checksum validation.", -288],
    [12, "QR label print size inconsistent across printers", "Label sizes vary between estate printers.", "Low", "Resolved", HAZ, -270, "Label template calibrated per printer profile.", -265],
    [13, "Push notification opt-in dropped on Android 14", "Guests on Android 14 were not prompted for notification permission.", "Medium", "Resolved", ELA, -200, "Added runtime permission request on first launch.", -195]
  ];
  const issues = issueRows.map((r, i) => ({
    id: i + 1, projectId: r[0], title: r[1], description: r[2], severity: r[3], status: r[4],
    reportedBy: r[5], date: ymd(r[6]),
    ...(r[4] === "Resolved" ? { resolution: r[7], resolvedBy: proj(r[0]).managerId, resolvedDate: ymd(r[8]) } : {})
  }));

  /* ---------- change requests ---------- */
  // [projectId, createdBy, title, description, cost, delayDays, resourceImpact, evaluation, status, dateOff]
  const changeRows = [
    [1, 9, "Geofence alerts for restricted zones", "Alert dispatchers when a vehicle enters or leaves a defined customer, depot or restricted zone.", 18500, 14, "One backend developer for 4 weeks and one tester for 1 week.", "Needs a zone editor, event rules and alert routing. Fixed price; delivered ahead of the pilot.", "Approved", -175],
    [3, 1, "WhatsApp reminders in addition to SMS", "Send appointment reminders through WhatsApp Business as well as SMS to improve confirmation rates.", 4500, 5, "One developer for 2 weeks; WhatsApp Business API setup by the client.", "Gateway abstraction already planned; adds a second channel and template approval.", "Approved", -105],
    [4, 1, "Audit logging and role-based access for clinical notes", "Record every view and edit of clinical notes and restrict access by role to meet PDPA audit expectations.", 9800, 7, "One Java developer for 3 weeks; minor load on database team.", "Adds append-only audit table, role matrix screens and reporting.", "Approved", -32],
    [4, JIA, "Dentist drill-down on revenue dashboard", "Allow clinic managers to break revenue and treatments down by individual dentist.", 14200, 10, "Front-end developer for 3 weeks and designer for 3 days.", "Requires new data model for dentist attribution and additional dashboard views.", "Pending Client Approval", -4],
    [4, ALEX, "Password-protect exported CSV reports", "Encrypt CSV exports with a one-time password to protect patient data in transit.", 0, 0, "", "", "Pending Manager Evaluation", -1],
    [5, 8, "Real-time cold-chain alerting on dashboards", "Surface temperature breach alerts on the executive dashboard in under one minute.", 25000, 21, "Two developers for 4 weeks and additional streaming infrastructure.", "Would push delivery beyond the harvest-season window and exceed the supplier monthly cap.", "Rejected", -60],
    [5, 8, "Sabah distributor data feed", "Add a fourth regional distributor feed (Kota Kinabalu) to the ingestion pipeline.", 6400, 5, "One data engineer for 1.5 weeks.", "Feed format similar to existing distributors; mostly mapping and validation work.", "Pending Client Approval", -6],
    [2, 10, "Gift card purchasing and redemption", "Allow customers to buy and gift e-vouchers redeemable at any outlet.", 12000, 14, "Two developers for 3 weeks.", "Requires voucher ledger, fraud controls and new accounting hooks. Recommended as a phase two item.", "Rejected", -100],
    [6, 9, "Indonesian customs (CEISA) format support", "Prepare declarations in the Indonesian CEISA format for cross-border consignments.", 0, 0, "", "", "Pending Manager Evaluation", -8],
    [7, 1, "Overtime tracking in roster", "Track and report overtime hours against each rostered shift.", 5200, 7, "One developer for 2 weeks.", "Needs payroll export mapping and new roster reports. Not required for launch.", "Rejected", -75]
  ];
  const changes = changeRows.map((r, i) => ({
    id: i + 1, projectId: r[0], createdBy: r[1], title: r[2], description: r[3],
    cost: r[4], delayDays: r[5], resourceImpact: r[6], status: r[8], date: ymd(r[9]),
    ...(r[7] ? { evaluation: r[7], evaluatedBy: proj(r[0]).managerId } : {})
  }));
  // Tasks that belong to approved changes
  tasks.find(t => t.id === taskIdByKey["1g"]).changeId = 1;
  tasks.find(t => t.id === taskIdByKey["3e"]).changeId = 2;
  tasks.find(t => t.id === taskIdByKey["4f"]).changeId = 3;

  /* ---------- client payments ---------- */
  // [projectId, type, title, amount, status, createdOff, submittedOff, verifiedOff, verifiedBy]
  const paymentRows = [
    [1, "initial", "Initial Deposit (30%)", 50400, "Paid", -238, -237, -234, ML],
    [1, "change", `Change: ${changes[0].title}`, 18500, "Paid", -170, -168, -166, ML],
    [1, "final", "Final Project Balance", 117600, "Paid", -44, -40, -36, HA],
    [2, "initial", "Initial Deposit (30%)", 27600, "Paid", -193, -192, -189, ML],
    [2, "final", "Final Project Balance", 64400, "Pending", -12, null, null, null],
    [3, "initial", "Initial Deposit (30%)", 22350, "Paid", -164, -163, -160, ML],
    [3, "change", `Change: ${changes[1].title}`, 4500, "Paid", -100, -98, -95, HA],
    [3, "final", "Final Project Balance", 52150, "Paid", -38, -34, -30, ML],
    [4, "initial", "Initial Deposit (30%)", 38400, "Paid", -112, -110, -105, ML],
    [4, "change", `Change: ${changes[2].title}`, 9800, "Pending", -28, null, null, null],
    [5, "initial", "Initial Deposit (30%)", 64500, "Paid", -158, -157, -150, HA],
    [6, "initial", "Initial Deposit (30%)", 28800, "Paid", -86, -84, -72, ML],
    [7, "initial", "Initial Deposit (30%)", 17400, "Paid", -137, -135, -130, ML],
    [8, "initial", "Initial Deposit (30%)", 25050, "Pending", -4, null, null, null],
    [9, "initial", "Initial Deposit (30%)", 19200, "Awaiting Verification", -3, -1, null, null],
    [10, "initial", "Initial Deposit (30%)", 42600, "Paid", -186, -184, -178, HA],
    [11, "initial", "Initial Deposit (30%)", 26400, "Paid", -408, -406, -400, ML],
    [11, "final", "Final Project Balance", 61600, "Paid", -262, -258, -254, ML],
    [12, "initial", "Initial Deposit (30%)", 37200, "Paid", -348, -346, -340, ML],
    [12, "final", "Final Project Balance", 86800, "Paid", -215, -210, -205, HA],
    [13, "initial", "Initial Deposit (30%)", 32850, "Paid", -288, -286, -280, ML],
    [13, "final", "Final Project Balance", 76650, "Paid", -150, -146, -141, ML],
    [14, "initial", "Initial Deposit (30%)", 21360, "Paid", -263, -261, -255, HA],
    [14, "final", "Final Project Balance", 49840, "Paid", -110, -105, -100, ML]
  ].sort((a, b) => a[5] - b[5]);
  const payments = paymentRows.map((r, i) => ({
    id: i + 1, projectId: r[0], clientId: proj(r[0]).clientId, title: r[2], paymentType: r[1],
    amount: r[3], status: r[4], date: ymd(r[5]),
    ...(r[6] !== null ? { submittedDate: ymd(r[6]) } : {}),
    ...(r[4] === "Paid" ? { verifiedBy: r[8], verifiedDate: ymd(r[7]) } : {})
  }));

  /* ---------- supplier assignments ---------- */
  // [id, projectId, supplierId, qty, requestedOff, startOff, acceptedOff, status, endOff, reason]
  const assignmentRows = [
    [1, 1, 1, 3, -232, -229, -228, "Closed", -44, "Project accepted by client"],
    [2, 1, 2, 1, -194, -190, -189, "Closed", -44, "Project accepted by client"],
    [3, 2, 1, 2, -190, -186, -185, "Closed", -12, "Project accepted by client"],
    [4, 2, 3, 25, -155, -150, -149, "Closed", -12, "Project accepted by client"],
    [5, 3, 1, 2, -160, -156, -155, "Closed", -38, "Project accepted by client"],
    [6, 4, 1, 5, -104, -100, -99, "Active", null, ""],
    [7, 4, 2, 1, -64, -60, -58, "Active", null, ""],
    [8, 5, 1, 8, -149, -145, -144, "Active", null, ""],
    [9, 5, 4, 6, -135, -130, -128, "Active", null, ""],
    [10, 5, 3, 40, -114, -110, -109, "Active", null, ""],
    [11, 6, 1, 2, -69, -65, -64, "Active", null, ""],
    [12, 4, 1, 2, -1, 2, null, "Pending Supplier Approval", null, ""],
    [13, 7, 1, 1, -128, -125, -124, "Active", null, ""],
    [14, 4, 4, 4, -75, -70, null, "Rejected", null, "Rack capacity is fully allocated until next quarter and we cannot meet the requested start date."],
    [15, 6, 3, 15, -80, -70, null, "Cancelled", null, "Scope changed: the OCR engine selected after the proof of concept does not need commercial licences."],
    [16, 10, 1, 4, -173, -170, -169, "Closed", -100, `Project cancelled: ${proj(10).cancellation.reason}`],
    [17, 12, 3, 12, -334, -330, -329, "Closed", -215, "Project accepted by client"]
  ];
  const supplierAssignments = assignmentRows.map(([id, pid, sid, qty, reqOff, startOff, accOff, status, endOff, reason]) => {
    const s = suppliers.find(x => x.id === sid);
    const earlier = assignmentRows.filter(x => x[1] === pid && x[0] < id && !["Rejected", "Cancelled"].includes(x[7]));
    const earlierCost = earlier.reduce((sum, x) => sum + x[3] * suppliers.find(y => y.id === x[2]).rate, 0);
    const cap = proj(pid).supplierMonthlyBudget;
    const a = {
      id, projectId: pid, supplierId: sid, assignedBy: proj(pid).managerId,
      service: s.service, unit: s.unit, quantity: qty, rate: s.rate,
      monthlyCost: qty * s.rate, monthlyBudget: Math.max(0, cap - earlierCost),
      startDate: ymd(startOff), status, date: ymd(reqOff)
    };
    if (accOff !== null) a.acceptedDate = ymd(accOff);
    if (endOff !== null) a.endDate = ymd(endOff);
    if (status === "Closed") a.closeReason = reason;
    if (status === "Rejected") a.rejectionReason = reason;
    if (status === "Cancelled") a.cancelReason = reason;
    return a;
  });

  /* ---------- supplier statements (same rules as generateDueStatements) ---------- */
  const proratedCost = (a, month) => {
    const [year, mon] = month.split("-").map(Number);
    const days = new Date(year, mon, 0).getDate();
    const first = `${month}-01`, last = `${month}-${pad(days)}`;
    const start = (a.acceptedDate && a.startDate) ? (a.acceptedDate > a.startDate ? a.acceptedDate : a.startDate) : (a.acceptedDate || a.startDate || first);
    const end = a.endDate || last;
    if (start > last || end < first) return 0;
    const s = Math.max(1, Number((start > first ? start : first).slice(8, 10)));
    const e = Math.min(days, Number((end < last ? end : last).slice(8, 10)));
    return Math.round(a.monthlyCost * Math.max(0, e - s + 1) / days * 100) / 100;
  };
  const supplierPayments = [];
  for (const a of supplierAssignments) {
    if (!a.acceptedDate || !["Active", "Closed"].includes(a.status)) continue;
    const pct = suppliers.find(s => s.id === a.supplierId).serviceChargePercent;
    for (let month = a.acceptedDate.slice(0, 7); month <= prevMonth; month = addMonth(month)) {
      const gross = proratedCost(a, month);
      if (gross <= 0) continue;
      const charge = Math.round(gross * pct) / 100;
      const generated = `${addMonth(month)}-01`;
      const pending = month === prevMonth;
      const n = supplierPayments.length;
      supplierPayments.push({
        assignmentId: a.id, projectId: a.projectId, supplierId: a.supplierId, month,
        description: `${a.quantity} ${a.unit} — ${a.service} (${month}, prorated)`,
        grossAmount: gross, serviceCharge: Math.round(charge * 100) / 100,
        amount: Math.round((gross - charge) * 100) / 100, serviceChargePercent: pct,
        status: pending ? "Pending" : "Paid", date: generated,
        ...(pending ? {} : { paidBy: n % 3 === 0 ? HA : ML, paidDate: `${addMonth(month)}-${pad(5 + (n % 6))}` })
      });
    }
  }
  supplierPayments.sort((x, y) => x.date.localeCompare(y.date) || x.assignmentId - y.assignmentId);
  supplierPayments.forEach((p, i) => { p.id = i + 1; });
  const rm = v => "RM " + Number(v).toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  /* ---------- meetings ---------- */
  const A = id => [id, "Accepted"], P = id => [id, "Pending"], D = (id, reason) => [id, "Declined", reason];
  const meetLink = id => `https://meet.novatech-solutions.com.my/nvt-${String(id).padStart(3, "0")}`;
  // [id, projectId, organizer, title, dateOff, time, agenda, outcomes, status, extra, attendees]
  const meetingRows = [
    [1, 4, DT, "Dashboard UAT walkthrough", 1, "10:00", "Walk Lumina clinic managers through the revenue, treatment and utilisation dashboards and agree UAT scripts.", "", "Scheduled", {}, [P(1), A(DT), A(JIA), A(NAD), P(ALEX), P(BRA), A(RAVI), A(KAV)]],
    [2, 5, AZ, "Sprint 14 review and forecast accuracy check", 3, "14:00", "Demo executive dashboards, review pineapple SKU forecast accuracy and agree next sprint scope.", "", "Scheduled", {}, [A(8), A(AZ), A(RAVI), D(JIA, "Clashes with the Lumina dashboard UAT; Nadia will cover front-end updates."), P(ALEX), A(NAD), P(BRA), A(KAV)]],
    [3, 6, DT, "Customs API sandbox escalation call", 2, "11:30", "Review sandbox failure log with Harbourline's customs broker and agree escalation to the authority.", "", "Scheduled", {}, [P(9), A(DT), A(ALEX), A(ELA), A(NAD), A(RAVI), A(KAV), P(BRA)]],
    [4, 7, AZ, "Final acceptance walkthrough", 4, "15:00", "Demonstrate final build on clinic devices ahead of formal client acceptance.", "", "Scheduled", {}, [P(1), A(AZ), A(ELA), A(ALEX), A(NAD), A(KAV), A(BRA)]],
    [5, 4, 1, "Monthly steering committee", 9, "09:30", "Progress against milestones, budget status, open risks and the dentist drill-down change request.", "", "Scheduled", {}, [A(1), P(DT), P(RAVI), P(JIA), P(NAD), P(ALEX), P(BRA), P(KAV)]],
    [6, 5, 8, "Harvest-season data readiness briefing", 12, "10:00", "Confirm data feeds and dashboards for the start of the harvest season.", "", "Scheduled", {}, [A(8), P(AZ), P(RAVI), P(JIA), P(ALEX), P(NAD), P(BRA), P(KAV)]],
    [7, 6, DT, "Scope and budget review with Harbourline", 6, "16:00", "Discuss the pending cancellation request, handover options and what can be preserved for restart.", "", "Scheduled", {}, [P(9), A(DT), P(NAD), P(ALEX), P(ELA), P(RAVI), P(KAV), P(BRA)]],
    [8, 7, AZ, "Clinic managers go-live briefing", 10, "14:30", "Brief clinic managers on rollout steps and support contacts.", "", "Scheduled", {}, [P(1), A(AZ), P(ELA), P(ALEX), P(NAD), P(KAV), P(BRA)]],
    [9, 4, DT, "Cutover planning workshop", 21, "10:00", "Plan the production migration weekend, rollback criteria and communications.", "", "Scheduled", {}, [P(1), A(DT), P(RAVI), P(JIA), P(NAD), P(ALEX), P(BRA), P(KAV)]],
    [10, 4, DT, "Sprint review: migration pipeline dry run", -41, "14:00", "Review dry-run results, reconciliation report and outstanding mapping exceptions.", "Dry run migrated 98.7% of records automatically. 1,284 duplicate patients merged. Remaining exceptions assigned to clinical lead.", "Completed", {}, [A(1), A(DT), A(RAVI), A(NAD), A(JIA), A(KAV), A(ALEX), A(BRA)]],
    [11, 4, DT, "Project kick-off", -104, "10:00", "Introductions, scope, governance and data access arrangements.", "Steering committee agreed monthly. Lumina to appoint a clinical data owner and provide read-only access to legacy database.", "Completed", {}, [A(1), A(DT), A(RAVI), A(NAD), A(KAV), A(JIA), A(ALEX), A(BRA)]],
    [12, 5, AZ, "Project kick-off", -149, "10:00", "Scope, governance, data sources and success measures.", "KPIs agreed. Borneo Harvest to provide sensor access credentials and distributor contact list.", "Completed", {}, [A(8), A(AZ), A(NAD), A(RAVI), A(ALEX), A(KAV), A(JIA), A(BRA)]],
    [13, 5, AZ, "Forecast model v1 demonstration", -44, "15:00", "Demonstrate first demand forecast and backtest results.", "Model accepted as v1. Tuning needed for pineapple SKUs; seasonality features to be added.", "Completed", {}, [A(8), A(AZ), A(RAVI), A(NAD), D(KAV, "On annual leave."), A(JIA), A(ALEX), A(BRA)]],
    [14, 6, DT, "Requirements workshop with customs brokers", -70, "09:30", "Walk through current declaration process and validation pain points.", "Priority fields and HS-code rules documented. Brokers to provide 500 historical declarations for OCR testing.", "Completed", {}, [A(9), A(DT), A(NAD), A(RAVI), A(KAV), A(ALEX), A(BRA), A(ELA)]],
    [15, 6, DT, "OCR accuracy review", -18, "14:00", "Review OCR accuracy results against the 95% target.", "OCR reached 95.4% field accuracy. Handwritten HS codes flagged for manual verification step.", "Completed", {}, [A(9), A(DT), A(RAVI), A(NAD), A(ALEX), A(KAV), D(ELA, "Device testing for another client."), A(BRA)]],
    [16, 7, AZ, "Beta feedback session with clinic managers", -34, "11:00", "Collect feedback from three beta clinics.", "Feedback: add weekly hours total and sort by role. Both scheduled for 1.0.3.", "Completed", {}, [A(1), A(AZ), A(ELA), A(NAD), A(KAV), A(ALEX), A(BRA)]],
    [17, 4, DT, "Sprint planning: dashboard build", -14, "10:00", "Plan dashboard sprint and agree acceptance criteria for revenue views.", "Sprint scope agreed. Drill-down by dentist to be assessed as change request.", "Completed", {}, [A(1), A(DT), A(JIA), A(KAV), A(NAD), A(ALEX), A(RAVI), A(BRA)]],
    [18, 5, AZ, "Sensor time-zone fix review", -88, "11:00", "Review timestamp normalisation approach.", "Normalise to UTC at ingestion; display local time in dashboards.", "Completed", {}, [A(8), A(AZ), A(ALEX), A(RAVI), A(NAD), A(KAV), A(JIA), A(BRA)]],
    [19, 7, AZ, "Roster app demo", -60, "15:00", "Demo roster and shift swap flows to clinic management.", "Approved to proceed to beta. Add sorting and weekly hours.", "Completed", {}, [A(1), A(AZ), A(ELA), A(NAD), A(KAV), A(ALEX), A(BRA)]],
    [20, 6, DT, "Weekly status call", -8, "10:00", "Status, risks and sandbox access.", "Sandbox instability logged. CEISA change request raised by Harbourline.", "Completed", {}, [A(9), A(DT), A(ALEX), A(NAD), A(RAVI), D(KAV, "Out of office."), A(ELA), A(BRA)]],
    [21, 5, AZ, "Sprint 13 review", -11, "14:00", "Review sprint deliverables and Sabah distributor onboarding.", "Dashboards accepted for beta. Sabah feed raised as change request.", "Completed", {}, [A(8), A(AZ), A(RAVI), A(NAD), A(JIA), A(ALEX), A(KAV), A(BRA)]],
    [22, 6, DT, "Vendor demo: alternate OCR engine", -5, "11:00", "Optional demo of alternative OCR vendor.", "", "Cancelled", { cancelReason: "Customs broker asked to postpone until the sandbox issue is resolved.", cancelledBy: DT, cancelledDate: ymd(-7) }, [D(9, "Prefer to wait until the sandbox is stable."), A(DT), A(RAVI), A(NAD)]],
    [23, 5, AZ, "Workshop: Sabah distributor onboarding", -3, "10:00", "Map Sabah distributor file format.", "", "Cancelled", { cancelReason: "Distributor representative unavailable; a new invitation will follow once the format spec is received.", cancelledBy: AZ, cancelledDate: ymd(-5) }, [A(8), A(AZ), A(NAD), A(RAVI)]],
    [24, 3, DT, "Post-launch review", -37, "10:00", "Review adoption and support metrics one week after launch.", "", "Project Closed", { closedReason: "Project accepted by client" }, [A(1), A(DT), A(NAD), A(JIA), A(BRA)]],
    [25, 2, AZ, "Hypercare check-in", -8, "11:00", "Check-in after launch.", "", "Project Closed", { closedReason: "Project accepted by client" }, [A(10), A(AZ), A(ELA), A(JIA)]],
    [26, 10, DT, "Booking engine UX review", -98, "14:00", "Review booking engine UX concepts with Aurora.", "", "Cancelled", { cancelReason: "Project cancelled: Aurora's owners have decided to move to a hotel-chain booking platform.", cancelledBy: DT, cancelledDate: ymd(-100) }, [A(11), A(DT), A(KAV), A(NAD)]]
  ];
  const meetings = [];
  const meetingInvitations = [];
  for (const [id, pid, org, title, off, time, notes, outcomes, status, extra, attendees] of meetingRows) {
    meetings.push({
      id, projectId: pid, createdBy: org, title, date: ymd(off), time, notes,
      url: id % 4 === 0 ? "" : meetLink(id), outcomes, status, ...extra
    });
    const list = attendees.some(x => x[0] === org) ? attendees : [A(org), ...attendees];
    for (const [userId, st, reason] of list) {
      const responded = st !== "Pending";
      meetingInvitations.push({
        id: meetingInvitations.length + 1, meetingId: id, userId,
        status: userId === org ? "Accepted" : st, reason: reason || "",
        ...(responded && userId !== org ? { responseDate: ymd(Math.min(off, 0) - 2) } : {})
      });
    }
  }

  /* ---------- project messages ---------- */
  // [key, projectId, from, to, subject, body, off, time, replyToKey]
  const messageRows = [
    ["a1", 4, 1, DT, "Dashboard UAT walkthrough", "Hi Daniel, our clinic managers are free from Wednesday. Can you confirm the UAT environment is ready and whether a walkthrough can be booked before then? Wan Ting from Subang would like to join.", -3, "09:12", null],
    ["a2", 4, DT, 1, "Re: Dashboard UAT walkthrough", "Hi Sarah, the UAT environment is up with last week's data. I have booked a walkthrough for tomorrow at 10:00 and added Wan Ting to the invitation. Jia Hao is fixing a slow revenue query beforehand.", -2, "10:45", "a1"],
    ["a3", 4, DT, JIA, "Revenue view performance", "The 11-year revenue by clinic view is timing out on the UAT data set. Can you try pre-aggregated monthly summaries? We need it working before the walkthrough.", -5, "15:20", null],
    ["a4", 4, JIA, DT, "Re: Revenue view performance", "I prototyped monthly aggregates and query time dropped from 38s to under 4s. I will push it to staging tomorrow morning and log the original timeout in the issue tracker.", -4, "09:05", "a3"],
    ["a5", 4, NAD, DT, "Training guide ready for review", "The staff data dictionary and training guide are submitted for your review. It includes the new treatment code mapping and screenshots of the dashboards.", -2, "16:30", null],
    ["a6", 4, DT, ALEX, "Audit log retention", "Before you finalise the audit table schema, please confirm that a 7-year retention period matches Lumina's policy.", -8, "11:10", null],
    ["a7", 4, ALEX, DT, "Re: Audit log retention", "Confirmed with Lumina's compliance contact. We will keep 7 years, using an append-only table partitioned by month. First implementation is in review this week.", -7, "14:40", "a6"],
    ["a8", 4, 1, DT, "Approval for audit logging change", "Thank you for the impact assessment. I have approved the audit logging change. Please issue the invoice so our finance team can process it this month.", -29, "10:15", null],
    ["a9", 4, DT, 1, "Re: Approval for audit logging change", "Thanks Sarah. The change payment has been raised under Payments and Finance will follow up. We have added 7 days to the deadline as agreed.", -29, "11:40", "a8"],
    ["b1", 5, 8, AZ, "Pineapple forecast accuracy", "Our commercial team saw the backtest results. 78% accuracy against the 85% target is concerning ahead of the harvest season. What is the plan to close the gap?", -4, "08:50", null],
    ["b2", 5, AZ, 8, "Re: Pineapple forecast accuracy", "Hi Farhan, Ravi is retraining the model with weather and farm-gate price features and expects to reach about 86% by the end of the sprint. We will show backtest results at Thursday's sprint review.", -4, "13:25", "b1"],
    ["b3", 5, AZ, NAD, "Sabah distributor cutoff column", "Three feeds are missing the weekly cutoff column and it blocks the forecast. Can you get the specification from the Sabah distributor?", -9, "10:00", null],
    ["b4", 5, NAD, AZ, "Re: Sabah distributor cutoff column", "I called their operations lead. The specification arrives on Monday. I drafted a fallback mapping so Ravi can continue testing.", -8, "17:05", "b3"],
    ["b5", 5, AZ, JIA, "Scorecard weighting", "Farhan's team confirmed that on-time delivery must carry 40% of the supplier score. Please adjust the weighting and resubmit.", -6, "11:30", null],
    ["b6", 5, JIA, AZ, "Re: Scorecard weighting", "Updated to the agreed 40/25/20/15 split. I am running the scorecard tests now and will resubmit for review today.", -5, "09:45", "b5"],
    ["b7", 5, RAVI, AZ, "Staging cluster capacity", "Backtesting jobs are saturating the staging cluster. Could we request one more node from DataCore for the next three weeks?", -3, "14:15", null],
    ["b8", 5, AZ, RAVI, "Re: Staging cluster capacity", "Approved in principle. It fits within the project's supplier monthly cap. I will raise the supplier request and confirm with DataCore.", -3, "15:00", "b7"],
    ["c1", 6, 9, DT, "Project pause - budget freeze", "Daniel, as discussed on our call, Harbourline has frozen discretionary IT spend until Q2. I have submitted a cancellation request in the system. We would like to resume once budgets reopen.", -3, "09:30", null],
    ["c2", 6, DT, 9, "Re: Project pause - budget freeze", "Understood, Priya. I will review the request this week and prepare a handover pack of everything completed so far, so a restart is straightforward.", -3, "11:00", "c1"],
    ["c3", 6, DT, ALEX, "Customs sandbox 503 errors", "Please log every failed submission with timestamps. I will escalate to the customs authority's technical contact.", -7, "10:20", null],
    ["c4", 6, ALEX, DT, "Re: Customs sandbox 503 errors", "23 failures logged over the last 5 days, attached as a CSV in the project documents. I am running a nightly retry job to confirm the pattern.", -6, "16:10", "c3"],
    ["c5", 6, NAD, DT, "Second approver for high-value declarations", "Brokers confirmed declarations above RM 500,000 need a second approver. I have raised it as an issue; it adds about 3 days to the workflow build.", -4, "13:45", null],
    ["d1", 7, AZ, 1, "Final delivery submitted for acceptance", "Hi Sarah, all deliverables for the rostering app are complete and submitted for your acceptance. The release is on all clinic devices and the issue tracker is clear.", -1, "09:40", null],
    ["d2", 7, 1, AZ, "Re: Final delivery submitted for acceptance", "Thanks Amirah. We will walk through it with the clinic managers on Friday and confirm acceptance afterwards.", -1, "14:20", "d1"],
    ["d3", 7, 1, AZ, "Beta feedback summary", "Clinic managers love the shift swap feature. Two requests: show total weekly hours on the roster and allow sorting by staff role.", -34, "15:10", null],
    ["d4", 7, AZ, 1, "Re: Beta feedback summary", "Thanks Sarah. Weekly hours and sorting by role are both in release 1.0.3, which goes to the beta clinics next week.", -33, "09:20", "d3"],
    ["e1", 2, 10, AZ, "Final invoice question", "Thank you for a great launch. Could our finance team split the final invoice into two instalments?", -12, "10:30", null],
    ["e2", 2, AZ, 10, "Re: Final invoice question", "Congratulations on the launch, Wei Jie. Standard terms are a single payment, but I have asked Finance whether two instalments can be approved and they will contact you directly.", -11, "09:10", "e1"],
    ["f1", 3, DT, 1, "Booking system handover pack", "Sarah, the admin guide, runbook and support contacts are in the project documents. Please share with the clinic managers before the warranty period begins.", -40, "10:05", null],
    ["f2", 3, 1, DT, "Re: Booking system handover pack", "Received, thank you. The clinics are already seeing fewer no-shows. We will feed back any issues during the warranty period.", -39, "11:25", "f1"],
    ["g1", 1, 9, DT, "Warranty support contact", "Daniel, who should our dispatchers contact for support during the 60-day warranty?", -48, "09:00", null],
    ["g2", 1, DT, 9, "Re: Warranty support contact", "Priya, please email support@novatech-solutions.com.my with the project reference NVT-" + ymd(-234).slice(0, 4) + "-0001. Urgent issues are routed to me directly.", -48, "10:30", "g1"]
  ];
  const sortedMsgs = [...messageRows].sort((x, y) => (ymd(x[6]) + x[7]).localeCompare(ymd(y[6]) + y[7]));
  const msgId = {};
  sortedMsgs.forEach((r, i) => { msgId[r[0]] = i + 1; });
  const messages = sortedMsgs.map(r => ({
    id: msgId[r[0]], projectId: r[1], from: r[2], to: r[3], subject: r[4], body: r[5],
    ...(r[8] ? { replyTo: msgId[r[8]] } : {}), date: ts(r[6], r[7])
  })).reverse(); // newest first, as the app stores them

  /* ---------- documents ---------- */
  const MIME = { md: "text/markdown", csv: "text/csv", txt: "text/plain" };
  // [projectId, uploadedBy, title, filename, off, content]
  const documentRows = [
    [1, DT, "Fleet Tracking Requirements Specification v3", "Fleet-Tracking-Requirements-v3.md", -225, "## Scope\n- Live map for 74 vehicles\n- Route playback for 90 days\n- ETA alerts by email and SMS\n- Customer tracking links\n\n## Out of scope\nDriver payroll integration."],
    [1, KAV, "Dispatcher Portal Design Notes", "Dispatcher-Portal-Design-Notes.md", -200, "Map-first layout with a collapsible vehicle list. Colour-coded status: moving, idle, offline, alert. All interactions keyboard accessible."],
    [1, RAVI, "GPS Ingestion API Reference", "GPS-Ingestion-API.md", -150, "POST /v1/positions accepts batches of up to 500 points. Devices authenticate with rotating keys. Duplicates are discarded using device ID and timestamp."],
    [1, DT, "UAT Sign-off Record", "UAT-Signoff-Record.txt", -60, "Harbourline Logistics accepted the fleet tracking portal after UAT with 20 vehicles. All severity 1 and 2 defects closed."],
    [1, NAD, "Dispatcher Training Guide", "Dispatcher-Training-Guide.md", -57, "1. Signing in\n2. Reading the live map\n3. Handling geofence alerts\n4. Sending tracking links to customers\n5. Monthly utilisation report"],
    [2, AZ, "Loyalty Rules Matrix", "Loyalty-Rules-Matrix.csv", -180, "tier,points_per_ringgit,birthday_bonus,expiry_months\nBronze,1,50,12\nSilver,1.25,100,12\nGold,1.5,200,18"],
    [2, BRA, "Device Compatibility Test Results", "Device-Test-Results.csv", -40, "device,os,result,notes\nSamsung Galaxy A54,Android 14,Pass,\niPhone 13,iOS 17,Pass,\nXiaomi Redmi Note 12,Android 13,Pass,Slow first load fixed\nHuawei P40,HarmonyOS 3,Pass,"],
    [2, ELA, "App Store Release Checklist", "App-Store-Release-Checklist.md", -20, "- [x] Privacy policy URL\n- [x] Screenshots for 6.7 inch and 5.5 inch devices\n- [x] Payment sandbox disabled\n- [x] Support email configured"],
    [3, DT, "Booking System Admin Guide", "Booking-Admin-Guide.md", -41, "Covers clinic calendars, dentist schedules, blocking slots, waitlist rules and reminder templates."],
    [3, BRA, "Regression Test Report", "Regression-Test-Report.md", -50, "212 scenarios executed, 209 passed, 3 minor cosmetic defects closed before go-live."],
    [4, DT, "Migration Plan and Cutover Runbook (draft)", "Migration-Plan-and-Cutover-Runbook.md", -45, "Cutover weekend plan: freeze legacy writes Friday 8pm, final delta load Saturday, validation Sunday, switch DNS Monday 6am. Rollback decision point at Sunday 4pm."],
    [4, RAVI, "Data Mapping Workbook", "Data-Mapping-Workbook.csv", -100, "legacy_table,legacy_field,target_table,target_field,transform\npatients,pt_nric,patient,national_id,normalise\npatients,pt_dob,patient,date_of_birth,iso_date\nvisits,v_code,treatment,treatment_code,map_standard"],
    [4, RAVI, "Duplicate Reconciliation Report", "Duplicate-Reconciliation-Report.md", -60, "1,284 duplicate patient pairs identified; all merged after clinical lead review. 36 pairs retained as separate persons with manual notes."],
    [4, KAV, "Dashboard Design Specification", "Dashboard-Design-Specification.md", -75, "Three dashboards: clinic revenue, treatment mix and chair utilisation. Filter by clinic, dentist group and period."],
    [4, ALEX, "Audit Logging Design", "Audit-Logging-Design.md", -22, "Append-only audit table partitioned by month, 7-year retention, signed hashes per day. Role matrix: dentist, receptionist, clinic manager, auditor."],
    [4, NAD, "Staff Data Dictionary (draft)", "Staff-Data-Dictionary-draft.csv", -3, "field,description,owner\npatient.national_id,NRIC or passport number,Front desk\ntreatment.treatment_code,Standard treatment code,Clinical lead\nvisit.chair_hours,Hours chair occupied,Clinic manager"],
    [5, AZ, "Project Charter and KPI Sheet", "Project-Charter-and-KPIs.md", -148, "Targets: spoilage down 12%, forecast accuracy above 85%, supplier on-time delivery visibility for all 12 distributors."],
    [5, RAVI, "Data Lake Architecture", "Data-Lake-Architecture.md", -130, "Raw, curated and serving zones. Sensors stream via MQTT to a queue; farm and distributor files land daily and are validated before curation."],
    [5, KAV, "Dashboard Style Guide", "Dashboard-Style-Guide.md", -76, "Palette, typography and chart rules. Minimum contrast ratio 4.5:1 for text and 3:1 for chart elements."],
    [5, ALEX, "Sensor Alert Rules", "Sensor-Alert-Rules.csv", -48, "product,min_c,max_c,duration_minutes\nChilled produce,2,6,15\nFrozen,-22,-16,20\nPineapple,7,10,30"],
    [5, RAVI, "Forecast Backtest Results", "Forecast-Backtest-Results.csv", -6, "sku_group,accuracy_pct,target_pct\nPalm oil,91,85\nPineapple,78,85\nPepper,88,85\nCocoa,86,85"],
    [6, DT, "Customs Declaration Field Specification", "Customs-Declaration-Fields.csv", -70, "field,required,validation\nHS code,Yes,8 or 10 digits against tariff list\nConsignee,Yes,Registered importer\nDeclared value,Yes,Positive, currency converted to MYR"],
    [6, RAVI, "OCR Accuracy Report", "OCR-Accuracy-Report.csv", -20, "field,accuracy_pct\nHS code,93.8\nConsignee,97.2\nDeclared value,96.5\nOverall,95.4"],
    [6, ALEX, "Sandbox Failure Log", "Sandbox-Failure-Log.csv", -6, "date,submissions,failures,error\nMon,12,3,503\nTue,9,2,503\nWed,14,3,503\nThu,10,2,503"],
    [6, NAD, "High-value Approval Rules (draft)", "High-value-approval-rules.md", -4, "Declarations above RM 500,000 require a second approver with senior broker role; approval within 4 working hours."],
    [7, AZ, "Roster Rules Specification", "Roster-Rules-Specification.md", -128, "Rules: maximum 6 consecutive days, 11 hours rest between shifts, swaps require manager approval, public holiday cover list."],
    [7, BRA, "Device Test Matrix", "Device-Test-Matrix.csv", -14, "device,os,result\nPixel 7,Android 14,Pass\nGalaxy S23,Android 14,Pass\niPhone 12,iOS 17,Pass\niPhone SE,iOS 16,Pass"],
    [7, ELA, "Release Notes 1.0.4", "Release-Notes-1.0.4.md", -8, "- Weekly hours total on roster\n- Sort by staff role\n- Faster push notifications for approved swaps\n- Fixed leave calendar week start"],
    [7, NAD, "Clinic Manager Guide", "Clinic-Manager-Guide.md", -4, "Creating a roster, approving swaps, checking coverage warnings and exporting a monthly roster."],
    [10, DT, "Discovery Findings", "Discovery-Findings.md", -160, "Direct bookings were 9% of reservations. OTA commissions averaged 17%. Target 25% direct within a year."],
    [10, DT, "Cancellation Handover Pack", "Cancellation-Handover-Pack.md", -99, "Includes UX concepts, rate service prototype and integration notes so work can be resumed later."],
    [11, AZ, "POS Store Rollout Plan", "POS-Store-Rollout-Plan.md", -330, "Kepong flagship first, then Sri Damansara and Rawang. Weekend cutover with paper fallback."],
    [12, DT, "Buyer Audit Export Specification", "Buyer-Audit-Export.md", -250, "One export per shipment: batch IDs, estates, harvest dates, processing dates and handling events."],
    [13, AZ, "Guest App Pilot Report", "Guest-App-Pilot-Report.md", -192, "200 guests, 71% used mobile check-in, average check-in time down from 6 minutes to 2."],
    [14, DT, "Warehouse Pilot Results", "Warehouse-Pilot-Results.md", -192, "Receiving accuracy rose from 97.1% to 99.6% on the pilot dock doors."]
  ];
  const documents = documentRows.map((r, i) => {
    const [pid, by, title, filename, off, content] = r;
    const ext = filename.split(".").pop();
    const pr = proj(pid), who = users.find(u => u.id === by).name;
    const text = ext === "csv" ? content :
      `${ext === "md" ? "# " : ""}${title}\n\nProject: ${pr.title} (${pr.reference})\nPrepared by: ${who}\nDate: ${ymd(off)}\n\n${content}\n`;
    return {
      id: i + 1, projectId: pid, uploadedBy: by, title, filename,
      dataUrl: seedTextFile(MIME[ext], text), mime: MIME[ext], date: ymd(off)
    };
  }).sort((a, b) => a.date.localeCompare(b.date)).map((d, i) => ({ ...d, id: i + 1 }));

  /* ---------- feedback ---------- */
  // [projectId, clientId, quality, communication, delivery, overall, comment, off]
  const feedbackRows = [
    [11, 27, 4, 4, 4, 4, "The new POS is faster and the stock transfers saved us a lot of phone calls between stores. A couple of small report tweaks were needed after launch, but the team fixed them quickly.", -250],
    [12, 8, 5, 5, 5, 5, "The traceability portal got us through our first buyer audit in a single afternoon. Communication was excellent and the team understood estate operations.", -205],
    [13, 11, 4, 5, 4, 4, "Guests are using mobile check-in every day. Project updates were clear and honest. The launch slipped by one week but the quality made up for it.", -140],
    [14, 9, 5, 5, 4, 5, "Receiving accuracy improved straight away. Brandon's testing caught edge cases on our damaged labels before they became problems.", -100],
    [1, 9, 5, 4, 5, 5, "Our dispatchers rely on the live map every shift now. The geofence change was handled professionally and the pilot was well run.", -35],
    [3, 1, 5, 5, 4, 5, "No-shows dropped from 14% to about 5% within six weeks of go-live and our front desk is spending far less time on the phone. Daniel kept us informed at every step.", -28]
  ];
  const feedback = feedbackRows.map((r, i) => ({
    id: i + 1, projectId: r[0], clientId: r[1], quality: r[2], communication: r[3], delivery: r[4],
    rating: r[5], comment: r[6], date: ymd(r[7])
  })).sort((a, b) => b.date.localeCompare(a.date)).map((f, i) => ({ ...f, id: i + 1 }));

  /* ---------- notifications ---------- */
  const pt = id => proj(id).title;
  const sup = id => suppliers.find(s => s.id === id);
  // [userId, title, message, target, off, time, read]
  const notificationRows = [
    // Sarah Lim (client)
    [1, "Project ready for acceptance", `${pt(7)} has been completed and submitted for your final review.`, "projects", -1, "09:41", false],
    [1, "New project message", `${pt(4)}: Re: Dashboard UAT walkthrough`, "messages", -2, "10:46", false],
    [1, "Meeting invitation", `Dashboard UAT walkthrough, ${ymd(1)} at 10:00.`, "meetings", -2, "10:50", false],
    [1, "Change impact awaiting approval", `${pt(4)}: ${changes[3].title}; cost ${rm(14200)}, delay 10 days.`, "changes", -4, "16:20", false],
    [1, "Proposal awaiting approval", `${requests[15].title}: ${rm(98500)}.`, "proposals", -5, "11:05", false],
    [1, "Project milestone planned", `${pt(4)}: Production cutover due ${ymd(34)}`, "milestones", -20, "09:15", true],
    [1, "Payment due", `${pt(4)}: Change: ${changes[2].title}, ${rm(9800)} is awaiting payment.`, "payments", -28, "14:00", false],
    [1, "New project document", `${pt(4)}: Migration Plan and Cutover Runbook (draft) uploaded by Daniel Tan`, "documents", -45, "10:10", true],
    [1, "Milestone completed", `${pt(4)}: Migration pipeline dry run`, "milestones", -41, "17:30", true],
    [1, "Payment verified", `Final Project Balance: ${rm(52150)} received.`, "payments", -30, "10:00", true],
    [1, "Meeting reminder", `Sprint planning: dashboard build starts in 24 hours or less (${ymd(-14)} at 10:00).`, "meetings", -15, "10:00", true],
    // Daniel Tan (manager)
    [2, "New project request", `Sarah Lim submitted ${requests[19].title}.`, "requests", -1, "08:05", false],
    [2, "New project request", `Priya Nair submitted ${requests[20].title}.`, "requests", 0, "08:10", false],
    [2, "Project cancellation approval required", `${pt(6)}: Harbourline has frozen discretionary IT spending until Q2.`, "projects", -3, "09:31", false],
    [2, "Task awaiting approval", `Nadia Yusof submitted ${tasks.find(t => t.id === taskIdByKey["4g"]).title}.`, "tasks", -2, "16:31", false],
    [2, "Change evaluation required", `${pt(4)}: Password-protect exported CSV reports.`, "changes", -1, "13:12", false],
    [2, "Project issue reported", `${pt(4)}: Dashboard queries time out on 11-year revenue view`, "issues", -3, "15:20", true],
    [2, "Change evaluation required", `${pt(6)}: Indonesian customs (CEISA) format support.`, "changes", -8, "10:25", true],
    [2, "Supplier rejected request", `DataCore Infrastructure Sdn Bhd: Rack capacity is fully allocated until next quarter.`, "supplierAssignments", -73, "09:55", true],
    [2, "Project accepted", `${pt(3)} has been accepted by the client.`, "projects", -38, "11:20", true],
    [2, "Proposal expired", `${requests[17].title}: client approval deadline passed.`, "proposals", -41, "00:05", true],
    [2, "Meeting invitation accepted", `Sarah Lim accepted Sprint planning: dashboard build.`, "meetings", -14, "08:30", true],
    // Alex Wong (developer)
    [3, "Meeting invitation", `Dashboard UAT walkthrough, ${ymd(1)} at 10:00.`, "meetings", -2, "10:50", false],
    [3, "Meeting invitation", `Sprint 14 review and forecast accuracy check, ${ymd(3)} at 14:00.`, "meetings", -3, "13:30", false],
    [3, "Task schedule updated", `Customs authority API integration: ${ymd(-30)} to ${ymd(-3)}`, "tasks", -9, "09:50", false],
    [3, "New project message", `${pt(4)}: Re: Audit log retention`, "messages", -7, "14:41", true],
    [3, "New task assigned", `Role-based access control and audit logging, ${pt(4)}`, "tasks", -26, "09:00", true],
    [3, "Task approved", `Sensor alerting rules and thresholds was approved by the Project Manager.`, "tasks", -49, "10:40", true],
    [3, "Project issue reported", `${pt(6)}: Customs sandbox returns intermittent 503 errors`, "issues", -7, "16:30", true],
    // Michelle Lee and Hafiz Abdullah (finance)
    [4, "Payment needs verification", `${pt(9)}: ${rm(19200)}.`, "payments", -1, "15:30", false],
    [4, "Initial deposit created", `${pt(8)}: ${rm(25050)}.`, "payments", -4, "11:45", false],
    [4, "Project cancellation requested", `${pt(6)}: pending approval and financial review.`, "payments", -3, "09:32", false],
    [4, "Final invoice created", `${pt(2)}: ${rm(64400)} is due.`, "payments", -12, "10:20", true],
    [4, "Change payment created", `${pt(4)}: ${rm(9800)}.`, "payments", -28, "10:55", true],
    [4, "Supplier service ended", `DataCore Infrastructure Sdn Bhd: calculate outstanding charges.`, "supplierPayments", -44, "09:15", true],
    [4, "Cancelled project requires financial reconciliation", `${pt(10)}: retain invoices, review payments and supplier charges; no automatic refunds.`, "payments", -100, "12:00", true],
    [20, "Payment needs verification", `${pt(9)}: ${rm(19200)}.`, "payments", -1, "15:30", false],
    [20, "Initial deposit created", `${pt(8)}: ${rm(25050)}.`, "payments", -4, "11:45", true],
    [20, "Project cancellation requested", `${pt(6)}: pending approval and financial review.`, "payments", -3, "09:32", false],
    // Jason Ng (supplier, CloudSphere)
    [5, "New supplier service request", `${pt(4)}: 2 Hosting Instance at ${rm(800)}/month.`, "supplierAssignments", -1, "11:15", false],
    [5, "Supplier assignment closed", `${pt(2)}: Your Cloud Hosting assignment has ended.`, "supplierAssignments", -12, "11:30", true],
    [5, "Supplier registration approved", `CloudSphere Ltd: Approved.`, "registration", -325, "10:00", true],
    // Rachel Goh and Vincent Lau (management)
    [6, "Project completed", `${pt(2)} has been accepted.`, "projects", -12, "11:30", false],
    [6, "New client feedback", `${pt(3)}: 5/5 stars.`, "feedback", -28, "16:00", false],
    [6, "New client feedback", `${pt(1)}: 5/5 stars.`, "feedback", -35, "09:50", true],
    [6, "Project completed", `${pt(3)} has been accepted.`, "projects", -38, "11:20", true],
    [6, "Project completed", `${pt(1)} has been accepted.`, "projects", -44, "10:45", true],
    [21, "Project completed", `${pt(2)} has been accepted.`, "projects", -12, "11:30", true],
    [21, "New client feedback", `${pt(3)}: 5/5 stars.`, "feedback", -28, "16:00", false],
    // System Admin
    [7, "Supplier registration pending", `InsightEdge Consulting requires approval.`, "suppliers", -9, "14:25", false],
    [7, "Supplier registration pending", `QuickByte Hosting Sdn Bhd requires approval.`, "suppliers", -62, "10:05", true],
    [7, "Supplier registration pending", `DataCore Infrastructure Sdn Bhd requires approval.`, "suppliers", -222, "09:40", true],
    // Other clients
    [8, "Change impact awaiting approval", `${pt(5)}: ${changes[6].title}; cost ${rm(6400)}, delay 5 days.`, "changes", -6, "10:10", false],
    [8, "Meeting invitation", `Harvest-season data readiness briefing is scheduled for ${ymd(12)} at 10:00.`, "meetings", -1, "09:00", true],
    [8, "Initial deposit required", `${pt(9)}: please open Client Payments and submit the 30% initial deposit before work begins.`, "payments", -3, "12:10", true],
    [9, "Project request reviewed", `${requests[21].title}: Rejected.`, "requests", -38, "15:00", true],
    [9, "Project cancellation approval required", `${pt(6)}: waiting for Daniel Tan's decision.`, "projects", -3, "09:40", true],
    [10, "Final payment due", `${pt(2)}: ${rm(64400)} is now due.`, "payments", -12, "10:20", false],
    [10, "Initial deposit required", `${pt(8)}: please open Client Payments and submit the 30% initial deposit before work begins.`, "payments", -4, "11:46", false],
    [10, "Proposal awaiting approval", `${requests[14].title}: ${rm(76800)}.`, "proposals", -7, "14:05", false],
    [11, "Project request reviewed", `${requests[18].title}: Accepted.`, "requests", -3, "10:30", false],
    [11, "Proposal expired", `${requests[17].title} was not approved by ${ymd(-41)}.`, "proposals", -41, "00:05", true],
    [27, "Final payment verified", `Final Project Balance: ${rm(61600)} received.`, "payments", -254, "10:00", true],
    // Other staff
    [12, "Task awaiting approval", `Alex Wong submitted Scheduled report exports.`, "tasks", -1, "17:40", false],
    [12, "Proposal approved", `${pt(9)} awaits initial payment.`, "projects", -3, "12:11", false],
    [12, "Project issue reported", `${pt(5)}: Forecast accuracy below target for pineapple SKUs`, "issues", -5, "12:30", true],
    [12, "Project ready", `All tasks approved for ${pt(7)}; it can now be submitted to the client.`, "projects", -2, "09:00", true],
    [13, "Meeting invitation", `Dashboard UAT walkthrough, ${ymd(1)} at 10:00.`, "meetings", -2, "10:50", true],
    [14, "Meeting invitation", `Sprint 14 review and forecast accuracy check, ${ymd(3)} at 14:00.`, "meetings", -3, "13:30", false],
    [15, "Task corrections required", `Supplier performance scorecards: Scorecard weights do not match the agreed KPI sheet.`, "tasks", -4, "11:31", false],
    [16, "Task approved", `Clinic manager onboarding guide was approved by the Project Manager.`, "tasks", -4, "10:00", true],
    [17, "Meeting invitation", `Customs API sandbox escalation call, ${ymd(2)} at 11:30.`, "meetings", -3, "13:40", false],
    [18, "New task assigned", `Officer mobile scanner companion, ${pt(6)}`, "tasks", -15, "09:20", true]
  ];
  // Supplier statement notifications for the latest billing batches
  const prev2 = (() => { const d = new Date(anchor.getFullYear(), anchor.getMonth() - 2, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; })();
  for (const st of supplierPayments) {
    const uid = sup(st.supplierId).userId;
    const project = pt(st.projectId);
    if (st.status === "Pending") {
      notificationRows.push([uid, "Monthly statement ready", `${project}: gross ${rm(st.grossAmount)}, charge ${rm(st.serviceCharge)}, net ${rm(st.amount)} for ${st.month}.`, "supplierPayments", -(Number(ymd(0).slice(8, 10)) - 1), "00:10", false]);
    } else if (st.month === prev2) {
      const paidOff = Math.min(0, Math.round((new Date(`${st.paidDate}T12:00:00`) - anchor) / 86400000));
      notificationRows.push([uid, "Supplier payment completed", `${project}: ${rm(st.amount)} marked paid.`, "supplierPayments", paidOff, "11:00", true]);
    }
  }
  const sortedNotes = notificationRows
    .map(r => ({ uid: r[0], title: r[1], message: r[2], target: r[3], date: ts(r[4], r[5]), read: r[6] }))
    .sort((a, b) => a.date.localeCompare(b.date));
  const notifications = sortedNotes.map((x, i) => ({
    id: i + 1, userId: x.uid, title: x.title, message: x.message, target: x.target, read: x.read, date: x.date
  })).reverse();

  /* ---------- activity log ---------- */
  // [userId, message, off]
  const activityRows = [
    [1, "Request submitted", -1], [DT, "Task approved", -3], [ALEX, "Progress saved", -2], [AZ, "Task approved", -4],
    [9, "Cancellation requested; awaiting other party's approval", -3], [ML, "Payment verified", -30], [HA, "Payment verified", -36],
    [DT, "Change evaluated", -4], [1, "Meeting accepted", -14], [AZ, "Completed project submitted for client acceptance", -1],
    [DT, "Completed project accepted and closed", -38], [1, "Proposal approved", -112], [10, "Proposal approved", -4],
    [8, "Proposal approved", -3], [DT, "Proposal sent", -5], [AZ, "Proposal sent", -7], [RAVI, "Task submitted for review", -62],
    [JIA, "Progress saved", -1], [BRA, "Issue reported", -50], [DT, "Issue resolved", -62], [ALEX, "Issue reported", -7],
    [5, "Supplier assignment accepted", -99], [22, "Supplier assignment accepted", -58], [7, "Supplier approved", -325],
    [7, "Documents and partnership charge reviewed", -300], [ML, "Supplier payment recorded", -25], [HA, "Supplier payment recorded", -26],
    [1, "Feedback submitted", -28], [9, "Feedback submitted", -35], [AZ, "Meeting scheduled", -6], [DT, "Meeting scheduled", -4],
    [DT, "Supplier request sent", -1], [AZ, "Milestone completed", -44], [DT, "Milestone completed", -41]
  ];
  const activity = activityRows
    .map(r => ({ userId: r[0], message: r[1], date: ymd(r[2]) }))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((x, i) => ({ id: i + 1, ...x }))
    .reverse();

  return {
    seedVersion: SEED_VERSION,
    settings: { company: "NovaTech Solutions", support: "support@novatech-solutions.com.my", disabled: {}, testMode: false, testDate: "" },
    users, requests, proposals, projects, tasks, milestones, issues, messages, changes,
    meetings, meetingInvitations, documents, payments, suppliers, supplierAssignments,
    supplierPayments, feedback, notifications, activity
  };
}
