export const serviceAreas = [
  "Vasai", "Virar", "Nalasopara", "Naigaon", "Bhayandar",
  "Mira Road", "Dahisar", "Borivali", "Kandivali", "Malad", "Other Area"
];

export const appliances = [
  { id: "washing", name: "Washing Machine", sub: "Front & Top Load", price: 249, img: "./rep-washing.jpg", alt: "./rep-washing.png", bg: "bg-blue-50 text-blue-600", svg: `<svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2.5"/><path d="M4 7h16"/><circle cx="12" cy="14" r="4"/></svg>`, problems: ["Not draining water", "Drum not spinning", "Excessive noise", "Power not turning on", "Water leakage"] },
  { id: "ac", name: "Air Conditioner", sub: "Split & Window AC", price: 299, img: "./rep-ac.jpg", alt: "./rep-ac.png", bg: "bg-cyan-50 text-cyan-600", svg: `<svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="8" rx="2"/><path d="M7 17l-1 3M12 17l-1 3M17 17l-1 3"/></svg>`, problems: ["Low or no cooling", "Water dripping indoors", "Gas refill check", "Deep jet cleaning", "Error code / Not starting"] },
  { id: "fridge", name: "Refrigerator", sub: "Single & Double Door", price: 249, img: "./rep-fridge.jpg", alt: "./rep-fridge.png", bg: "bg-indigo-50 text-indigo-600", svg: `<svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="5" y="2" width="14" height="20" rx="2"/><path d="M5 9h14M9 5v2M9 12v4"/></svg>`, problems: ["Not cooling properly", "Excessive ice buildup", "Compressor noise", "Water leakage", "Door seal / Light issue"] },
  { id: "dishwasher", name: "Dishwasher", sub: "All Brands", price: 299, img: "./rep-dishwasher.jpg", alt: "./rep-dishwasher.png", bg: "bg-violet-50 text-violet-600", svg: `<svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 8h18"/><circle cx="12" cy="14.5" r="3.5"/></svg>`, problems: ["Dishes not cleaning", "Water not draining", "Not starting", "Door leaking", "Heating error"] },
  { id: "microwave", name: "Microwave", sub: "Solo, Grill & Conv.", price: 199, img: "./rep-microwave.jpg", alt: "./rep-microwave.png", bg: "bg-amber-50 text-amber-600", svg: `<svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><rect x="5" y="8" width="10" height="8" rx="1"/></svg>`, problems: ["Food not heating", "Plate not rotating", "Sparking / Burning smell", "Touchpad not working", "Power issue"] },
  { id: "dryer", name: "Clothes Dryer", sub: "Vented & Condenser", price: 249, img: "./rep-dryer.jpg", alt: "./rep-dryer.png", bg: "bg-rose-50 text-rose-600", svg: `<svg class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><rect x="4" y="2" width="16" height="20" rx="2.5"/><path d="M4 7h16"/><circle cx="12" cy="14" r="4"/></svg>`, problems: ["Not drying completely", "No hot air", "Drum not rotating", "Overheating", "Not starting"] }
];

export const usedAppliances = [
  { id: "fridge", name: "Refrigerator", warranty: "6 Months Warranty", startPrice: "₹4,500", img: "./buy-fridge.jpg", altImg: "./buy-fridge.png", rates: [{ label: "Single Door (165L–185L)", price: "4,500 - 6,000" }, { label: "Single Door (190L–215L)", price: "6,000 - 8,000" }, { label: "Double Door Frost-Free", price: "8,500 - 12,500" }] },
  { id: "washing", name: "Washing Machine", warranty: "1 Month Warranty", startPrice: "₹3,500", img: "./buy-washing.jpg", altImg: "./buy-washing.png", rates: [{ label: "Semi-Automatic (6.5–7.5 kg)", price: "3,500 - 5,500" }, { label: "Top Load Automatic", price: "6,500 - 9,500" }, { label: "Front Load Automatic", price: "9,500 - 14,000" }] },
  { id: "microwave", name: "Microwave Oven", warranty: "6 Months Warranty", startPrice: "₹2,200", img: "./buy-microwave.jpg", altImg: "./buy-microwave.png", rates: [{ label: "Solo Microwave (20L)", price: "2,200 - 3,200" }, { label: "Grill / Convection (20L–28L)", price: "3,500 - 5,500" }] },
  { id: "ac", name: "Air Conditioner", warranty: "1 Month Warranty", startPrice: "₹9,500", img: "./buy-ac.jpg", altImg: "./buy-ac.png", rates: [{ label: "Window AC (1.0 – 1.5 Ton)", price: "9,500 - 13,500" }, { label: "Split AC (1.0 – 1.5 Ton)", price: "13,500 - 19,500" }] }
];

export const statusSteps = [
  { label: "Booking Confirmed", desc: "Request received" },
  { label: "Technician Assigned", desc: "Expert assigned" },
  { label: "On the Way", desc: "Heading to your address" },
  { label: "Work in Progress", desc: "Repair underway" },
  { label: "Completed", desc: "Finished with warranty" }
];
