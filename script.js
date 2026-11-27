(() => {
  "use strict";

  const STORAGE_KEY = "food_share_state_v2";

  const ZONE_COORDS = {
    "Downtown Core": { lat: 40.758, lng: -73.985 },
    "Greenwood North": { lat: 40.782, lng: -73.971 },
    "Riverside East": { lat: 40.761, lng: -73.952 },
    "Tech Park South": { lat: 40.735, lng: -73.992 },
    "Harbor District": { lat: 40.744, lng: -74.012 }
  };

  function makeFutureIso(hoursFromNow) {
    const d = new Date(Date.now() + hoursFromNow * 3600 * 1000);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  }

  function makeQrToken(id) {
    let hash = 0;
    const str = String(id || "FD-1000");
    for (let i = 0; i < str.length; i += 1) {
      hash = (hash * 31 + str.charCodeAt(i)) % 9000;
    }
    return `FS-QR-${str.replace(/[^A-Z0-9]/gi, "")}-${1000 + Math.abs(hash)}`;
  }

  const VIEW_META = {
    overview: {
      portal: "user",
      title: "Dashboard Overview",
      subtitle: "Track surplus food donations, pickup requests, and community NGO needs."
    },
    "add-donation": {
      portal: "user",
      title: "Add Food Donation",
      subtitle: "Publish fresh surplus food details for fast NGO matching and pickup."
    },
    "my-donations": {
      portal: "user",
      title: "My Donations",
      subtitle: "Manage your active food listings, pickup statuses, and edits."
    },
    "pickup-requests": {
      portal: "user",
      title: "Pickup Requests",
      subtitle: "Approve volunteer or NGO pickup slots and confirm completed deliveries."
    },
    "ngo-requests": {
      portal: "user",
      title: "NGO Requests",
      subtitle: "Respond directly to urgent food needs posted by verified NGOs."
    },
    history: {
      portal: "user",
      title: "Donation History",
      subtitle: "Review completed food deliveries and export your sharing ledger."
    },
    notifications: {
      portal: "user",
      title: "Notifications",
      subtitle: "Stay updated on pickup approvals, deliveries, and NGO alerts."
    },
    profile: {
      portal: "user",
      title: "Profile Settings",
      subtitle: "Manage your donor profile, default pickup zone, and support tickets."
    },
    "nearby-ngos": {
      portal: "user",
      title: "Nearby NGO Finder",
      subtitle: "Locate verified NGOs by distance, capacity, and food category match."
    },
    "live-alerts": {
      portal: "user",
      title: "Live Alerts & QR Verification",
      subtitle: "Monitor real-time pickups, food expiry countdowns, and QR handover verification."
    },
    "admin-overview": {
      portal: "admin",
      title: "Admin Dashboard Overview",
      subtitle: "Platform-wide metrics across users, food donations, approvals, and deliveries."
    },
    "manage-donors": {
      portal: "admin",
      title: "Manage Donors",
      subtitle: "Verify, monitor, or suspend food donors across service zones."
    },
    "manage-ngos": {
      portal: "admin",
      title: "Manage NGOs",
      subtitle: "Approve partner NGOs, inspect capacity, and manage active status."
    },
    "donation-reports": {
      portal: "admin",
      title: "Food Donation Reports",
      subtitle: "Filter platform donation records and export CSV audit reports."
    },
    complaints: {
      portal: "admin",
      title: "Complaints Management",
      subtitle: "Investigate pickup delays, quality issues, and resolve disputes."
    },
    locations: {
      portal: "admin",
      title: "Location Management",
      subtitle: "Configure active pickup zones, hub coordinators, and coverage."
    }
  };

  function createSeedState() {
    return {
      portal: "user",
      currentView: "overview",
      profile: {
        name: "Adhi Kitchen",
        role: "Verified Donor",
        email: "contact@adhikitchen.org",
        phone: "+1 555-234-8910",
        zone: "Downtown Core",
        address: "42 Market Street, Suite 4B",
        notifyPickup: true,
        notifyUrgent: true
      },
      locations: [
        { id: "LOC-1", zone: "Downtown Core", city: "Metro Central", coordinator: "Priya Nair", active: true },
        { id: "LOC-2", zone: "Greenwood North", city: "Metro North", coordinator: "David Kim", active: true },
        { id: "LOC-3", zone: "Riverside East", city: "Metro East", coordinator: "Elena Gomez", active: true },
        { id: "LOC-4", zone: "Tech Park South", city: "Metro South", coordinator: "Arjun Mehta", active: true },
        { id: "LOC-5", zone: "Harbor District", city: "Metro West", coordinator: "Maya Lin", active: false }
      ],
      donors: [
        { id: "DNR-101", name: "Adhi Kitchen", type: "Restaurant & Catering", location: "Downtown Core", donationsCount: 14, mealsShared: 485, status: "Verified" },
        { id: "DNR-102", name: "Sunrise Artisan Bakery", type: "Bakery", location: "Greenwood North", donationsCount: 21, mealsShared: 610, status: "Verified" },
        { id: "DNR-103", name: "FreshMart Grocers", type: "Supermarket", location: "Riverside East", donationsCount: 18, mealsShared: 790, status: "Verified" },
        { id: "DNR-104", name: "Spice Route Bistro", type: "Restaurant", location: "Tech Park South", donationsCount: 4, mealsShared: 115, status: "Pending" },
        { id: "DNR-105", name: "Metro Campus Dining", type: "Institutional Kitchen", location: "Downtown Core", donationsCount: 9, mealsShared: 360, status: "Verified" }
      ],
      ngos: [
        { id: "NGO-201", name: "Hope Kitchen Shelter", regId: "REG-88412", zone: "Downtown Core", capacity: "250 meals/day", deliveries: 48, status: "Verified", lat: 40.761, lng: -73.981, accepts: ["Cooked Meals", "Bakery & Bread", "Dairy & Beverages"] },
        { id: "NGO-202", name: "Green Spoon Orphanage", regId: "REG-77305", zone: "Greenwood North", capacity: "160 meals/day", deliveries: 34, status: "Verified", lat: 40.785, lng: -73.968, accepts: ["Cooked Meals", "Fresh Produce", "Dairy & Beverages"] },
        { id: "NGO-203", name: "StreetCare Collective", regId: "REG-91024", zone: "Riverside East", capacity: "300 meals/day", deliveries: 52, status: "Verified", lat: 40.764, lng: -73.949, accepts: ["Packaged Goods", "Fresh Produce", "Cooked Meals"] },
        { id: "NGO-204", name: "CareBridge Youth Home", regId: "REG-66219", zone: "Tech Park South", capacity: "120 meals/day", deliveries: 6, status: "Pending", lat: 40.733, lng: -73.996, accepts: ["Packaged Goods", "Bakery & Bread"] }
      ],
      donations: [
        {
          id: "FD-1001",
          owner: "Adhi Kitchen",
          title: "Vegetable Biryani & Raita Trays",
          category: "Cooked Meals",
          quantity: 45,
          weight: 16,
          expiry: makeFutureIso(1.6),
          location: "Downtown Core",
          diet: "Vegetarian • Hot/Fresh",
          address: "42 Market Street, Suite 4B",
          notes: "Packed in 5 sealed steel hotel pans",
          status: "Pending",
          assignedNgo: "Hope Kitchen Shelter",
          qrToken: makeQrToken("FD-1001"),
          qrVerified: false,
          createdAt: "2026-11-27"
        },
        {
          id: "FD-1002",
          owner: "Adhi Kitchen",
          title: "Whole Wheat Dinner Rolls & Croissants",
          category: "Bakery & Bread",
          quantity: 60,
          weight: 9.5,
          expiry: makeFutureIso(3.2),
          location: "Downtown Core",
          diet: "Vegetarian • Ambient",
          address: "42 Market Street, Suite 4B",
          notes: "Freshly baked this morning",
          status: "Available",
          assignedNgo: "Unassigned",
          qrToken: makeQrToken("FD-1002"),
          qrVerified: false,
          createdAt: "2026-11-27"
        },
        {
          id: "FD-1003",
          owner: "Adhi Kitchen",
          title: "Grilled Paneer & Herb Rice Bowls",
          category: "Cooked Meals",
          quantity: 30,
          weight: 11,
          expiry: makeFutureIso(2.4),
          location: "Greenwood North",
          diet: "Vegetarian • Hot/Fresh",
          address: "42 Market Street, Suite 4B",
          notes: "Individual biodegradable boxes",
          status: "Approved",
          assignedNgo: "Green Spoon Orphanage",
          qrToken: makeQrToken("FD-1003"),
          qrVerified: false,
          createdAt: "2026-11-27"
        },
        {
          id: "FD-1004",
          owner: "Adhi Kitchen",
          title: "Mixed Lentil Soup & Steamed Rice",
          category: "Cooked Meals",
          quantity: 55,
          weight: 20,
          expiry: "2026-11-25T21:00",
          location: "Downtown Core",
          diet: "Vegan • Hot/Fresh",
          address: "42 Market Street, Suite 4B",
          notes: "Delivered before evening service",
          status: "Delivered",
          assignedNgo: "Hope Kitchen Shelter",
          qrToken: makeQrToken("FD-1004"),
          qrVerified: true,
          createdAt: "2026-11-25"
        },
        {
          id: "FD-1005",
          owner: "Sunrise Artisan Bakery",
          title: "Multigrain Loaves & Bagels",
          category: "Bakery & Bread",
          quantity: 80,
          weight: 14,
          expiry: makeFutureIso(11),
          location: "Greenwood North",
          diet: "Vegan • Ambient",
          address: "118 Oak Avenue",
          notes: "Packed in paper crates",
          status: "Available",
          assignedNgo: "Unassigned",
          qrToken: makeQrToken("FD-1005"),
          qrVerified: false,
          createdAt: "2026-11-27"
        },
        {
          id: "FD-1006",
          owner: "FreshMart Grocers",
          title: "Organic Apples, Carrots & Tomatoes",
          category: "Fresh Produce",
          quantity: 95,
          weight: 32,
          expiry: "2026-11-29T18:00",
          location: "Riverside East",
          diet: "Vegan • Ambient",
          address: "77 Riverwalk Plaza",
          notes: "Grade-A surplus produce crates",
          status: "Delivered",
          assignedNgo: "StreetCare Collective",
          qrToken: makeQrToken("FD-1006"),
          qrVerified: true,
          createdAt: "2026-11-26"
        },
        {
          id: "FD-1007",
          owner: "Metro Campus Dining",
          title: "Packaged Yogurt & Fruit Cups",
          category: "Dairy & Beverages",
          quantity: 50,
          weight: 12,
          expiry: makeFutureIso(6.5),
          location: "Downtown Core",
          diet: "Vegetarian • Refrigerated",
          address: "9 University Way",
          notes: "Requires insulated cooler",
          status: "Approved",
          assignedNgo: "Hope Kitchen Shelter",
          qrToken: makeQrToken("FD-1007"),
          qrVerified: false,
          createdAt: "2026-11-27"
        },
        {
          id: "FD-1008",
          owner: "FreshMart Grocers",
          title: "Dry Pasta, Rice & Canned Beans",
          category: "Packaged Goods",
          quantity: 120,
          weight: 45,
          expiry: "2027-02-15T12:00",
          location: "Tech Park South",
          diet: "Packaged • Dry Storage",
          address: "77 Riverwalk Plaza",
          notes: "Pallet ready at loading dock 2",
          status: "Pending",
          assignedNgo: "CareBridge Youth Home",
          qrToken: makeQrToken("FD-1008"),
          qrVerified: false,
          createdAt: "2026-11-27"
        }
      ],
      pickupRequests: [
        {
          id: "PR-501",
          donationId: "FD-1001",
          foodTitle: "Vegetable Biryani & Raita Trays",
          ngoName: "Hope Kitchen Shelter",
          volunteer: "Rohan Das (Van #12)",
          pickupWindow: "Today, 5:30 PM - 6:15 PM",
          servings: 45,
          location: "Downtown Core",
          status: "Pending",
          trackingStage: 0,
          etaMinutes: 24
        },
        {
          id: "PR-502",
          donationId: "FD-1003",
          foodTitle: "Grilled Paneer & Herb Rice Bowls",
          ngoName: "Green Spoon Orphanage",
          volunteer: "Anita Verma (Volunteer)",
          pickupWindow: "Today, 4:45 PM - 5:30 PM",
          servings: 30,
          location: "Greenwood North",
          status: "Approved",
          trackingStage: 1,
          etaMinutes: 11
        },
        {
          id: "PR-503",
          donationId: "FD-1004",
          foodTitle: "Mixed Lentil Soup & Steamed Rice",
          ngoName: "Hope Kitchen Shelter",
          volunteer: "Rohan Das (Van #12)",
          pickupWindow: "2026-11-25, 6:00 PM",
          servings: 55,
          location: "Downtown Core",
          status: "Delivered",
          trackingStage: 3,
          etaMinutes: 0
        }
      ],
      ngoRequests: [
        {
          id: "NR-301",
          ngoName: "Hope Kitchen Shelter",
          zone: "Downtown Core",
          neededItem: "Hot Cooked Dinner Meals",
          servingsNeeded: 60,
          urgency: "High",
          neededBy: "Today, 7:00 PM",
          notes: "Evening shelter dinner for 60 residents.",
          fulfilled: false
        },
        {
          id: "NR-302",
          ngoName: "Green Spoon Orphanage",
          zone: "Greenwood North",
          neededItem: "Fresh Fruits, Milk & Bakery",
          servingsNeeded: 40,
          urgency: "Medium",
          neededBy: "Tomorrow, 8:30 AM",
          notes: "Breakfast supplies for children aged 6-14.",
          fulfilled: false
        },
        {
          id: "NR-303",
          ngoName: "StreetCare Collective",
          zone: "Riverside East",
          neededItem: "Packaged Dry Rations & Water",
          servingsNeeded: 100,
          urgency: "High",
          neededBy: "Today, 8:00 PM",
          notes: "Night outreach distribution kits.",
          fulfilled: false
        },
        {
          id: "NR-304",
          ngoName: "CareBridge Youth Home",
          zone: "Tech Park South",
          neededItem: "Healthy Lunch Boxes",
          servingsNeeded: 35,
          urgency: "Low",
          neededBy: "2026-11-29, 12:00 PM",
          notes: "Weekend community workshop meals.",
          fulfilled: false
        }
      ],
      notifications: [
        {
          id: "NTF-1",
          title: "New Pickup Request from Hope Kitchen Shelter",
          message: "Volunteer Rohan Das requested pickup for 45 servings of Vegetable Biryani & Raita Trays.",
          time: "12 mins ago",
          read: false
        },
        {
          id: "NTF-2",
          title: "Pickup Approved for Grilled Paneer Bowls",
          message: "Green Spoon Orphanage pickup slot confirmed for 4:45 PM - 5:30 PM.",
          time: "1 hour ago",
          read: false
        },
        {
          id: "NTF-3",
          title: "Delivery Completed & Verified",
          message: "55 meals of Mixed Lentil Soup were delivered to Hope Kitchen Shelter.",
          time: "2 days ago",
          read: true
        }
      ],
      complaints: [
        {
          id: "CMP-401",
          reporter: "Hope Kitchen Shelter",
          subject: "Late pickup arrival at Downtown Hub",
          related: "FD-992 • Pickup Delay",
          priority: "Medium",
          date: "2026-11-26",
          details: "Assigned courier arrived 40 minutes past the scheduled window.",
          status: "Open",
          adminNote: ""
        },
        {
          id: "CMP-402",
          reporter: "Sunrise Artisan Bakery",
          subject: "Incorrect container count logged",
          related: "FD-987 • Inventory Mismatch",
          priority: "Low",
          date: "2026-11-24",
          details: "6 crates were handed over, receipt showed 5 crates.",
          status: "In Review",
          adminNote: "Checking volunteer scan log."
        },
        {
          id: "CMP-403",
          reporter: "StreetCare Collective",
          subject: "Chilled item temperature alert",
          related: "FD-975 • Dairy Handling",
          priority: "High",
          date: "2026-11-22",
          details: "Insulated box seal was loose during transit; item replaced.",
          status: "Resolved",
          adminNote: "Issued new insulated crates to zone coordinator."
        }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createSeedState();
      const parsed = JSON.parse(raw);
      return { ...createSeedState(), ...parsed };
    } catch {
      return createSeedState();
    }
  }

  let state = loadState();

  const filters = {
    myDonationsStatus: "all",
    myDonationsSearch: "",
    pickupStatus: "all",
    ngoUrgency: "all",
    donorStatus: "all",
    donorSearch: "",
    ngoStatus: "all",
    ngoSearch: "",
    reportCategory: "all",
    reportStatus: "all",
    complaintStatus: "all",
    finderOrigin: state.profile.zone || "Downtown Core",
    finderRadius: "all",
    customCoords: null,
    activeQrDonationId: null,
    lastAiDetection: null
  };

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message, type = "success") {
    const container = document.getElementById("toastContainer");
    const toast = document.createElement("div");
    toast.className = `toast ${type === "warn" ? "warn" : ""}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 3200);
  }

  function formatDateTime(val) {
    if (!val) return "Flexible";
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return escapeHtml(val);
    return d.toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function statusBadge(status) {
    const map = {
      Available: "badge-info",
      Pending: "badge-warn",
      Approved: "badge-success",
      Delivered: "badge-success",
      Verified: "badge-success",
      Active: "badge-success",
      Open: "badge-danger",
      "In Review": "badge-warn",
      Resolved: "badge-success",
      Suspended: "badge-danger",
      Inactive: "badge-neutral",
      Declined: "badge-danger",
      High: "badge-danger",
      Medium: "badge-warn",
      Low: "badge-neutral"
    };
    const cls = map[status] || "badge-neutral";
    return `<span class="badge ${cls}">${escapeHtml(status)}</span>`;
  }

  function addNotification(title, message) {
    state.notifications.unshift({
      id: "NTF-" + Date.now(),
      title,
      message,
      time: "Just now",
      read: false
    });
  }

  function getUserDonations() {
    return state.donations.filter((d) => d.owner === state.profile.name || d.owner === "Adhi Kitchen");
  }

  function setPortal(portal, targetView) {
    state.portal = portal;
    const defaultView = portal === "admin" ? "admin-overview" : "overview";
    state.currentView = targetView || defaultView;
    saveState();
    renderAll();
  }

  function navigateTo(viewId) {
    const meta = VIEW_META[viewId];
    if (!meta) return;
    state.portal = meta.portal;
    state.currentView = viewId;
    saveState();
    renderAll();
    closeMobileSidebar();
  }

  function closeMobileSidebar() {
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebarBackdrop").classList.remove("show");
  }

  function populateLocationSelects() {
    const activeZones = state.locations.filter((l) => l.active);
    const optionsHtml = activeZones
      .map((l) => `<option value="${escapeHtml(l.zone)}">${escapeHtml(l.zone)} (${escapeHtml(l.city)})</option>`)
      .join("");

    const foodLoc = document.getElementById("foodLocation");
    const profZone = document.getElementById("profileZone");
    if (foodLoc) {
      const prev = foodLoc.value;
      foodLoc.innerHTML = optionsHtml || `<option value="Downtown Core">Downtown Core</option>`;
      if (prev && activeZones.some((z) => z.zone === prev)) foodLoc.value = prev;
      else if (activeZones.some((z) => z.zone === state.profile.zone)) foodLoc.value = state.profile.zone;
    }
    if (profZone) {
      profZone.innerHTML = state.locations
        .map((l) => `<option value="${escapeHtml(l.zone)}">${escapeHtml(l.zone)}</option>`)
        .join("");
      profZone.value = state.profile.zone;
    }

    const finderOrigin = document.getElementById("finderOriginSelect");
    if (finderOrigin) {
      finderOrigin.innerHTML = state.locations
        .map((l) => `<option value="${escapeHtml(l.zone)}">${escapeHtml(l.zone)}</option>`)
        .join("");
      if (state.locations.some((l) => l.zone === filters.finderOrigin)) {
        finderOrigin.value = filters.finderOrigin;
      }
    }
  }

  function syncNavigationUI() {
    const userNav = document.getElementById("userNav");
    const adminNav = document.getElementById("adminNav");
    const isAdmin = state.portal === "admin";

    userNav.classList.toggle("hidden", isAdmin);
    adminNav.classList.toggle("hidden", !isAdmin);

    document.querySelectorAll(".portal-btn").forEach((btn) => {
      const active = btn.dataset.portal === state.portal;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    document.querySelectorAll(".nav-item").forEach((item) => {
      item.classList.toggle("active", item.dataset.view === state.currentView);
    });

    document.querySelectorAll(".view").forEach((viewEl) => {
      viewEl.classList.toggle("active", viewEl.id === `view-${state.currentView}`);
    });

    const meta = VIEW_META[state.currentView] || VIEW_META.overview;
    document.getElementById("pageTitle").textContent = meta.title;
    document.getElementById("pageSubtitle").textContent = meta.subtitle;
    document.getElementById("quickAddBtn").classList.toggle("hidden", isAdmin);
  }

  function syncBadgesAndTopbar() {
    const myDonations = getUserDonations();
    const pendingPickups = state.pickupRequests.filter((p) => p.status === "Pending").length;
    const openNgoReqs = state.ngoRequests.filter((r) => !r.fulfilled).length;
    const unreadNotifs = state.notifications.filter((n) => !n.read).length;
    const openComplaints = state.complaints.filter((c) => c.status !== "Resolved").length;
    const totalMeals = state.donations
      .filter((d) => d.status === "Delivered")
      .reduce((sum, d) => sum + Number(d.quantity || 0), 0);

    document.getElementById("badgeMyDonations").textContent = myDonations.length;
    document.getElementById("badgePickupRequests").textContent = pendingPickups;
    document.getElementById("badgeNgoRequests").textContent = openNgoReqs;
    document.getElementById("badgeNotifications").textContent = unreadNotifs;
    document.getElementById("badgeComplaints").textContent = openComplaints;
    document.getElementById("badgeNearbyNgos").textContent = state.ngos.filter((n) => n.status === "Verified").length;
    document.getElementById("badgeExpiryAlerts").textContent = getExpiringDonations().length;
    document.getElementById("sidebarMealsSaved").textContent = `${totalMeals} Meals Saved`;

    const bellCount = document.getElementById("topbarBellCount");
    bellCount.textContent = unreadNotifs;
    bellCount.classList.toggle("hidden", unreadNotifs === 0);

    const initials = state.profile.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("") || "FS";
    document.getElementById("topbarAvatar").textContent = initials;
    document.getElementById("topbarUserName").textContent = state.profile.name;
    document.getElementById("topbarUserRole").textContent =
      state.portal === "admin" ? "Platform Admin" : state.profile.role;
  }

  function getExpiryMeta(expiry) {
    const msLeft = new Date(expiry).getTime() - Date.now();
    if (Number.isNaN(msLeft)) return { label: "Scheduled", level: "neutral", msLeft: Infinity };
    if (msLeft <= 0) return { label: "Expired", level: "danger", msLeft };
    const totalMins = Math.floor(msLeft / 60000);
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    const label = hrs > 0 ? `${hrs}h ${mins}m left` : `${mins}m left`;
    if (msLeft <= 2 * 3600 * 1000) return { label: `Urgent • ${label}`, level: "danger", msLeft };
    if (msLeft <= 4 * 3600 * 1000) return { label: `Soon • ${label}`, level: "warn", msLeft };
    return { label: `Fresh • ${label}`, level: "success", msLeft };
  }

  function getExpiringDonations() {
    return state.donations.filter((d) => {
      if (d.status === "Delivered") return false;
      const meta = getExpiryMeta(d.expiry);
      return meta.msLeft <= 4 * 3600 * 1000;
    });
  }

  function renderUserOverview() {
    const mine = getUserDonations();
    const availableCount = mine.filter((d) => d.status === "Available").length;
    const pendingPickups = state.pickupRequests.filter((p) => p.status === "Pending").length;
    const deliveredMeals = mine
      .filter((d) => d.status === "Delivered")
      .reduce((sum, d) => sum + Number(d.quantity || 0), 0);

    const expiring = getExpiringDonations();
    const expiryBanner = document.getElementById("overviewExpiryBanner");
    if (expiring.length > 0) {
      const top = expiring[0];
      const meta = getExpiryMeta(top.expiry);
      expiryBanner.classList.remove("hidden");
      expiryBanner.innerHTML = `
        <div>
          <strong>Food Expiry Alert (${expiring.length} active):</strong>
          ${escapeHtml(top.title)} (${escapeHtml(meta.label)}) needs priority NGO dispatch.
        </div>
        <button type="button" class="btn btn-secondary btn-sm" data-goto="live-alerts">Open Live Alerts</button>
      `;
    } else {
      expiryBanner.classList.add("hidden");
    }

    document.getElementById("userOverviewStats").innerHTML = `
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">My Donations</span><span class="stat-tag">Total</span></div>
        <div class="stat-value">${mine.length}</div>
        <div class="stat-foot">${availableCount} currently available</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Pickup Requests</span><span class="stat-tag warn">Action</span></div>
        <div class="stat-value">${pendingPickups}</div>
        <div class="stat-foot">Awaiting your confirmation</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Meals Delivered</span><span class="stat-tag">Impact</span></div>
        <div class="stat-value">${deliveredMeals}</div>
        <div class="stat-foot">Confirmed community handoffs</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Active NGO Needs</span><span class="stat-tag info">Live</span></div>
        <div class="stat-value">${state.ngoRequests.filter((n) => !n.fulfilled).length}</div>
        <div class="stat-foot">Verified shelters requesting food</div>
      </div>
    `;

    const recent = mine.slice(0, 4);
    document.getElementById("overviewRecentDonations").innerHTML = recent.length
      ? recent
          .map(
            (d) => `
          <div class="list-item">
            <div class="list-item-body">
              <strong>${escapeHtml(d.title)}</strong>
              <small>${d.quantity} meals • ${escapeHtml(d.location)} • Pickup by ${formatDateTime(d.expiry)}</small>
            </div>
            ${statusBadge(d.status)}
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">No donations yet. Click "+ Add Food Donation" to share surplus food.</div>`;

    const urgentNgos = state.ngoRequests.filter((n) => !n.fulfilled).slice(0, 3);
    document.getElementById("overviewUrgentNgos").innerHTML = urgentNgos.length
      ? urgentNgos
          .map(
            (n) => `
          <div class="list-item">
            <div class="list-item-body">
              <strong>${escapeHtml(n.ngoName)}</strong>
              <small>${escapeHtml(n.neededItem)} (${n.servingsNeeded} meals) • ${escapeHtml(n.zone)}</small>
            </div>
            ${statusBadge(n.urgency)}
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">All current NGO requests have been fulfilled!</div>`;
  }

  function renderMyDonations() {
    const query = filters.myDonationsSearch.trim().toLowerCase();
    const list = getUserDonations().filter((d) => {
      const matchStatus = filters.myDonationsStatus === "all" || d.status === filters.myDonationsStatus;
      const matchQuery =
        !query ||
        d.title.toLowerCase().includes(query) ||
        d.location.toLowerCase().includes(query) ||
        d.category.toLowerCase().includes(query);
      return matchStatus && matchQuery;
    });

    const tbody = document.getElementById("myDonationsTable");
    tbody.innerHTML = list.length
      ? list
          .map(
            (d) => `
          <tr>
            <td>
              <span class="cell-title">${escapeHtml(d.title)}</span>
              <span class="cell-sub">${escapeHtml(d.id)} • ${escapeHtml(d.diet)}</span>
            </td>
            <td>${escapeHtml(d.category)}</td>
            <td><strong>${d.quantity} meals</strong><span class="cell-sub">${d.weight || "-"} kg</span></td>
            <td>${escapeHtml(d.location)}</td>
            <td>
              <span>${formatDateTime(d.expiry)}</span>
              ${
                d.status !== "Delivered"
                  ? `<span class="cell-sub">${escapeHtml(getExpiryMeta(d.expiry).label)}</span>`
                  : `<span class="cell-sub">${d.qrVerified ? "QR Verified" : "Completed"}</span>`
              }
            </td>
            <td>${statusBadge(d.status)}</td>
            <td>
              <div class="btn-row">
                <button type="button" class="btn btn-secondary btn-sm" data-action="show-qr" data-id="${escapeHtml(d.id)}">QR Pass</button>
                ${
                  d.status === "Available"
                    ? `<button type="button" class="btn btn-secondary btn-sm" data-action="mark-delivered" data-id="${escapeHtml(d.id)}">Mark Delivered</button>`
                    : ""
                }
                ${
                  d.status !== "Delivered"
                    ? `<button type="button" class="btn btn-danger-outline btn-sm" data-action="delete-donation" data-id="${escapeHtml(d.id)}">Remove</button>`
                    : ""
                }
              </div>
            </td>
          </tr>
        `
          )
          .join("")
      : `<tr><td colspan="7"><div class="empty-state">No donations match this filter.</div></td></tr>`;
  }

  function renderPickupRequests() {
    const list = state.pickupRequests.filter(
      (p) => filters.pickupStatus === "all" || p.status === filters.pickupStatus
    );
    const container = document.getElementById("pickupRequestsList");

    container.innerHTML = list.length
      ? list
          .map(
            (p) => `
          <div class="mini-card">
            <div class="mini-card-top">
              <div>
                <h4>${escapeHtml(p.foodTitle)}</h4>
                <span class="cell-sub">${escapeHtml(p.id)} • ${escapeHtml(p.ngoName)}</span>
              </div>
              ${statusBadge(p.status)}
            </div>
            <div class="mini-meta">
              <span><strong>Volunteer:</strong> ${escapeHtml(p.volunteer)}</span>
              <span><strong>Pickup Window:</strong> ${escapeHtml(p.pickupWindow)}</span>
              <span><strong>Quantity:</strong> ${p.servings} meals • ${escapeHtml(p.location)}</span>
              ${
                p.status === "Approved"
                  ? `<span><strong>Live ETA:</strong> ${p.etaMinutes || 8} mins (${["Scheduled", "En Route", "Arriving Now", "Delivered"][p.trackingStage || 1]})</span>`
                  : ""
              }
            </div>
            <div class="mini-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-action="show-qr" data-id="${escapeHtml(p.donationId)}">QR Pass</button>
              ${
                p.status === "Pending"
                  ? `
                    <button type="button" class="btn btn-primary btn-sm" data-action="approve-pickup" data-id="${escapeHtml(p.id)}">Approve Pickup</button>
                    <button type="button" class="btn btn-danger-outline btn-sm" data-action="decline-pickup" data-id="${escapeHtml(p.id)}">Decline</button>
                  `
                  : ""
              }
              ${
                p.status === "Approved"
                  ? `<button type="button" class="btn btn-primary btn-sm" data-action="complete-pickup" data-id="${escapeHtml(p.id)}">Confirm Delivery</button>`
                  : ""
              }
              ${p.status === "Delivered" ? `<span class="cell-sub">Delivery completed</span>` : ""}
            </div>
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">No pickup requests in this category.</div>`;
  }

  function renderNgoRequests() {
    const list = state.ngoRequests.filter(
      (n) => filters.ngoUrgency === "all" || n.urgency === filters.ngoUrgency
    );
    const container = document.getElementById("ngoRequestsList");

    container.innerHTML = list.length
      ? list
          .map(
            (n) => `
          <div class="mini-card">
            <div class="mini-card-top">
              <div>
                <h4>${escapeHtml(n.ngoName)}</h4>
                <span class="cell-sub">${escapeHtml(n.zone)} • Needed by ${escapeHtml(n.neededBy)}</span>
              </div>
              ${n.fulfilled ? statusBadge("Approved") : statusBadge(n.urgency)}
            </div>
            <div class="mini-meta">
              <span><strong>Requesting:</strong> ${escapeHtml(n.neededItem)}</span>
              <span><strong>Target Quantity:</strong> ${n.servingsNeeded} meals</span>
              <span>${escapeHtml(n.notes)}</span>
            </div>
            <div class="mini-actions">
              ${
                n.fulfilled
                  ? `<span class="badge badge-success">Pledged / Fulfilled</span>`
                  : `<button type="button" class="btn btn-primary btn-sm" data-action="fulfill-ngo" data-id="${escapeHtml(n.id)}">Offer Food &amp; Fulfill</button>`
              }
            </div>
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">No NGO requests match the selected urgency level.</div>`;
  }

  function renderDonationHistory() {
    const historyItems = state.donations.filter((d) => d.status === "Delivered");
    const tbody = document.getElementById("historyTable");
    tbody.innerHTML = historyItems.length
      ? historyItems
          .map(
            (d) => `
          <tr>
            <td><strong>${escapeHtml(d.id)}</strong></td>
            <td>${escapeHtml(d.title)}</td>
            <td>${d.quantity} meals</td>
            <td>${escapeHtml(d.assignedNgo)}</td>
            <td>${escapeHtml(d.location)}</td>
            <td>${escapeHtml(d.createdAt)}</td>
            <td>${statusBadge(d.status)}</td>
          </tr>
        `
          )
          .join("")
      : `<tr><td colspan="7"><div class="empty-state">No completed donations recorded yet.</div></td></tr>`;
  }

  function renderNotifications() {
    const container = document.getElementById("notificationsList");
    container.innerHTML = state.notifications.length
      ? state.notifications
          .map(
            (n) => `
          <div class="list-item ${n.read ? "" : "unread"}">
            <div class="list-item-body">
              <strong>${escapeHtml(n.title)}</strong>
              <small>${escapeHtml(n.message)} • ${escapeHtml(n.time)}</small>
            </div>
            ${
              n.read
                ? `<span class="badge badge-neutral">Read</span>`
                : `<button type="button" class="btn btn-secondary btn-sm" data-action="read-notif" data-id="${escapeHtml(n.id)}">Mark Read</button>`
            }
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">You're all caught up — no notifications.</div>`;
  }

  function renderProfileForm() {
    document.getElementById("profileName").value = state.profile.name;
    document.getElementById("profileRole").value = state.profile.role;
    document.getElementById("profileEmail").value = state.profile.email;
    document.getElementById("profilePhone").value = state.profile.phone;
    document.getElementById("profileAddress").value = state.profile.address;
    document.getElementById("profileNotifyPickup").checked = Boolean(state.profile.notifyPickup);
    document.getElementById("profileNotifyUrgent").checked = Boolean(state.profile.notifyUrgent);
  }

  function renderAdminOverview() {
    const totalUsers = state.donors.length + state.ngos.length;
    const totalDonations = state.donations.length;
    const availableFood = state.donations.filter((d) => d.status === "Available").length;
    const pendingRequests =
      state.donations.filter((d) => d.status === "Pending").length +
      state.pickupRequests.filter((p) => p.status === "Pending").length;
    const approvedDonations = state.donations.filter((d) => d.status === "Approved").length;
    const completeDeliveries = state.donations.filter((d) => d.status === "Delivered").length;

    document.getElementById("adminOverviewStats").innerHTML = `
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Total Users</span><span class="stat-tag info">Accounts</span></div>
        <div class="stat-value">${totalUsers}</div>
        <div class="stat-foot">${state.donors.length} donors • ${state.ngos.length} NGOs</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Total Food Donations</span><span class="stat-tag">All Time</span></div>
        <div class="stat-value">${totalDonations}</div>
        <div class="stat-foot">${state.donations.reduce((s, d) => s + Number(d.quantity || 0), 0)} total servings logged</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Available Food</span><span class="stat-tag">Live</span></div>
        <div class="stat-value">${availableFood}</div>
        <div class="stat-foot">Ready for NGO claiming</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Pending Requests</span><span class="stat-tag warn">Queue</span></div>
        <div class="stat-value">${pendingRequests}</div>
        <div class="stat-foot">Pickup &amp; listing approvals</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Approved Donations</span><span class="stat-tag info">In Transit</span></div>
        <div class="stat-value">${approvedDonations}</div>
        <div class="stat-foot">Scheduled for handoff</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Complete Deliveries</span><span class="stat-tag">Success</span></div>
        <div class="stat-value">${completeDeliveries}</div>
        <div class="stat-foot">Verified completed shares</div>
      </div>
    `;

    // Category Breakdown Chart
    const categories = {};
    state.donations.forEach((d) => {
      categories[d.category] = (categories[d.category] || 0) + Number(d.quantity || 0);
    });
    const maxMeals = Math.max(1, ...Object.values(categories));
    document.getElementById("adminCategoryChart").innerHTML = Object.entries(categories)
      .sort((a, b) => b[1] - a[1])
      .map(([cat, meals]) => {
        const pct = Math.round((meals / maxMeals) * 100);
        return `
          <div class="chart-row">
            <div class="chart-row-head">
              <span>${escapeHtml(cat)}</span>
              <span>${meals} servings</span>
            </div>
            <div class="chart-track">
              <div class="chart-fill" style="width: ${pct}%"></div>
            </div>
          </div>
        `;
      })
      .join("");

    // Pending Admin Queue
    const pendingDonors = state.donors.filter((d) => d.status === "Pending");
    const pendingNgos = state.ngos.filter((n) => n.status === "Pending");
    const openComplaints = state.complaints.filter((c) => c.status === "Open");

    const queueItems = [
      ...pendingDonors.map((d) => ({
        title: `Verify Donor: ${d.name}`,
        sub: `${d.type} • ${d.location}`,
        view: "manage-donors",
        badge: "Pending"
      })),
      ...pendingNgos.map((n) => ({
        title: `Verify NGO: ${n.name}`,
        sub: `${n.regId} • ${n.zone}`,
        view: "manage-ngos",
        badge: "Pending"
      })),
      ...openComplaints.map((c) => ({
        title: `Open Complaint: ${c.subject}`,
        sub: `Reported by ${c.reporter}`,
        view: "complaints",
        badge: c.priority
      }))
    ];

    document.getElementById("adminActionQueue").innerHTML = queueItems.length
      ? queueItems
          .map(
            (q) => `
          <div class="list-item">
            <div class="list-item-body">
              <strong>${escapeHtml(q.title)}</strong>
              <small>${escapeHtml(q.sub)}</small>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-goto="${escapeHtml(q.view)}">Review</button>
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">No pending approvals or open complaints.</div>`;
  }

  function renderManageDonors() {
    const query = filters.donorSearch.trim().toLowerCase();
    const list = state.donors.filter((d) => {
      const matchStatus = filters.donorStatus === "all" || d.status === filters.donorStatus;
      const matchQuery =
        !query ||
        d.name.toLowerCase().includes(query) ||
        d.type.toLowerCase().includes(query) ||
        d.location.toLowerCase().includes(query);
      return matchStatus && matchQuery;
    });

    document.getElementById("manageDonorsTable").innerHTML = list.length
      ? list
          .map(
            (d) => `
          <tr>
            <td><strong>${escapeHtml(d.name)}</strong><span class="cell-sub">${escapeHtml(d.id)}</span></td>
            <td>${escapeHtml(d.type)}</td>
            <td>${escapeHtml(d.location)}</td>
            <td>${d.donationsCount}</td>
            <td>${d.mealsShared}</td>
            <td>${statusBadge(d.status)}</td>
            <td>
              <div class="btn-row">
                ${
                  d.status !== "Verified"
                    ? `<button type="button" class="btn btn-primary btn-sm" data-action="verify-donor" data-id="${escapeHtml(d.id)}">Verify</button>`
                    : `<button type="button" class="btn btn-danger-outline btn-sm" data-action="suspend-donor" data-id="${escapeHtml(d.id)}">Suspend</button>`
                }
              </div>
            </td>
          </tr>
        `
          )
          .join("")
      : `<tr><td colspan="7"><div class="empty-state">No donors found.</div></td></tr>`;
  }

  function renderManageNgos() {
    const query = filters.ngoSearch.trim().toLowerCase();
    const list = state.ngos.filter((n) => {
      const matchStatus = filters.ngoStatus === "all" || n.status === filters.ngoStatus;
      const matchQuery =
        !query ||
        n.name.toLowerCase().includes(query) ||
        n.regId.toLowerCase().includes(query) ||
        n.zone.toLowerCase().includes(query);
      return matchStatus && matchQuery;
    });

    document.getElementById("manageNgosTable").innerHTML = list.length
      ? list
          .map(
            (n) => `
          <tr>
            <td><strong>${escapeHtml(n.name)}</strong><span class="cell-sub">${escapeHtml(n.id)}</span></td>
            <td>${escapeHtml(n.regId)}</td>
            <td>${escapeHtml(n.zone)}</td>
            <td>${escapeHtml(n.capacity)}</td>
            <td>${n.deliveries}</td>
            <td>${statusBadge(n.status)}</td>
            <td>
              <div class="btn-row">
                ${
                  n.status !== "Verified"
                    ? `<button type="button" class="btn btn-primary btn-sm" data-action="verify-ngo" data-id="${escapeHtml(n.id)}">Approve NGO</button>`
                    : `<button type="button" class="btn btn-danger-outline btn-sm" data-action="suspend-ngo" data-id="${escapeHtml(n.id)}">Suspend</button>`
                }
              </div>
            </td>
          </tr>
        `
          )
          .join("")
      : `<tr><td colspan="7"><div class="empty-state">No NGOs found.</div></td></tr>`;
  }

  function getFilteredReportRows() {
    return state.donations.filter((d) => {
      const matchCat = filters.reportCategory === "all" || d.category === filters.reportCategory;
      const matchStatus = filters.reportStatus === "all" || d.status === filters.reportStatus;
      return matchCat && matchStatus;
    });
  }

  function renderDonationReports() {
    const rows = getFilteredReportRows();
    const totalMeals = rows.reduce((s, d) => s + Number(d.quantity || 0), 0);
    const totalKg = rows.reduce((s, d) => s + Number(d.weight || 0), 0).toFixed(1);
    const delivered = rows.filter((d) => d.status === "Delivered").length;
    const rate = rows.length ? Math.round((delivered / rows.length) * 100) : 0;

    document.getElementById("reportSummaryStats").innerHTML = `
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Matching Records</span></div>
        <div class="stat-value">${rows.length}</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Total Servings</span></div>
        <div class="stat-value">${totalMeals}</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Estimated Weight</span></div>
        <div class="stat-value">${totalKg} kg</div>
      </div>
      <div class="stat-card">
        <div class="stat-top"><span class="stat-label">Delivery Rate</span></div>
        <div class="stat-value">${rate}%</div>
      </div>
    `;

    document.getElementById("donationReportsTable").innerHTML = rows.length
      ? rows
          .map(
            (d) => `
          <tr>
            <td><strong>${escapeHtml(d.id)}</strong></td>
            <td>${escapeHtml(d.owner)}</td>
            <td>${escapeHtml(d.title)}</td>
            <td>${escapeHtml(d.category)}</td>
            <td>${d.quantity} meals / ${d.weight || 0} kg</td>
            <td>${escapeHtml(d.location)}</td>
            <td>${escapeHtml(d.assignedNgo)}</td>
            <td>${statusBadge(d.status)}</td>
          </tr>
        `
          )
          .join("")
      : `<tr><td colspan="8"><div class="empty-state">No records match the selected report filters.</div></td></tr>`;
  }

  function renderComplaints() {
    const list = state.complaints.filter(
      (c) => filters.complaintStatus === "all" || c.status === filters.complaintStatus
    );
    const container = document.getElementById("complaintsList");

    container.innerHTML = list.length
      ? list
          .map(
            (c) => `
          <div class="mini-card">
            <div class="mini-card-top">
              <div>
                <h4>${escapeHtml(c.subject)}</h4>
                <span class="cell-sub">${escapeHtml(c.id)} • ${escapeHtml(c.reporter)}</span>
              </div>
              ${statusBadge(c.status)}
            </div>
            <div class="mini-meta">
              <span><strong>Reference:</strong> ${escapeHtml(c.related)} (${escapeHtml(c.date)})</span>
              <span><strong>Priority:</strong> ${statusBadge(c.priority)}</span>
              <span>${escapeHtml(c.details)}</span>
              ${c.adminNote ? `<span><strong>Admin Note:</strong> ${escapeHtml(c.adminNote)}</span>` : ""}
            </div>
            <div class="mini-actions">
              ${
                c.status === "Open"
                  ? `<button type="button" class="btn btn-secondary btn-sm" data-action="review-complaint" data-id="${escapeHtml(c.id)}">Mark In Review</button>`
                  : ""
              }
              ${
                c.status !== "Resolved"
                  ? `<button type="button" class="btn btn-primary btn-sm" data-action="resolve-complaint" data-id="${escapeHtml(c.id)}">Resolve Ticket</button>`
                  : `<span class="cell-sub">Closed &amp; Resolved</span>`
              }
            </div>
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">No complaints found for this status filter.</div>`;
  }

  function renderLocations() {
    document.getElementById("locationsTable").innerHTML = state.locations
      .map((loc) => {
        const activeCount = state.donations.filter(
          (d) => d.location === loc.zone && d.status !== "Delivered"
        ).length;
        return `
          <tr>
            <td><strong>${escapeHtml(loc.zone)}</strong><span class="cell-sub">${escapeHtml(loc.id)}</span></td>
            <td>${escapeHtml(loc.city)}</td>
            <td>${escapeHtml(loc.coordinator)}</td>
            <td>${activeCount}</td>
            <td>${statusBadge(loc.active ? "Active" : "Inactive")}</td>
            <td>
              <div class="btn-row">
                <button type="button" class="btn btn-secondary btn-sm" data-action="toggle-location" data-id="${escapeHtml(loc.id)}">
                  ${loc.active ? "Pause Zone" : "Activate"}
                </button>
                <button type="button" class="btn btn-danger-outline btn-sm" data-action="delete-location" data-id="${escapeHtml(loc.id)}">
                  Remove
                </button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  // ================= SPECIAL FEATURES: AI, NEARBY NGO, LIVE ALERTS, QR =================

  function haversineKm(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function renderNearbyNgos() {
    const originCoords =
      filters.customCoords || ZONE_COORDS[filters.finderOrigin] || ZONE_COORDS["Downtown Core"];
    const maxRadius = filters.finderRadius === "all" ? Infinity : Number(filters.finderRadius);

    const verifiedNgos = state.ngos
      .filter((n) => n.status === "Verified")
      .map((n) => {
        const coords = ZONE_COORDS[n.zone] || { lat: n.lat || 40.758, lng: n.lng || -73.985 };
        const lat = n.lat || coords.lat;
        const lng = n.lng || coords.lng;
        const distKm = Number(haversineKm(originCoords.lat, originCoords.lng, lat, lng).toFixed(1));
        const driveMins = Math.max(4, Math.round(distKm * 3.4 + 3));
        return { ...n, lat, lng, distKm, driveMins };
      })
      .filter((n) => n.distKm <= maxRadius)
      .sort((a, b) => a.distKm - b.distKm);

    document.getElementById("finderOriginLabel").textContent = filters.customCoords
      ? `Origin: Live GPS (${filters.customCoords.lat.toFixed(3)}, ${filters.customCoords.lng.toFixed(3)})`
      : `Origin: ${filters.finderOrigin}`;
    document.getElementById("finderMatchCount").textContent = `${verifiedNgos.length} NGOs nearby`;

    // Render SVG Radar Map
    const cx = 180;
    const cy = 155;
    const maxScaleKm = 7;
    const pins = verifiedNgos
      .map((n, idx) => {
        const dLat = (n.lat - originCoords.lat) * 111;
        const dLng = (n.lng - originCoords.lng) * 85;
        const dist = Math.hypot(dLat, dLng) || 0.4;
        const clamped = Math.min(dist, maxScaleKm - 0.5);
        const angle = Math.atan2(dLat, dLng) || idx * 1.6;
        const px = cx + (clamped / maxScaleKm) * 120 * Math.cos(angle);
        const py = cy - (clamped / maxScaleKm) * 120 * Math.sin(angle);
        return `
          <g>
            <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="9" fill="#177245" stroke="#ffffff" stroke-width="2.5"></circle>
            <text x="${px.toFixed(1)}" y="${(py - 13).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#103622">${escapeHtml(n.name.split(" ")[0])} (${n.distKm}km)</text>
          </g>
        `;
      })
      .join("");

    document.getElementById("ngoRadarMap").innerHTML = `
      <svg viewBox="0 0 360 310" role="img" aria-label="Proximity radar of nearby NGOs">
        <circle cx="${cx}" cy="${cy}" r="125" fill="none" stroke="#9fd3b3" stroke-dasharray="4 4"/>
        <circle cx="${cx}" cy="${cy}" r="85" fill="none" stroke="#9fd3b3" stroke-dasharray="4 4"/>
        <circle cx="${cx}" cy="${cy}" r="45" fill="none" stroke="#9fd3b3" stroke-dasharray="4 4"/>
        <text x="${cx + 4}" y="${cy - 48}" font-size="9" fill="#3a6b50">2 km</text>
        <text x="${cx + 4}" y="${cy - 88}" font-size="9" fill="#3a6b50">4 km</text>
        <text x="${cx + 4}" y="${cy - 128}" font-size="9" fill="#3a6b50">6 km</text>
        <circle cx="${cx}" cy="${cy}" r="9" fill="#e67e22" stroke="#ffffff" stroke-width="3"></circle>
        <text x="${cx}" y="${cy + 22}" text-anchor="middle" font-size="10" font-weight="700" fill="#7d4108">Your Location</text>
        ${pins}
      </svg>
    `;

    document.getElementById("nearbyNgoList").innerHTML = verifiedNgos.length
      ? verifiedNgos
          .map(
            (n) => `
          <div class="list-item">
            <div class="list-item-body">
              <strong>${escapeHtml(n.name)} • ${n.distKm} km away</strong>
              <small>${escapeHtml(n.zone)} • ~${n.driveMins} min drive • Capacity: ${escapeHtml(n.capacity)}</small>
              <small>Accepts: ${escapeHtml((n.accepts || ["All Surplus"]).join(", "))}</small>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-action="donate-to-ngo" data-id="${escapeHtml(n.id)}">Donate Here</button>
          </div>
        `
          )
          .join("")
      : `<div class="empty-state">No verified NGOs within this distance filter.</div>`;
  }

  function generateQrSvg(token) {
    const size = 21;
    const matrix = Array.from({ length: size }, () => Array(size).fill(false));

    const drawFinder = (r0, c0) => {
      for (let r = 0; r < 7; r += 1) {
        for (let c = 0; c < 7; c += 1) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          matrix[r0 + r][c0 + c] = border || center;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (let i = 8; i < size - 8; i += 1) {
      matrix[6][i] = i % 2 === 0;
      matrix[i][6] = i % 2 === 0;
    }

    let seed = 2166136261;
    for (let i = 0; i < token.length; i += 1) {
      seed ^= token.charCodeAt(i);
      seed = Math.imul(seed, 16777619);
    }

    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        const inFinder =
          (r < 8 && c < 8) || (r < 8 && c >= size - 8) || (r >= size - 8 && c < 8);
        const inTiming = r === 6 || c === 6;
        if (inFinder || inTiming) continue;
        seed = (Math.imul(seed ^ (r * 31 + c), 1664525) + 1013904223) >>> 0;
        matrix[r][c] = (seed & 1) === 1;
      }
    }

    const rects = [];
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (matrix[r][c]) {
          rects.push(`<rect x="${c + 1}" y="${r + 1}" width="1" height="1" fill="#0f291e"/>`);
        }
      }
    }
    return `<svg viewBox="0 0 ${size + 2} ${size + 2}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QR code for ${escapeHtml(token)}"><rect width="${size + 2}" height="${size + 2}" fill="#ffffff"/>${rects.join("")}</svg>`;
  }

  function openQrModal(donationId) {
    const don = state.donations.find((d) => d.id === donationId);
    if (!don) return;
    if (!don.qrToken) don.qrToken = makeQrToken(don.id);
    filters.activeQrDonationId = don.id;

    document.getElementById("qrModalSub").textContent = `${don.id} • ${don.title}`;
    document.getElementById("qrSvgContainer").innerHTML = generateQrSvg(don.qrToken);
    document.getElementById("qrModalToken").textContent = don.qrToken;
    document.getElementById("qrModalMeta").textContent =
      `Donor: ${don.owner} • NGO: ${don.assignedNgo} • Status: ${don.status}${don.qrVerified ? " (QR Verified)" : ""}`;
    document.getElementById("verifyFromModalBtn").classList.toggle("hidden", don.status === "Delivered");
    document.getElementById("qrModal").classList.remove("hidden");
  }

  function closeQrModal() {
    document.getElementById("qrModal").classList.add("hidden");
  }

  function verifyQrToken(rawToken) {
    const token = String(rawToken || "").trim().toUpperCase();
    const statusBox = document.getElementById("qrVerifyStatusBox");
    const don = state.donations.find((d) => (d.qrToken || makeQrToken(d.id)).toUpperCase() === token);

    if (!don) {
      statusBox.className = "qr-status-box";
      statusBox.innerHTML = `<strong style="color: var(--danger);">Invalid QR Token:</strong> No active donation matched <code>${escapeHtml(rawToken)}</code>.`;
      showToast("QR token not recognized.", "warn");
      return false;
    }

    don.status = "Delivered";
    don.qrVerified = true;
    if (don.assignedNgo === "Unassigned") don.assignedNgo = "QR Verified NGO";

    const pickup = state.pickupRequests.find((p) => p.donationId === don.id);
    if (pickup) {
      pickup.status = "Delivered";
      pickup.trackingStage = 3;
      pickup.etaMinutes = 0;
    }

    addNotification(
      "QR Handover Verified",
      `${don.title} (${don.id}) verified via QR token ${token} and marked Delivered.`
    );
    saveState();
    renderAll();

    statusBox.className = "qr-status-box verified";
    statusBox.innerHTML = `<strong>Verified &amp; Delivered!</strong> ${escapeHtml(don.title)} (${escapeHtml(don.id)}) handed over to ${escapeHtml(don.assignedNgo)} at ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}.`;
    showToast(`QR Verified: ${don.id} marked Delivered!`);
    return true;
  }

  function renderLiveAlerts() {
    const stageLabels = ["Scheduled", "En Route", "Arriving", "Delivered"];
    const activePickups = state.pickupRequests.filter((p) => p.status !== "Declined");

    document.getElementById("livePickupTrackerList").innerHTML = activePickups.length
      ? activePickups
          .map((p) => {
            const stage = p.status === "Delivered" ? 3 : p.trackingStage || (p.status === "Approved" ? 1 : 0);
            const stepsHtml = stageLabels
              .map((lbl, idx) => {
                const cls = idx < stage ? "done" : idx === stage ? "current" : "";
                return `<div class="tracker-step ${cls}">${lbl}</div>`;
              })
              .join("");
            return `
              <div class="tracker-card">
                <div class="tracker-head">
                  <div>
                    <strong>${escapeHtml(p.foodTitle)}</strong>
                    <span class="cell-sub">${escapeHtml(p.volunteer)} • ${escapeHtml(p.ngoName)}</span>
                  </div>
                  ${statusBadge(p.status === "Delivered" ? "Delivered" : `ETA ${p.etaMinutes || 10}m`)}
                </div>
                <div class="tracker-steps">${stepsHtml}</div>
                <div class="btn-row">
                  <button type="button" class="btn btn-secondary btn-sm" data-action="show-qr" data-id="${escapeHtml(p.donationId)}">Show QR Pass</button>
                  ${
                    p.status !== "Delivered"
                      ? `<button type="button" class="btn btn-primary btn-sm" data-action="advance-tracking" data-id="${escapeHtml(p.id)}">Update Live Step</button>`
                      : `<span class="cell-sub">Handover verified</span>`
                  }
                </div>
              </div>
            `;
          })
          .join("")
      : `<div class="empty-state">No active pickups being tracked right now.</div>`;

    const activeFood = state.donations
      .filter((d) => d.status !== "Delivered")
      .sort((a, b) => getExpiryMeta(a.expiry).msLeft - getExpiryMeta(b.expiry).msLeft);

    document.getElementById("liveClockLabel").textContent =
      `Live Monitor • ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;

    document.getElementById("expiryAlertsList").innerHTML = activeFood.length
      ? activeFood
          .map((d) => {
            const meta = getExpiryMeta(d.expiry);
            const badgeCls =
              meta.level === "danger" ? "badge-danger" : meta.level === "warn" ? "badge-warn" : "badge-success";
            return `
              <div class="mini-card">
                <div class="mini-card-top">
                  <div>
                    <h4>${escapeHtml(d.title)}</h4>
                    <span class="cell-sub">${escapeHtml(d.id)} • ${escapeHtml(d.location)}</span>
                  </div>
                  <span class="badge ${badgeCls}">${escapeHtml(meta.label)}</span>
                </div>
                <div class="mini-meta">
                  <span><strong>Quantity:</strong> ${d.quantity} meals (${d.weight || 0} kg)</span>
                  <span><strong>Storage:</strong> ${escapeHtml(d.diet)}</span>
                  <span><strong>Assigned NGO:</strong> ${escapeHtml(d.assignedNgo)}</span>
                </div>
                <div class="mini-actions">
                  <button type="button" class="btn btn-secondary btn-sm" data-action="show-qr" data-id="${escapeHtml(d.id)}">QR Pass</button>
                  <button type="button" class="btn btn-primary btn-sm" data-action="boost-expiry" data-id="${escapeHtml(d.id)}">Send Priority Alert</button>
                </div>
              </div>
            `;
          })
          .join("")
      : `<div class="empty-state">No active food listings awaiting pickup.</div>`;
  }

  function buildSampleDataUrl(kind) {
    const configs = {
      biryani: { bg: "#f7c873", accent: "#c9621d", dot: "#2e8b57", label: "Cooked Meal Tray" },
      bakery: { bg: "#e8b878", accent: "#9e5c24", dot: "#f5e3c3", label: "Artisan Bakery Box" },
      produce: { bg: "#87cf7c", accent: "#27823f", dot: "#e04838", label: "Fresh Produce Crate" }
    };
    const c = configs[kind] || configs.biryani;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200">
      <rect width="320" height="200" fill="${c.bg}" rx="12"/>
      <circle cx="110" cy="100" r="56" fill="${c.accent}" opacity="0.88"/>
      <circle cx="205" cy="105" r="46" fill="${c.dot}" opacity="0.9"/>
      <rect x="20" y="154" width="280" height="30" rx="8" fill="#10291e" opacity="0.78"/>
      <text x="160" y="174" font-family="sans-serif" font-size="14" font-weight="bold" fill="#ffffff" text-anchor="middle">${c.label}</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function renderAiResult(detection) {
    filters.lastAiDetection = detection;
    document.getElementById("aiResultBox").innerHTML = `
      <div class="mini-card-top">
        <div>
          <strong>Detected: ${escapeHtml(detection.title)}</strong>
          <span class="cell-sub">AI Confidence: ${detection.confidence}% • Source: ${escapeHtml(detection.source)}</span>
        </div>
        <span class="badge badge-success">${escapeHtml(detection.category)}</span>
      </div>
      <div class="ai-metrics">
        <div class="ai-metric"><small>Est. Servings</small><strong>${detection.quantity} meals</strong></div>
        <div class="ai-metric"><small>Est. Weight</small><strong>${detection.weight} kg</strong></div>
        <div class="ai-metric"><small>Storage Profile</small><strong>${escapeHtml(detection.diet)}</strong></div>
        <div class="ai-metric"><small>Safe Pickup Window</small><strong>${detection.shelfHours} hours</strong></div>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-primary btn-sm" id="applyAiBtn">Apply AI Details to Form</button>
      </div>
    `;
  }

  function applyAiDetectionToForm() {
    const d = filters.lastAiDetection;
    if (!d) return;
    document.getElementById("foodTitle").value = d.title;
    document.getElementById("foodCategory").value = d.category;
    document.getElementById("foodQuantity").value = d.quantity;
    document.getElementById("foodWeight").value = d.weight;
    document.getElementById("foodDiet").value = d.diet;
    document.getElementById("foodExpiry").value = makeFutureIso(d.shelfHours);
    document.getElementById("foodNotes").value = d.notes;
    showToast("AI food details applied to donation form!");
  }

  function analyzeFoodFromImage(imgEl, labelHint) {
    const canvas = document.createElement("canvas");
    canvas.width = 48;
    canvas.height = 48;
    const ctx = canvas.getContext("2d");
    let avgR = 160;
    let avgG = 140;
    let avgB = 100;

    try {
      ctx.drawImage(imgEl, 0, 0, 48, 48);
      const data = ctx.getImageData(0, 0, 48, 48).data;
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      const pxCount = data.length / 4;
      for (let i = 0; i < data.length; i += 4) {
        rSum += data[i];
        gSum += data[i + 1];
        bSum += data[i + 2];
      }
      avgR = Math.round(rSum / pxCount);
      avgG = Math.round(gSum / pxCount);
      avgB = Math.round(bSum / pxCount);
    } catch {
      // Fallback to filename/color defaults if tainted
    }

    const name = String(labelHint || "").toLowerCase();
    let result;
    if (name.includes("bread") || name.includes("bakery") || name.includes("cake") || name.includes("roll")) {
      result = {
        title: "Assorted Bakery Loaves & Pastries",
        category: "Bakery & Bread",
        quantity: 45,
        weight: 8.5,
        diet: "Vegetarian • Ambient",
        shelfHours: 10,
        confidence: 95,
        source: "Vision + Bakery Profile",
        notes: "AI detected baked goods; keep in dry breathable boxes."
      };
    } else if (name.includes("produce") || name.includes("fruit") || name.includes("veg") || name.includes("apple") || avgG > avgR + 12) {
      result = {
        title: "Fresh Farm Produce & Salad Crate",
        category: "Fresh Produce",
        quantity: 65,
        weight: 22,
        diet: "Vegan • Ambient",
        shelfHours: 18,
        confidence: 93,
        source: "Green-Spectrum Vision Analysis",
        notes: "AI detected fresh produce; inspect for bruising before dispatch."
      };
    } else if (name.includes("milk") || name.includes("yogurt") || name.includes("dairy") || (avgR > 195 && avgG > 195 && avgB > 195)) {
      result = {
        title: "Chilled Dairy & Beverage Packs",
        category: "Dairy & Beverages",
        quantity: 40,
        weight: 12,
        diet: "Vegetarian • Refrigerated",
        shelfHours: 5,
        confidence: 91,
        source: "Cold-Chain Vision Classifier",
        notes: "AI recommends insulated cooler transport below 5°C."
      };
    } else if (name.includes("rice") || name.includes("pasta") || name.includes("pack") || name.includes("can")) {
      result = {
        title: "Packaged Dry Rations & Staples",
        category: "Packaged Goods",
        quantity: 90,
        weight: 30,
        diet: "Packaged • Dry Storage",
        shelfHours: 72,
        confidence: 94,
        source: "Packaging Texture Classifier",
        notes: "Sealed dry goods ready for bulk NGO pantry pickup."
      };
    } else {
      result = {
        title: "Prepared Hot Meal Trays (Rice & Curry)",
        category: "Cooked Meals",
        quantity: 40,
        weight: 14.5,
        diet: "Vegetarian • Hot/Fresh",
        shelfHours: 3.5,
        confidence: 94,
        source: `Color Profile RGB(${avgR},${avgG},${avgB})`,
        notes: "AI detected cooked meal trays; prioritize pickup within 3.5 hours."
      };
    }

    renderAiResult(result);
    applyAiDetectionToForm();
  }

  function renderAll() {
    populateLocationSelects();
    syncNavigationUI();
    syncBadgesAndTopbar();
    renderUserOverview();
    renderMyDonations();
    renderPickupRequests();
    renderNgoRequests();
    renderDonationHistory();
    renderNotifications();
    renderProfileForm();
    renderNearbyNgos();
    renderLiveAlerts();
    renderAdminOverview();
    renderManageDonors();
    renderManageNgos();
    renderDonationReports();
    renderComplaints();
    renderLocations();
  }

  function downloadCsv(filename, headers, rows) {
    const csvEscape = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const lines = [headers.map(csvEscape).join(","), ...rows.map((r) => r.map(csvEscape).join(","))];
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function bindEvents() {
    // Portal switching
    document.querySelectorAll(".portal-btn").forEach((btn) => {
      btn.addEventListener("click", () => setPortal(btn.dataset.portal));
    });

    // Sidebar navigation
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => navigateTo(btn.dataset.view));
    });

    // Quick topbar buttons
    document.getElementById("quickAddBtn").addEventListener("click", () => navigateTo("add-donation"));
    document.getElementById("topbarBellBtn").addEventListener("click", () => navigateTo("notifications"));
    document.getElementById("topbarProfileBtn").addEventListener("click", () => navigateTo("profile"));

    // Mobile drawer
    document.getElementById("menuToggle").addEventListener("click", () => {
      document.getElementById("sidebar").classList.toggle("open");
      document.getElementById("sidebarBackdrop").classList.toggle("show");
    });
    document.getElementById("sidebarBackdrop").addEventListener("click", closeMobileSidebar);

    // Delegated clicks for navigation links & item actions
    document.addEventListener("click", (e) => {
      const gotoBtn = e.target.closest("[data-goto]");
      if (gotoBtn) {
        navigateTo(gotoBtn.dataset.goto);
        return;
      }

      const actionBtn = e.target.closest("[data-action]");
      if (!actionBtn) return;

      const { action, id } = actionBtn.dataset;

      if (action === "delete-donation") {
        state.donations = state.donations.filter((d) => d.id !== id);
        state.pickupRequests = state.pickupRequests.filter((p) => p.donationId !== id);
        showToast("Donation listing removed.", "warn");
      } else if (action === "mark-delivered") {
        const d = state.donations.find((item) => item.id === id);
        if (d) {
          d.status = "Delivered";
          if (d.assignedNgo === "Unassigned") d.assignedNgo = "Community Direct";
          addNotification("Donation Delivered", `${d.title} was marked as delivered.`);
          showToast("Donation marked as delivered!");
        }
      } else if (action === "approve-pickup") {
        const pr = state.pickupRequests.find((p) => p.id === id);
        if (pr) {
          pr.status = "Approved";
          const don = state.donations.find((d) => d.id === pr.donationId);
          if (don) {
            don.status = "Approved";
            don.assignedNgo = pr.ngoName;
          }
          addNotification("Pickup Approved", `Approved ${pr.ngoName} pickup for ${pr.foodTitle}.`);
          showToast("Pickup request approved!");
        }
      } else if (action === "decline-pickup") {
        const pr = state.pickupRequests.find((p) => p.id === id);
        if (pr) {
          pr.status = "Declined";
          const don = state.donations.find((d) => d.id === pr.donationId);
          if (don) {
            don.status = "Available";
            don.assignedNgo = "Unassigned";
          }
          showToast("Pickup request declined.", "warn");
        }
      } else if (action === "complete-pickup") {
        const pr = state.pickupRequests.find((p) => p.id === id);
        if (pr) {
          pr.status = "Delivered";
          const don = state.donations.find((d) => d.id === pr.donationId);
          if (don) don.status = "Delivered";
          addNotification("Delivery Complete", `${pr.foodTitle} delivered to ${pr.ngoName}.`);
          showToast("Delivery confirmed and logged to history!");
        }
      } else if (action === "fulfill-ngo") {
        const req = state.ngoRequests.find((n) => n.id === id);
        if (req) {
          req.fulfilled = true;
          const newId = "FD-" + (1000 + state.donations.length + 1);
          state.donations.unshift({
            id: newId,
            owner: state.profile.name,
            title: `${req.neededItem} (NGO Pledge)`,
            category: "Cooked Meals",
            quantity: req.servingsNeeded,
            weight: Math.round(req.servingsNeeded * 0.35),
            expiry: new Date(Date.now() + 5 * 3600 * 1000).toISOString().slice(0, 16),
            location: req.zone,
            diet: "Vegetarian • Hot/Fresh",
            address: state.profile.address,
            notes: `Fulfilling NGO request ${req.id}`,
            status: "Approved",
            assignedNgo: req.ngoName,
            createdAt: new Date().toISOString().slice(0, 10)
          });
          addNotification("NGO Request Fulfilled", `Pledged ${req.servingsNeeded} meals to ${req.ngoName}.`);
          showToast(`Food pledge created for ${req.ngoName}!`);
        }
      } else if (action === "read-notif") {
        const n = state.notifications.find((item) => item.id === id);
        if (n) n.read = true;
      } else if (action === "verify-donor") {
        const d = state.donors.find((item) => item.id === id);
        if (d) {
          d.status = "Verified";
          showToast(`${d.name} verified.`);
        }
      } else if (action === "suspend-donor") {
        const d = state.donors.find((item) => item.id === id);
        if (d) {
          d.status = "Suspended";
          showToast(`${d.name} suspended.`, "warn");
        }
      } else if (action === "verify-ngo") {
        const n = state.ngos.find((item) => item.id === id);
        if (n) {
          n.status = "Verified";
          showToast(`${n.name} approved!`);
        }
      } else if (action === "suspend-ngo") {
        const n = state.ngos.find((item) => item.id === id);
        if (n) {
          n.status = "Suspended";
          showToast(`${n.name} suspended.`, "warn");
        }
      } else if (action === "review-complaint") {
        const c = state.complaints.find((item) => item.id === id);
        if (c) {
          c.status = "In Review";
          c.adminNote = "Assigned to dispatch quality lead.";
          showToast("Complaint marked In Review.");
        }
      } else if (action === "resolve-complaint") {
        const c = state.complaints.find((item) => item.id === id);
        if (c) {
          c.status = "Resolved";
          c.adminNote = "Resolved by Admin team with follow-up confirmation.";
          showToast("Complaint resolved!");
        }
      } else if (action === "toggle-location") {
        const loc = state.locations.find((item) => item.id === id);
        if (loc) {
          loc.active = !loc.active;
          showToast(`${loc.zone} is now ${loc.active ? "Active" : "Inactive"}.`);
        }
      } else if (action === "delete-location") {
        state.locations = state.locations.filter((item) => item.id !== id);
        showToast("Location removed.", "warn");
      } else if (action === "show-qr") {
        openQrModal(id);
        return;
      } else if (action === "donate-to-ngo") {
        const ngo = state.ngos.find((n) => n.id === id);
        if (ngo) {
          navigateTo("add-donation");
          document.getElementById("foodLocation").value = ngo.zone;
          document.getElementById("foodNotes").value = `Targeted direct offer for ${ngo.name} (${ngo.zone})`;
          showToast(`Donation form pre-targeted to ${ngo.name}!`);
          return;
        }
      } else if (action === "advance-tracking") {
        const pr = state.pickupRequests.find((p) => p.id === id);
        if (pr) {
          const next = Math.min(3, (pr.trackingStage || 0) + 1);
          pr.trackingStage = next;
          if (next === 1) {
            pr.status = "Approved";
            pr.etaMinutes = 14;
            showToast("Volunteer is now En Route!");
          } else if (next === 2) {
            pr.status = "Approved";
            pr.etaMinutes = 3;
            showToast("Volunteer arriving in ~3 minutes!");
          } else if (next === 3) {
            pr.status = "Delivered";
            pr.etaMinutes = 0;
            const don = state.donations.find((d) => d.id === pr.donationId);
            if (don) don.status = "Delivered";
            addNotification("Real-Time Pickup Delivered", `${pr.foodTitle} reached ${pr.ngoName}.`);
            showToast("Pickup completed & delivered!");
          }
        }
      } else if (action === "boost-expiry") {
        const don = state.donations.find((d) => d.id === id);
        if (don) {
          addNotification(
            "Priority Expiry Alert Sent",
            `Dispatched urgent pickup alert for ${don.title} in ${don.location} (${getExpiryMeta(don.expiry).label}).`
          );
          showToast(`Priority alert sent to nearby NGOs in ${don.location}!`);
        }
      }

      saveState();
      renderAll();
    });

    // Add Food Donation form
    document.getElementById("addDonationForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const newId = "FD-" + (1000 + state.donations.length + 1);
      const newDonation = {
        id: newId,
        owner: state.profile.name,
        title: document.getElementById("foodTitle").value.trim(),
        category: document.getElementById("foodCategory").value,
        quantity: Number(document.getElementById("foodQuantity").value),
        weight: Number(document.getElementById("foodWeight").value || 0),
        expiry: document.getElementById("foodExpiry").value,
        location: document.getElementById("foodLocation").value,
        diet: document.getElementById("foodDiet").value,
        address: document.getElementById("foodAddress").value.trim(),
        notes: document.getElementById("foodNotes").value.trim(),
        status: "Available",
        assignedNgo: "Unassigned",
        qrToken: makeQrToken(newId),
        qrVerified: false,
        createdAt: new Date().toISOString().slice(0, 10)
      };

      state.donations.unshift(newDonation);
      addNotification("Food Donation Published", `${newDonation.title} (${newDonation.quantity} meals) is now live with QR ${newDonation.qrToken}.`);
      saveState();
      e.target.reset();
      showToast("Food donation published with QR verification pass!");
      navigateTo("my-donations");
    });

    // Profile Settings form
    document.getElementById("profileForm").addEventListener("submit", (e) => {
      e.preventDefault();
      state.profile.name = document.getElementById("profileName").value.trim();
      state.profile.role = document.getElementById("profileRole").value;
      state.profile.email = document.getElementById("profileEmail").value.trim();
      state.profile.phone = document.getElementById("profilePhone").value.trim();
      state.profile.zone = document.getElementById("profileZone").value;
      state.profile.address = document.getElementById("profileAddress").value.trim();
      state.profile.notifyPickup = document.getElementById("profileNotifyPickup").checked;
      state.profile.notifyUrgent = document.getElementById("profileNotifyUrgent").checked;
      saveState();
      renderAll();
      showToast("Profile settings saved!");
    });

    // Submit Complaint form
    document.getElementById("submitComplaintForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const subject = document.getElementById("complaintSubject").value.trim();
      const priority = document.getElementById("complaintPriority").value;
      const details = document.getElementById("complaintDetails").value.trim();

      state.complaints.unshift({
        id: "CMP-" + (400 + state.complaints.length + 1),
        reporter: state.profile.name,
        subject,
        related: "User Submitted Ticket",
        priority,
        date: new Date().toISOString().slice(0, 10),
        details,
        status: "Open",
        adminNote: ""
      });
      addNotification("Complaint Ticket Created", `Your ticket "${subject}" was sent to Admin support.`);
      saveState();
      e.target.reset();
      renderAll();
      showToast("Complaint submitted to Admin panel.");
    });

    // Add Location form
    document.getElementById("addLocationForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const zone = document.getElementById("locZoneName").value.trim();
      const city = document.getElementById("locCity").value.trim();
      const coordinator = document.getElementById("locCoordinator").value.trim();
      state.locations.push({
        id: "LOC-" + (state.locations.length + 1),
        zone,
        city,
        coordinator,
        active: true
      });
      saveState();
      e.target.reset();
      renderAll();
      showToast(`Added service location: ${zone}`);
    });

    // Notifications toolbar
    document.getElementById("markAllReadBtn").addEventListener("click", () => {
      state.notifications.forEach((n) => (n.read = true));
      saveState();
      renderAll();
      showToast("All notifications marked as read.");
    });

    document.getElementById("clearReadNotifBtn").addEventListener("click", () => {
      state.notifications = state.notifications.filter((n) => !n.read);
      saveState();
      renderAll();
      showToast("Cleared read notifications.");
    });

    // Reset Demo Data
    document.getElementById("resetDemoBtn").addEventListener("click", () => {
      state = createSeedState();
      saveState();
      renderAll();
      showToast("Demo data restored.");
    });

    // Filters & Searches
    document.getElementById("myDonationsSearch").addEventListener("input", (e) => {
      filters.myDonationsSearch = e.target.value;
      renderMyDonations();
    });

    document.getElementById("myDonationsFilter").addEventListener("click", (e) => {
      const pill = e.target.closest(".pill");
      if (!pill) return;
      filters.myDonationsStatus = pill.dataset.status;
      e.currentTarget.querySelectorAll(".pill").forEach((p) => p.classList.toggle("active", p === pill));
      renderMyDonations();
    });

    document.getElementById("pickupFilter").addEventListener("click", (e) => {
      const pill = e.target.closest(".pill");
      if (!pill) return;
      filters.pickupStatus = pill.dataset.status;
      e.currentTarget.querySelectorAll(".pill").forEach((p) => p.classList.toggle("active", p === pill));
      renderPickupRequests();
    });

    document.getElementById("ngoUrgencyFilter").addEventListener("change", (e) => {
      filters.ngoUrgency = e.target.value;
      renderNgoRequests();
    });

    document.getElementById("donorSearch").addEventListener("input", (e) => {
      filters.donorSearch = e.target.value;
      renderManageDonors();
    });

    document.getElementById("donorStatusFilter").addEventListener("click", (e) => {
      const pill = e.target.closest(".pill");
      if (!pill) return;
      filters.donorStatus = pill.dataset.status;
      e.currentTarget.querySelectorAll(".pill").forEach((p) => p.classList.toggle("active", p === pill));
      renderManageDonors();
    });

    document.getElementById("ngoSearch").addEventListener("input", (e) => {
      filters.ngoSearch = e.target.value;
      renderManageNgos();
    });

    document.getElementById("ngoStatusFilter").addEventListener("click", (e) => {
      const pill = e.target.closest(".pill");
      if (!pill) return;
      filters.ngoStatus = pill.dataset.status;
      e.currentTarget.querySelectorAll(".pill").forEach((p) => p.classList.toggle("active", p === pill));
      renderManageNgos();
    });

    document.getElementById("reportCategoryFilter").addEventListener("change", (e) => {
      filters.reportCategory = e.target.value;
      renderDonationReports();
    });

    document.getElementById("reportStatusFilter").addEventListener("change", (e) => {
      filters.reportStatus = e.target.value;
      renderDonationReports();
    });

    document.getElementById("complaintStatusFilter").addEventListener("click", (e) => {
      const pill = e.target.closest(".pill");
      if (!pill) return;
      filters.complaintStatus = pill.dataset.status;
      e.currentTarget.querySelectorAll(".pill").forEach((p) => p.classList.toggle("active", p === pill));
      renderComplaints();
    });

    // CSV Exports
    document.getElementById("exportUserHistoryBtn").addEventListener("click", () => {
      const items = state.donations.filter((d) => d.status === "Delivered");
      downloadCsv(
        "food-share-donation-history.csv",
        ["ID", "Food Item", "Meals", "NGO", "Location", "Date", "Status"],
        items.map((d) => [d.id, d.title, d.quantity, d.assignedNgo, d.location, d.createdAt, d.status])
      );
      showToast("Donation history CSV exported.");
    });

    document.getElementById("exportAdminReportBtn").addEventListener("click", () => {
      const rows = getFilteredReportRows();
      downloadCsv(
        "food-share-admin-report.csv",
        ["ID", "Donor", "Food Item", "Category", "Servings", "Weight(kg)", "Location", "Assigned NGO", "Status"],
        rows.map((d) => [d.id, d.owner, d.title, d.category, d.quantity, d.weight, d.location, d.assignedNgo, d.status])
      );
      showToast("Admin donation report CSV exported.");
    });

    // AI Food Recognition Events
    document.getElementById("aiFoodImageInput").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = document.getElementById("aiPreviewImage");
        img.src = reader.result;
        img.classList.remove("hidden");
        document.getElementById("aiPreviewWrap").classList.add("hidden");
        img.onload = () => analyzeFoodFromImage(img, file.name);
      };
      reader.readAsDataURL(file);
    });

    document.querySelectorAll("[data-ai-sample]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const kind = btn.dataset.aiSample;
        const img = document.getElementById("aiPreviewImage");
        img.src = buildSampleDataUrl(kind);
        img.classList.remove("hidden");
        document.getElementById("aiPreviewWrap").classList.add("hidden");
        const hintMap = {
          biryani: "biryani_cooked_meal.jpg",
          bakery: "bakery_bread_box.jpg",
          produce: "fresh_produce_crate.jpg"
        };
        img.onload = () => analyzeFoodFromImage(img, hintMap[kind] || kind);
      });
    });

    document.getElementById("aiResultBox").addEventListener("click", (e) => {
      if (e.target.closest("#applyAiBtn")) applyAiDetectionToForm();
    });

    // Nearby NGO Finder Events
    document.getElementById("finderOriginSelect").addEventListener("change", (e) => {
      filters.finderOrigin = e.target.value;
      filters.customCoords = null;
      renderNearbyNgos();
    });

    document.getElementById("finderRadiusSelect").addEventListener("change", (e) => {
      filters.finderRadius = e.target.value;
      renderNearbyNgos();
    });

    document.getElementById("detectGpsBtn").addEventListener("click", () => {
      if (!navigator.geolocation) {
        showToast("Browser GPS unavailable; using selected zone coordinates.", "warn");
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          filters.customCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          renderNearbyNgos();
          showToast("Live GPS coordinates detected!");
        },
        () => {
          filters.customCoords = null;
          renderNearbyNgos();
          showToast("Location permission denied; using selected zone hub.", "warn");
        },
        { timeout: 4000 }
      );
    });

    // Real-Time Pickup & QR Verification Events
    document.getElementById("simulatePickupTickBtn").addEventListener("click", () => {
      const target = state.pickupRequests.find((p) => p.status === "Approved" || p.status === "Pending");
      if (!target) {
        showToast("All pickups are already completed.", "warn");
        return;
      }
      target.trackingStage = Math.min(3, (target.trackingStage || 0) + 1);
      if (target.trackingStage === 1) {
        target.status = "Approved";
        target.etaMinutes = 12;
      } else if (target.trackingStage === 2) {
        target.status = "Approved";
        target.etaMinutes = 2;
      } else {
        target.status = "Delivered";
        target.etaMinutes = 0;
        const don = state.donations.find((d) => d.id === target.donationId);
        if (don) don.status = "Delivered";
      }
      saveState();
      renderAll();
      showToast(`Live pickup updated for ${target.foodTitle}`);
    });

    document.getElementById("qrVerifyForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("qrTokenInput");
      if (verifyQrToken(input.value)) {
        input.value = "";
      }
    });

    document.getElementById("qrQuickFillBtn").addEventListener("click", () => {
      const next = state.donations.find((d) => d.status === "Approved" || d.status === "Pending" || d.status === "Available");
      if (!next) {
        showToast("No pending donations left to verify.", "warn");
        return;
      }
      if (!next.qrToken) next.qrToken = makeQrToken(next.id);
      document.getElementById("qrTokenInput").value = next.qrToken;
      showToast(`Loaded QR token for ${next.id}`);
    });

    // QR Modal Events
    document.getElementById("closeQrModalBtn").addEventListener("click", closeQrModal);
    document.getElementById("qrModal").addEventListener("click", (e) => {
      if (e.target.id === "qrModal") closeQrModal();
    });
    document.getElementById("copyQrTokenBtn").addEventListener("click", () => {
      const token = document.getElementById("qrModalToken").textContent;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(token).catch(() => {});
      }
      showToast(`Copied token: ${token}`);
    });
    document.getElementById("verifyFromModalBtn").addEventListener("click", () => {
      const token = document.getElementById("qrModalToken").textContent;
      verifyQrToken(token);
      closeQrModal();
    });
  }

  function initDefaults() {
    const expiryInput = document.getElementById("foodExpiry");
    if (expiryInput && !expiryInput.value) {
      const soon = new Date(Date.now() + 4 * 3600 * 1000);
      soon.setMinutes(soon.getMinutes() - soon.getTimezoneOffset());
      expiryInput.value = soon.toISOString().slice(0, 16);
    }
    const addressInput = document.getElementById("foodAddress");
    if (addressInput && !addressInput.value) {
      addressInput.value = state.profile.address;
    }
  }

  bindEvents();
  initDefaults();
  renderAll();

  // Real-time 15-second live ticker for expiry countdowns & live pickup ETAs
  setInterval(() => {
    if (state.currentView === "live-alerts" || state.currentView === "overview" || state.currentView === "my-donations") {
      renderUserOverview();
      renderMyDonations();
      renderLiveAlerts();
      syncBadgesAndTopbar();
    }
  }, 15000);
})();
