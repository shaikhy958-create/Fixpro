import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, addDoc, query, where, getDocs, onSnapshot, orderBy, limit, doc, setDoc, updateDoc, increment } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { serviceAreas, appliances, usedAppliances, statusSteps } from "./data.js";

const OWNER_WA = "918081385059", FORMSPREE_URL = "https://formspree.io/f/mkjbnzgq", BASE_URL = "https://shaikhy958-create.github.io/Fixpro/";
const db = getFirestore(initializeApp({
  apiKey: "AIzaSyBK37MLCpWmBk-iuIakqf1kb2EiqsKffEc",
  authDomain: "fixpro-99cbe.firebaseapp.com",
  projectId: "fixpro-99cbe",
  storageBucket: "fixpro-99cbe.firebasestorage.app",
  messagingSenderId: "1031988314537",
  appId: "1:1031988314537:web:7a4e265042b565cf78c4b8"
}));

if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));

// ANALYTICS (VISITS & INSTALLS)
const statsRef = doc(db, "analytics", "stats");
if (!sessionStorage.getItem("fp_v")) { sessionStorage.setItem("fp_v", "1"); setDoc(statsRef, { visits: increment(1) }, { merge: true }).catch(() => {}); }
window.addEventListener("appinstalled", () => { if (!localStorage.getItem("fp_inst")) { localStorage.setItem("fp_inst", "1"); setDoc(statsRef, { installs: increment(1) }, { merge: true }).catch(() => {}); } });

// REFERRAL CAPTURE
const urlRef = (new URLSearchParams(window.location.search).get("ref") || "").replace(/[^a-zA-Z0-9]/g, "");
if (urlRef && !localStorage.getItem("fixpro_ref")) localStorage.setItem("fixpro_ref", urlRef);
let savedRef = localStorage.getItem("fixpro_ref") || "";

// INSTALL BUTTON
let deferredPrompt = null;
if (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true) document.getElementById("perm-install-btn").classList.add("hidden");
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferredPrompt = e; });
window.handleInstallClick = async () => {
  if (deferredPrompt) { deferredPrompt.prompt(); const { outcome } = await deferredPrompt.userChoice; if (outcome === "accepted") document.getElementById("perm-install-btn").classList.add("hidden"); deferredPrompt = null; }
  else document.getElementById("install-modal").classList.remove("hidden");
};
window.closeModal = (id) => document.getElementById(id).classList.add("hidden");

// PHONE REGISTRATION & AUTO-RESTORE AFTER REINSTALL
function cleanPhone(p) { return (p || "").replace(/\D/g, "").slice(-10); }
function isValidPhone(p) { return /^[6-9]\d{9}$/.test(p) && !/^(\d)\1{9}$/.test(p); }
let savedPhone = cleanPhone(localStorage.getItem("fixpro_user_phone") || ""), savedName = localStorage.getItem("fixpro_user_name") || "";

function applyUserUI() {
  if (savedPhone) { document.getElementById("user-phone-pill").innerText = `+91 ${savedPhone}`; document.getElementById("inp-phone").value = savedPhone; document.getElementById("buy-phone").value = savedPhone; document.getElementById("prof-phone").innerText = `+91 ${savedPhone}`; }
  const n = savedName || "FixPro Customer";
  document.getElementById("prof-name").innerText = n; document.getElementById("prof-avatar").innerText = n.charAt(0).toUpperCase();
  if (savedName) { document.getElementById("inp-name").value = savedName; document.getElementById("buy-name").value = savedName; document.getElementById("rev-name").value = savedName; }
}
window.openRegModal = () => { document.getElementById("reg-phone").value = savedPhone; document.getElementById("reg-name").value = savedName; document.getElementById("reg-ref").value = savedRef; document.getElementById("reg-err").classList.add("hidden"); document.getElementById("reg-modal").classList.remove("hidden"); };

window.registerPhone = async () => {
  const phone = cleanPhone(document.getElementById("reg-phone").value), refInp = document.getElementById("reg-ref").value.trim().replace(/[^a-zA-Z0-9]/g, ""), errEl = document.getElementById("reg-err");
  let name = document.getElementById("reg-name").value.trim();
  if (!isValidPhone(phone)) { errEl.innerText = "Sahi 10-digit Indian mobile number daalein."; errEl.classList.remove("hidden"); return; }

  let isReturning = false;
  if (!name) {
    try {
      const bSnap = await getDocs(query(collection(db, "bookings"), where("phone", "==", phone), limit(1)));
      if (!bSnap.empty) { name = bSnap.docs[0].data().name || ""; isReturning = true; }
      else {
        const cSnap = await getDocs(query(collection(db, "customers"), where("phone", "==", phone), limit(1)));
        if (!cSnap.empty) { name = cSnap.docs[0].data().name || ""; isReturning = true; }
      }
    } catch (e) {}
  }
  if (!name) { errEl.innerText = "Kripya apna naam likhein."; errEl.classList.remove("hidden"); return; }

  savedPhone = phone; savedName = name;
  if (refInp && refInp !== phone) { savedRef = refInp; localStorage.setItem("fixpro_ref", refInp); }
  localStorage.setItem("fixpro_user_phone", phone); localStorage.setItem("fixpro_user_name", name);
  applyUserUI(); document.getElementById("reg-modal").classList.add("hidden"); subscribeMyBookings();
  if (!isReturning) { try { await addDoc(collection(db, "customers"), { phone, name, referredBy: savedRef || "", createdAt: Date.now() }); } catch (e) {} }
};
if (!savedPhone) document.getElementById("reg-modal").classList.remove("hidden"); else applyUserUI();

// REFER & SHARE
window.openReferModal = () => {
  const need = document.getElementById("refer-need-phone"), ready = document.getElementById("refer-ready-box");
  if (!savedPhone) { need.classList.remove("hidden"); ready.classList.add("hidden"); }
  else { need.classList.add("hidden"); ready.classList.remove("hidden"); document.getElementById("my-ref-link").innerText = `${BASE_URL}?ref=${savedPhone}`; }
  document.getElementById("refer-modal").classList.remove("hidden");
};
window.copyRefLink = async () => { await navigator.clipboard.writeText(document.getElementById("my-ref-link").innerText); alert("Link copied!"); };
window.shareRefWa = () => window.open(`https://wa.me/?text=${encodeURIComponent("FixPro App se Washing Machine, AC, Fridge repair ya tested used appliances book karein:\n\n" + document.getElementById("my-ref-link").innerText)}`, "_blank");
window.openMyQr = () => window.open(`${BASE_URL}qr.html?ref=${savedPhone}`, "_blank");
window.shareApp = async () => {
  if (navigator.share) { try { await navigator.share({ title: "FixPro Appliance Repair", text: "FixPro doorstep appliance repair book karein:", url: BASE_URL }); return; } catch (e) {} }
  window.openReferModal();
};

// REVIEWS
let selectedStars = 5, reviewBookingId = "";
window.openReviewModal = (bDocId = "", bTitle = "") => { reviewBookingId = bDocId; selectedStars = 5; document.getElementById("rev-heading").innerText = bTitle ? `Rate: ${bTitle}` : "App ya Service ko Rate karein:"; if (savedName) document.getElementById("rev-name").value = savedName; renderStars(); document.getElementById("review-modal").classList.remove("hidden"); };
window.setStar = (n) => { selectedStars = n; renderStars(); };
function renderStars() { document.getElementById("star-picker").innerHTML = [1, 2, 3, 4, 5].map(n => `<button type="button" onclick="setStar(${n})" class="text-2xl ${n <= selectedStars ? 'text-amber-400' : 'text-slate-300'}">★</button>`).join(""); }
window.submitReview = async () => {
  const name = document.getElementById("rev-name").value.trim() || "Customer", msg = document.getElementById("rev-msg").value.trim();
  if (!msg) return alert("Kripya apna review likhein.");
  await addDoc(collection(db, "reviews"), { name, rating: selectedStars, comment: msg, phone: savedPhone, bookingDocId: reviewBookingId, createdAt: Date.now() });
  if (reviewBookingId) await updateDoc(doc(db, "bookings", reviewBookingId), { rating: selectedStars }).catch(() => {});
  document.getElementById("rev-msg").value = ""; alert("Thank you for your " + selectedStars + "★ rating!"); closeModal("review-modal");
};
onSnapshot(query(collection(db, "reviews"), orderBy("createdAt", "desc"), limit(15)), (snap) => {
  const revs = snap.docs.map(d => d.data());
  if (revs.length > 0) document.getElementById("home-rating-btn").innerText = `★ ${(revs.reduce((s, r) => s + (r.rating || 5), 0) / revs.length).toFixed(1)} Rate`;
  document.getElementById("modal-reviews-list").innerHTML = revs.length === 0 ? `<p class="text-xs text-slate-400 text-center py-2">Be the first to rate FixPro!</p>` : revs.map(r => `<div class="bg-slate-50 border rounded-xl p-2.5"><div class="flex justify-between text-xs font-bold"><span>${r.name}</span><span class="text-amber-500">${"★".repeat(r.rating || 5)}</span></div><p class="text-[11px] text-slate-600 mt-1">${r.comment}</p></div>`).join("");
});

// NOTIFICATIONS & LIVE BOOKINGS
let activeAppliance = null, selectedIssues = [], selectedAreaChip = "", selectedDate = "Today", selectedSlot = "12 PM - 3 PM";
let activeBuyApp = null, selectedBuyRate = null, selectedBuyAreaChip = "";
let myCodes = JSON.parse(localStorage.getItem("fixpro_my_codes") || "[]"), liveBookings = [], allNotifs = [], unsubTrack = null;

function buildNotifs() {
  allNotifs = [];
  liveBookings.forEach(b => {
    (b.updates || []).forEach(u => allNotifs.push({ code: b.bookingCode, app: b.appliance, msg: u.msg, time: u.time }));
    if (!(b.updates || []).length) allNotifs.push({ code: b.bookingCode, app: b.appliance, msg: "Booking Confirmed", time: b.createdAt || 0 });
  });
  allNotifs.sort((a, b) => b.time - a.time);
  const seenTs = parseInt(localStorage.getItem("fixpro_seen_ts") || "0"), unread = allNotifs.filter(n => n.time > seenTs), badge = document.getElementById("notif-badge");
  if (unread.length > 0) {
    badge.innerText = unread.length; badge.classList.remove("hidden");
    document.getElementById("live-toast-text").innerText = `🔔 ${unread[0].code}: ${unread[0].msg}`;
    document.getElementById("live-toast").classList.remove("hidden");
  } else { badge.classList.add("hidden"); document.getElementById("live-toast").classList.add("hidden"); }
}

window.openNotifModal = () => {
  localStorage.setItem("fixpro_seen_ts", String(allNotifs.length > 0 ? allNotifs[0].time : Date.now()));
  document.getElementById("notif-badge").classList.add("hidden"); document.getElementById("live-toast").classList.add("hidden");
  document.getElementById("notif-list").innerHTML = !allNotifs.length ? `<p class="text-xs text-slate-400 text-center py-6">Abhi koi notification nahi hai.</p>`
    : allNotifs.slice(0, 20).map(n => `<div class="bg-slate-50 border rounded-xl p-3"><div class="flex justify-between text-[11px] font-bold text-blue-700"><span>${n.code} • ${n.app}</span><span class="text-slate-400 font-normal">${n.time ? new Date(n.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span></div><p class="text-xs font-semibold text-slate-800 mt-1">${n.msg}</p></div>`).join("");
  document.getElementById("notif-modal").classList.remove("hidden");
};

function subscribeMyBookings() {
  if (unsubTrack) unsubTrack();
  let q = savedPhone ? query(collection(db, "bookings"), where("phone", "==", savedPhone)) : myCodes.length > 0 ? query(collection(db, "bookings"), where("bookingCode", "in", myCodes.slice(0, 10))) : null;
  if (!q) { liveBookings = []; buildNotifs(); updateBanner(); renderTrack(); renderProfile(); return; }
  unsubTrack = onSnapshot(q, (snap) => {
    liveBookings = snap.docs.map(d => ({ docId: d.id, ...d.data() })).sort((a, b) => b.createdAt - a.createdAt);
    if (liveBookings.length > 0 && !savedName && liveBookings[0].name) { savedName = liveBookings[0].name; localStorage.setItem("fixpro_user_name", savedName); applyUserUI(); }
    buildNotifs(); updateBanner(); renderTrack(); renderProfile();
  });
}

function updateBanner() {
  const banner = document.getElementById("active-booking-banner"), activeB = liveBookings.find(b => b.statusIndex < 4);
  if (activeB) { banner.classList.remove("hidden"); document.getElementById("banner-title").innerText = `${activeB.appliance} • ${activeB.bookingCode}`; document.getElementById("banner-sub").innerText = `Status: ${statusSteps[activeB.statusIndex].label}`; }
  else banner.classList.add("hidden");
}

window.handleRepImgErr = (el, alt, id) => { if (!el.dataset.s) { el.dataset.s = "1"; el.src = alt; } else { el.style.display = "none"; document.getElementById("rep-fb-" + id).classList.remove("hidden"); } };
window.handleBuyImgErr = (el, alt) => { if (!el.dataset.s) { el.dataset.s = "1"; el.src = alt; } else { el.style.display = "none"; } };

function renderHome() {
  document.getElementById("appliance-grid").innerHTML = appliances.map(app => `<div onclick="openAppliance('${app.id}')" class="bg-white border rounded-2xl overflow-hidden cursor-pointer shadow-sm flex flex-col justify-between"><div class="relative h-28 bg-slate-100 flex items-center justify-center"><img src="${app.img}" alt="${app.name}" onerror="handleRepImgErr(this, '${app.alt}', '${app.id}')" class="w-full h-full object-cover" loading="lazy" /><div id="rep-fb-${app.id}" class="hidden w-12 h-12 rounded-xl ${app.bg} flex items-center justify-center">${app.svg}</div></div><div class="p-3"><h3 class="text-sm font-bold leading-tight">${app.name}</h3><p class="text-[11px] text-slate-500 mt-0.5">${app.sub}</p><div class="mt-2 pt-2 border-t flex items-center justify-between"><span class="text-xs font-extrabold">₹${app.price} <span class="font-medium text-slate-400 text-[10px]">visit</span></span><span class="text-[11px] font-bold text-blue-600">Book →</span></div></div></div>`).join("");
  document.getElementById("buy-grid").innerHTML = usedAppliances.map(item => `<div onclick="openBuy('${item.id}')" class="bg-white border rounded-2xl overflow-hidden cursor-pointer shadow-sm flex flex-col justify-between"><div class="relative h-36 bg-white border-b flex items-center justify-center p-2"><img src="${item.img}" alt="${item.name}" onerror="handleBuyImgErr(this, '${item.altImg}')" class="max-h-full max-w-full object-contain" loading="lazy" /><span class="absolute top-2 left-2 bg-emerald-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow">${item.warranty}</span></div><div class="p-3"><h3 class="text-sm font-bold leading-tight">${item.name}</h3><div class="mt-1.5 flex items-center justify-between"><span class="text-xs font-extrabold text-emerald-700">From ${item.startPrice}</span><span class="text-[11px] font-bold">Rates →</span></div></div></div>`).join("");
}

window.openAppliance = (id) => { activeAppliance = appliances.find(a => a.id === id); selectedIssues = []; document.getElementById("issue-notes").value = ""; document.getElementById("step1-title").innerText = activeAppliance.name; document.getElementById("step1-price").innerText = `₹${activeAppliance.price} Visit`; document.getElementById("footer-price-1").innerText = `₹${activeAppliance.price}`; document.getElementById("footer-price-2").innerText = `₹${activeAppliance.price}`; renderIssues(); showOnlyScreen("screen-issues", false); };
function renderIssues() { document.getElementById("issues-container").innerHTML = activeAppliance.problems.map(p => { const s = selectedIssues.includes(p); return `<div onclick="toggleIssue('${p.replace(/'/g, "\\'")}')" class="p-3.5 rounded-xl border ${s ? 'border-blue-600 bg-blue-50/60' : 'border-slate-200 bg-white'} flex items-center justify-between cursor-pointer"><span class="text-sm font-semibold">${p}</span><div class="w-5 h-5 rounded-full border flex items-center justify-center ${s ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300'}">${s ? '✓' : ''}</div></div>`; }).join(""); }
window.toggleIssue = (p) => { selectedIssues = selectedIssues.includes(p) ? selectedIssues.filter(i => i !== p) : [...selectedIssues, p]; renderIssues(); };
window.goToStep2 = () => { if (!selectedIssues.length && !document.getElementById("issue-notes").value.trim()) return alert("Please select an issue."); renderAreaChips("area-chips", selectedAreaChip, "selectAreaChip"); renderSlots(); showOnlyScreen("screen-address", false); };
function renderAreaChips(elId, activeChip, fnName) { document.getElementById(elId).innerHTML = serviceAreas.map(a => `<button type="button" onclick="${fnName}('${a}')" class="px-3 py-1.5 rounded-full text-xs font-semibold border ${activeChip === a ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-700 border-slate-200'}">${a}</button>`).join(""); }
window.selectAreaChip = (a) => { selectedAreaChip = a; const i = document.getElementById("inp-area"); i.value = a === "Other Area" ? "" : a + " "; i.focus(); renderAreaChips("area-chips", selectedAreaChip, "selectAreaChip"); };
window.setDate = (d) => { selectedDate = d; renderSlots(); };
window.setSlot = (s) => { selectedSlot = s; renderSlots(); };
function renderSlots() {
  document.getElementById("date-selector").innerHTML = ["Today", "Tomorrow"].map(d => `<button onclick="setDate('${d}')" class="py-2.5 rounded-xl text-xs font-bold border ${selectedDate === d ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200'}">${d}</button>`).join("");
  document.getElementById("slot-selector").innerHTML = ["10 AM - 12 PM", "12 PM - 3 PM", "3 PM - 6 PM", "6 PM - 8 PM"].map(s => `<button onclick="setSlot('${s}')" class="py-2.5 rounded-xl text-xs font-semibold border ${selectedSlot === s ? 'bg-blue-50 text-blue-700 border-blue-600 font-bold' : 'bg-white text-slate-600 border-slate-200'}">${s}</button>`).join("");
}

async function sendEmailAlert(payload) { try { await fetch(FORMSPREE_URL, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(payload) }); } catch (e) {} }

window.confirmBooking = async () => {
  const area = document.getElementById("inp-area").value.trim(), address = document.getElementById("inp-address").value.trim(), name = document.getElementById("inp-name").value.trim(), phone = cleanPhone(document.getElementById("inp-phone").value), notes = document.getElementById("issue-notes").value.trim();
  if (!area || !address || !name || !isValidPhone(phone)) return alert("Please fill Area, Address, Name, and valid 10-digit Mobile Number.");
  const btn = document.getElementById("confirm-btn"); btn.disabled = true; btn.innerText = "Booking...";
  try {
    const bookingCode = "FP-" + Math.floor(1000 + Math.random() * 9000), validRef = savedRef && savedRef !== phone ? savedRef : "";
    await addDoc(collection(db, "bookings"), { bookingCode, appliance: activeAppliance.name, charge: activeAppliance.price, issues: selectedIssues, notes, area, address, name, phone, slot: `${selectedDate}, ${selectedSlot}`, referredBy: validRef, statusIndex: 0, techName: "", techPhone: "", updates: [{ msg: "Booking Confirmed", time: Date.now() }], createdAt: Date.now() });
    await sendEmailAlert({ _subject: `New FixPro Repair: ${bookingCode} (${activeAppliance.name} - ${area})`, Booking_ID: bookingCode, Appliance: activeAppliance.name, Fee: "Rs." + activeAppliance.price, Issues: (selectedIssues.join(", ") || "See note") + (notes ? " | " + notes : ""), Customer: name, Mobile: "+91 " + phone, Area: area, Address: address, Slot: `${selectedDate}, ${selectedSlot}`, Referred_By: validRef || "Direct", Admin: BASE_URL + "admin.html" });
    saveCodeAndTrack(bookingCode, area, phone, name); document.getElementById("inp-address").value = "";
  } catch (err) { alert("Booking failed: " + err.message); } finally { btn.disabled = false; btn.innerText = "Confirm Booking"; }
};

window.openBuy = (id) => {
  document.getElementById("buy-custom-budget").value = ""; document.getElementById("buy-custom-item").value = "";
  if (id === "other") {
    activeBuyApp = { id: "other", name: "Custom Appliance", warranty: "Service Warranty", rates: [] }; selectedBuyRate = null;
    document.getElementById("buy-title").innerText = "Want Something Else?"; document.getElementById("buy-warranty-badge").innerText = "Warranty";
    document.getElementById("buy-hero-card").classList.add("hidden"); document.getElementById("buy-custom-item-box").classList.remove("hidden");
    document.getElementById("buy-rates-container").innerHTML = ""; document.getElementById("buy-budget-heading").innerText = "1. Aapka Budget (₹) *"; document.getElementById("buy-footer-price").innerText = "Custom Budget";
  } else {
    activeBuyApp = usedAppliances.find(u => u.id === id); selectedBuyRate = activeBuyApp.rates[0];
    document.getElementById("buy-title").innerText = `Buy Used ${activeBuyApp.name}`; document.getElementById("buy-warranty-badge").innerText = activeBuyApp.warranty;
    document.getElementById("buy-warranty-text").innerText = `${activeBuyApp.warranty} by FixPro`;
    document.getElementById("buy-hero-card").classList.remove("hidden"); document.getElementById("buy-custom-item-box").classList.add("hidden");
    document.getElementById("buy-budget-heading").innerText = "1. Kitne Rupees Ka Chahiye? *";
    const h = document.getElementById("buy-hero-img"); h.style.display = "block"; delete h.dataset.s; h.onerror = () => window.handleBuyImgErr(h, activeBuyApp.altImg); h.src = activeBuyApp.img;
    renderBuyRates();
  }
  renderAreaChips("buy-area-chips", selectedBuyAreaChip, "selectBuyAreaChip"); showOnlyScreen("screen-buy", false);
};
function renderBuyRates() {
  document.getElementById("buy-rates-container").innerHTML = activeBuyApp.rates.map((r, i) => { const a = selectedBuyRate && selectedBuyRate.label === r.label; return `<div onclick="selectBuyRate(${i})" class="p-3 rounded-xl border ${a ? 'border-emerald-600 bg-emerald-50/70' : 'border-slate-200 bg-slate-50'} flex items-center justify-between cursor-pointer"><div><div class="text-xs font-bold">${r.label}</div><div class="text-[11px] font-extrabold text-emerald-700 mt-0.5">₹${r.price}</div></div><div class="w-5 h-5 rounded-full border flex items-center justify-center ${a ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300'}">${a ? '✓' : ''}</div></div>`; }).join("");
  document.getElementById("buy-footer-price").innerText = selectedBuyRate ? `₹${selectedBuyRate.price}` : "Select option";
}
window.selectBuyRate = (i) => { selectedBuyRate = activeBuyApp.rates[i]; renderBuyRates(); };
window.selectBuyAreaChip = (a) => { selectedBuyAreaChip = a; const i = document.getElementById("buy-area"); i.value = a === "Other Area" ? "" : a + " "; i.focus(); renderAreaChips("buy-area-chips", selectedBuyAreaChip, "selectBuyAreaChip"); };

window.confirmBuy = async () => {
  const isOther = activeBuyApp.id === "other", customItem = document.getElementById("buy-custom-item").value.trim(), area = document.getElementById("buy-area").value.trim(), name = document.getElementById("buy-name").value.trim(), phone = cleanPhone(document.getElementById("buy-phone").value), customBudget = document.getElementById("buy-custom-budget").value.trim();
  if (isOther && (!customItem || !customBudget)) return alert("Kripya appliance aur budget batayein.");
  if (!area || !name || !isValidPhone(phone)) return alert("Please fill Area, Name, and valid 10-digit Mobile Number.");
  const btn = document.getElementById("buy-confirm-btn"); btn.disabled = true; btn.innerText = "Sending...";
  try {
    const bookingCode = "BUY-" + Math.floor(1000 + Math.random() * 9000), itemName = isOther ? customItem : activeBuyApp.name, budgetStr = isOther ? customBudget : (customBudget ? `${selectedBuyRate.price} (${customBudget})` : selectedBuyRate.price);
    await addDoc(collection(db, "bookings"), { bookingCode, appliance: `BUY USED: ${itemName}`, charge: budgetStr, issues: isOther ? ["Custom Used Request", "Free Delivery upto 15k"] : [selectedBuyRate.label, activeBuyApp.warranty, "Free Delivery upto 15k"], notes: customBudget, area, address: "Delivery Inquiry", name, phone, slot: "Used Appliance Inquiry", referredBy: savedRef || "", statusIndex: 0, techName: "", techPhone: "", updates: [{ msg: "Used Appliance Inquiry Sent", time: Date.now() }], createdAt: Date.now() });
    await sendEmailAlert({ _subject: `New BUY Inquiry: ${bookingCode} (${itemName} - ${area})`, Inquiry_ID: bookingCode, Appliance: itemName, Budget: "Rs." + budgetStr, Customer: name, Mobile: "+91 " + phone, Area: area, Admin: BASE_URL + "admin.html" });
    saveCodeAndTrack(bookingCode, area, phone, name);
  } catch (err) { alert("Request failed: " + err.message); } finally { btn.disabled = false; btn.innerText = "Request Photos & Price"; }
};

function saveCodeAndTrack(bookingCode, area, phone, name) {
  if (!savedPhone && phone) { savedPhone = phone; localStorage.setItem("fixpro_user_phone", phone); }
  if (!savedName && name) { savedName = name; localStorage.setItem("fixpro_user_name", name); }
  applyUserUI(); myCodes = [bookingCode, ...myCodes.filter(c => c !== bookingCode)].slice(0, 10);
  localStorage.setItem("fixpro_my_codes", JSON.stringify(myCodes));
  subscribeMyBookings(); document.getElementById("header-location").innerText = area; switchNav("track");
}

window.lookupBooking = async () => {
  const code = document.getElementById("lookup-id").value.trim().toUpperCase(); if (!code) return;
  const snap = await getDocs(query(collection(db, "bookings"), where("bookingCode", "==", code)));
  if (snap.empty) return alert("No booking found with ID: " + code);
  const data = snap.docs[0].data();
  if (!savedPhone && data.phone) { savedPhone = data.phone; localStorage.setItem("fixpro_user_phone", data.phone); applyUserUI(); }
  myCodes = [code, ...myCodes.filter(c => c !== code)].slice(0, 10); localStorage.setItem("fixpro_my_codes", JSON.stringify(myCodes));
  subscribeMyBookings(); document.getElementById("lookup-id").value = "";
};

function renderTrack() {
  const list = document.getElementById("track-list");
  if (!liveBookings.length) { list.innerHTML = `<div class="bg-white border rounded-2xl p-8 text-center"><div class="text-sm font-bold">No requests yet</div><button onclick="switchNav('home')" class="mt-3 bg-slate-900 text-white text-xs font-bold px-5 py-2.5 rounded-xl">Go to Home</button></div>`; return; }
  list.innerHTML = liveBookings.map(b => {
    const isBuy = (b.bookingCode || "").startsWith("BUY-"), waMsg = encodeURIComponent(`Hi FixPro, ID: ${b.bookingCode} (${b.appliance}) in ${b.area}.`);
    return `<div class="bg-white border rounded-2xl p-4 shadow-sm space-y-3"><div class="flex justify-between border-b pb-3"><div><span class="text-[11px] font-bold ${isBuy ? 'text-emerald-700 bg-emerald-50' : 'text-blue-600 bg-blue-50'} px-2 py-0.5 rounded-md">${b.bookingCode}</span><h3 class="text-base font-extrabold mt-1">${b.appliance}</h3><p class="text-xs text-slate-500">${b.slot} • ${b.area}</p></div><div class="text-right"><div class="text-xs font-bold">₹${b.totalBill || b.charge}</div><div class="text-[10px] text-slate-400">${b.totalBill ? 'Final Paid' : isBuy ? 'Budget' : 'Visit Fee'}</div></div></div>${b.techName ? `<div class="bg-slate-50 border rounded-xl p-2.5 flex justify-between items-center"><div class="text-xs font-bold">${b.techName} <span class="font-normal text-slate-500">(Expert)</span></div>${b.techPhone ? `<a href="tel:${b.techPhone}" class="bg-emerald-600 text-white text-xs font-bold px-3 py-1 rounded-lg">Call</a>` : ''}</div>` : ''}<div class="space-y-2.5 pl-1">${statusSteps.map((st, idx) => { const d = idx < b.statusIndex, c = idx === b.statusIndex; return `<div class="flex gap-2.5 items-start"><div class="mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0 text-[9px] ${d ? 'bg-emerald-500 text-white' : c ? 'bg-blue-600 ring-4 ring-blue-100' : 'bg-slate-200'}">${d ? '✓' : ''}</div><div><div class="text-xs font-bold ${c ? 'text-blue-600' : d ? 'text-slate-900' : 'text-slate-400'}">${st.label}</div>${c ? `<div class="text-[11px] text-slate-500">${st.desc}</div>` : ''}</div></div>`; }).join("")}</div>${b.statusIndex === 4 && !b.rating ? `<button onclick="openReviewModal('${b.docId}', '${b.appliance}')" class="w-full bg-amber-50 border border-amber-300 text-amber-900 text-xs font-extrabold py-2 rounded-xl">★ Rate This Service</button>` : ''}${b.rating ? `<div class="text-xs font-bold text-amber-600 text-center">Rated: ${"★".repeat(b.rating)}</div>` : ''}<a href="https://wa.me/${OWNER_WA}?text=${waMsg}" target="_blank" class="w-full bg-[#25D366]/10 border border-[#25D366]/30 text-[#128C7E] text-xs font-bold py-2.5 rounded-xl flex justify-center">💬 Coordinate on WhatsApp</a></div>`;
  }).join("");
}

function renderProfile() {
  document.getElementById("prof-total").innerText = liveBookings.length;
  const completed = liveBookings.filter(b => b.statusIndex === 4);
  document.getElementById("prof-done").innerText = completed.length;
  document.getElementById("prof-spent").innerText = `₹${completed.reduce((s, b) => s + (Number(b.totalBill) || (typeof b.charge === "number" ? b.charge : 0)), 0)}`;
  const rList = document.getElementById("receipts-list");
  if (!liveBookings.length) { rList.innerHTML = `<div class="bg-white border rounded-2xl p-6 text-center text-xs text-slate-500">Aapki abhi tak koi service receipt nahi hai.</div>`; return; }

  rList.innerHTML = liveBookings.map(b => {
    const dt = b.billDate || (b.createdAt ? new Date(b.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "");
    const paidAmt = b.totalBill || b.charge, isPaid = Boolean(b.totalBill) || b.statusIndex === 4;
    const partName = b.partName || b.workSummary || (b.issues || []).join(", ") || "Inspection & Check-up";
    const warranty = b.partWarranty || "30 Days Service Warranty";
    return `
      <div class="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div class="bg-slate-900 text-white px-4 py-2.5 flex justify-between items-center">
          <div><div class="text-[9px] uppercase tracking-wider text-sky-300 font-bold">FixPro Official Digital Bill</div><div class="text-sm font-extrabold">${b.appliance}</div></div>
          <span class="text-[11px] font-bold bg-white/15 px-2 py-0.5 rounded">${b.bookingCode}</span>
        </div>
        <div class="p-4 text-xs space-y-1.5">
          <div class="flex justify-between"><span class="text-slate-500">Customer Name:</span><span class="font-bold text-slate-900">${b.name}</span></div>
          <div class="flex justify-between"><span class="text-slate-500">Area:</span><span class="font-semibold text-slate-800">${b.area}</span></div>
          <div class="flex justify-between"><span class="text-slate-500">Date:</span><span class="font-semibold text-slate-800">${dt}</span></div>
          <div class="border-t border-dashed my-2 pt-2">
            <div class="text-[11px] text-slate-500">Part Name / Work Done:</div>
            <div class="font-bold text-slate-900 mt-0.5">${partName}</div>
          </div>
          <div class="flex justify-between items-center bg-emerald-50 border border-emerald-200 rounded-lg px-2.5 py-1.5">
            <span class="text-[11px] font-bold text-emerald-800">🛡️ Warranty:</span>
            <span class="text-[11px] font-extrabold text-emerald-900">${warranty}</span>
          </div>
          <div class="flex justify-between items-center pt-1.5 border-t">
            <span class="font-bold text-slate-600">${isPaid ? 'Paid Amount:' : 'Est. Visit Fee:'}</span>
            <span class="text-base font-extrabold text-slate-900">₹${paidAmt} ${isPaid ? '<span class="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded ml-1">PAID</span>' : ''}</span>
          </div>
          <div class="pt-2 flex gap-2">
            <button onclick="shareReceipt('${b.bookingCode}','${(b.name||'').replace(/'/g,"")}','${(b.area||'').replace(/'/g,"")}','${dt}','${b.appliance.replace(/'/g,"")}','${partName.replace(/'/g,"")}','${warranty.replace(/'/g,"")}','${paidAmt}')" class="flex-1 bg-slate-100 text-xs font-bold py-2 rounded-xl">Share Bill</button>
            ${b.statusIndex === 4 && !b.rating ? `<button onclick="openReviewModal('${b.docId}','${b.appliance.replace(/'/g,"")}')" class="flex-1 bg-amber-100 text-amber-900 text-xs font-bold py-2 rounded-xl">★ Rate</button>` : ''}
          </div>
        </div>
      </div>`;
  }).join("");
}

window.shareReceipt = async (code, name, area, dt, app, part, war, amt) => {
  const txt = `FixPro Official Digital Bill\nID: ${code}\nName: ${name}\nArea: ${area}\nDate: ${dt}\nAppliance: ${app}\nPart / Work: ${part}\nWarranty: ${war}\nPaid Amount: Rs.${amt} (PAID)`;
  if (navigator.share) { try { await navigator.share({ title: "FixPro Bill " + code, text: txt }); return; } catch (e) {} }
  await navigator.clipboard.writeText(txt); alert("Bill copied!");
};

function showOnlyScreen(screenId, showBars = true) {
  ["screen-home", "screen-issues", "screen-address", "screen-buy", "screen-track", "screen-profile"].forEach(id => {
    const el = document.getElementById(id);
    if (id === screenId) { el.classList.remove("hidden"); if (["screen-issues", "screen-address", "screen-buy"].includes(id)) el.classList.add("flex"); }
    else { el.classList.add("hidden"); el.classList.remove("flex"); }
  });
  document.getElementById("main-header").style.display = showBars ? "flex" : "none";
  document.getElementById("bottom-nav").style.display = showBars ? "flex" : "none";
  document.getElementById("wa-float").style.display = showBars ? "flex" : "none";
  window.scrollTo(0, 0);
}

window.switchNav = (tab) => {
  ["home", "track", "profile"].forEach(t => {
    document.getElementById(`nav-${t}`).classList.toggle("text-slate-900", t === tab);
    document.getElementById(`nav-${t}`).classList.toggle("text-slate-400", t !== tab);
  });
  if (tab === "home") { renderHome(); showOnlyScreen("screen-home", true); }
  if (tab === "track") { renderTrack(); showOnlyScreen("screen-track", true); }
  if (tab === "profile") { renderProfile(); showOnlyScreen("screen-profile", true); }
};
window.backToHome = () => switchNav("home");
window.backToStep1 = () => showOnlyScreen("screen-issues", false);

renderHome();
subscribeMyBookings();
