// @ts-nocheck
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  ShieldCheck,
  Video,
  Clock,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Camera,
  Upload,
  Play,
  Square,
  RefreshCw,
  User,
  Store,
  Shield,
  LogOut,
  Plus,
  FileWarning,
  Eye,
  Radio,
  Sparkles,
  TrendingUp,
  IndianRupee,
  ClipboardCheck,
  Search,
  ChevronRight,
  Info,
  Award,
  BarChart3,
  MessageSquareWarning,
  Film,
  Check,
  AlertCircle,
  Lock,
  Smartphone
} from 'lucide-react';

// ============================================================================
// CONSTANTS & HELPERS
// ============================================================================

const STORAGE_KEY = 'swiggy_trustview_state_v1';

const ORDER_STAGES = [
  'Order placed',
  'Restaurant accepted',
  'Food preparation started',
  'Food preparation completed',
  'Picked up',
  'Delivered'
];

const EVIDENCE_BADGES = {
  verified: {
    label: 'Verified Evidence',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: CheckCircle2
  },
  pending: {
    label: 'Pending Evidence',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: Clock
  },
  recorded: {
    label: 'Recorded Evidence',
    className: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: Video
  },
  flagged: {
    label: 'Reported / Flagged',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
    icon: AlertTriangle
  }
};

const DEMO_ACCOUNTS = [
  {
    id: 'usr-cust-1',
    name: 'Aarav Sharma',
    email: 'aarav@trustview.in',
    password: 'customer123',
    role: 'customer',
    label: 'Customer'
  },
  {
    id: 'usr-rest-1',
    name: 'SpiceCraft Kitchen Manager',
    email: 'kitchen@spicecraft.in',
    password: 'kitchen123',
    role: 'restaurant',
    restaurantId: 'rest-1',
    label: 'Restaurant (SpiceCraft)'
  },
  {
    id: 'usr-admin-1',
    name: 'Priya Nair (Swiggy Trust Ops)',
    email: 'admin@swiggytrust.in',
    password: 'admin123',
    role: 'admin',
    label: 'Admin / Swiggy'
  }
];

const VERIFICATION_PROMPTS = [
  'Show printed Order Ticket #{ORDER_ID} and pan across the active prep station',
  'Hold up the covered food container next to Order Ticket #{ORDER_ID} for 3 seconds',
  'Show gloved hands sealing the dish for #{ORDER_ID} and pan to the clean counter',
  'Display Order #{ORDER_ID} on the kitchen screen and show the chef wearing a hairnet'
];

const DELAY_REASONS = [
  'High peak-hour kitchen volume',
  'Fresh batch preparation in progress',
  'Specialty ingredient restocking',
  'Quality re-check / re-plating required',
  'Packaging & sealing queue'
];

const COMPLAINT_CATEGORIES = [
  'Hygiene concerns',
  'Missing preparation video',
  'Suspicious video',
  'Incorrect delay information',
  'Other'
];

// Format currency in Indian numbering system (e.g. ₹1,50,000)
function formatINR(amount) {
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

function formatTimestamp(isoString) {
  if (!isoString) return 'N/A';
  const d = new Date(isoString);
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
}

function generateId(prefix) {
  return `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
}

// ============================================================================
// REAL PLAYABLE HTML5 DEMO VIDEO GENERATOR (CANVAS -> WEBM BLOB)
// ============================================================================

async function generatePlayableDemoVideo({ orderId, restaurantName, dishName, timestampLabel }) {
  return new Promise((resolve) => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');

      if (!ctx || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
        resolve(null);
        return;
      }

      const stream = canvas.captureStream(15);
      const mimeTypes = [
        'video/webm;codecs=vp9',
        'video/webm;codecs=vp8',
        'video/webm'
      ];
      const supportedMime = mimeTypes.find((m) => MediaRecorder.isTypeSupported(m)) || '';
      const recorder = new MediaRecorder(stream, supportedMime ? { mimeType: supportedMime } : undefined);
      const chunks = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: supportedMime || 'video/webm' });
        const url = URL.createObjectURL(blob);
        resolve(url);
      };

      recorder.start();

      let frame = 0;
      const totalFrames = 45; // ~3 seconds of smooth animated playable video
      const drawFrame = () => {
        // Kitchen prep station stylized background
        const grad = ctx.createLinearGradient(0, 0, 640, 360);
        grad.addColorStop(0, '#1e293b');
        grad.addColorStop(1, '#0f172a');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 640, 360);

        // Stainless steel prep table
        ctx.fillStyle = '#334155';
        ctx.fillRect(0, 230, 640, 130);
        ctx.fillStyle = '#475569';
        ctx.fillRect(0, 230, 640, 6);

        // Animated cooking steam / plating motion
        const progress = frame / totalFrames;
        const dishX = 240 + Math.sin(progress * Math.PI * 2) * 18;
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.ellipse(dishX + 80, 265, 95, 28, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FC8019';
        ctx.beginPath();
        ctx.ellipse(dishX + 80, 260, 72, 18, 0, 0, Math.PI * 2);
        ctx.fill();

        // Steam wisps
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          const sx = dishX + 50 + i * 30;
          const sy = 235 - ((frame * 2 + i * 15) % 45);
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(sx + 8, sy - 15, sx - 4, sy - 30);
          ctx.stroke();
        }

        // Top overlay bar
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(0, 0, 640, 56);

        // Orange REC dot
        ctx.fillStyle = frame % 10 < 5 ? '#ef4444' : '#991b1b';
        ctx.beginPath();
        ctx.arc(24, 28, 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 15px sans-serif';
        ctx.fillText(`TRUSTCLIP • ${orderId} • ${restaurantName}`, 42, 33);

        // Demo Evidence watermark badge
        ctx.fillStyle = '#FC8019';
        ctx.fillRect(16, 70, 255, 26);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px sans-serif';
        ctx.fillText('DEMO PREP CLIP (RECORDED EVIDENCE)', 26, 87);

        // Dish & hygiene HUD
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.font = '14px sans-serif';
        ctx.fillText(`Preparing: ${dishName}`, 16, 122);
        ctx.fillStyle = '#94a3b8';
        ctx.font = '12px monospace';
        ctx.fillText(`SERVER TIMESTAMP: ${timestampLabel}`, 16, 338);
        ctx.fillText(`CLIP PROGRESS: ${Math.min(100, Math.round(progress * 100))}%`, 485, 338);

        frame++;
        if (frame <= totalFrames) {
          setTimeout(drawFrame, 60);
        } else {
          recorder.stop();
          stream.getTracks().forEach((t) => t.stop());
        }
      };

      drawFrame();
    } catch (err) {
      resolve(null);
    }
  });
}

// ============================================================================
// REALISTIC SEEDED DEMO DATA
// ============================================================================

function getInitialData() {
  const now = Date.now();
  const minsAgo = (m) => new Date(now - m * 60000).toISOString();

  const restaurants = [
    {
      id: 'rest-1',
      name: 'SpiceCraft Kitchen',
      cuisine: 'North Indian, Mughlai',
      location: 'Indiranagar, Bengaluru',
      fssaiCertified: true,
      fssaiLicense: 'FSSAI-11224334001892',
      lastAuditDate: '2026-11-14',
      liveStreamAvailable: true,
      liveStreamCamera: 'Station 2 - Main Tandoor & Plating',
      avgPrepTime: 18,
      hygieneDefaults: {
        gloves: true,
        hairnet: true,
        cleanSurface: true,
        foodCovered: true,
        kitchenClean: true
      }
    },
    {
      id: 'rest-2',
      name: 'Biryani Blues Express',
      cuisine: 'Hyderabadi, Biryani',
      location: 'Koramangala, Bengaluru',
      fssaiCertified: true,
      fssaiLicense: 'FSSAI-11224334002410',
      lastAuditDate: '2026-10-28',
      liveStreamAvailable: false,
      liveStreamCamera: null,
      avgPrepTime: 22,
      hygieneDefaults: {
        gloves: true,
        hairnet: true,
        cleanSurface: true,
        foodCovered: true,
        kitchenClean: true
      }
    },
    {
      id: 'rest-3',
      name: 'Wok & Roll Studio',
      cuisine: 'Pan-Asian, Dimsum',
      location: 'HSR Layout, Bengaluru',
      fssaiCertified: true,
      fssaiLicense: 'FSSAI-11224334003911',
      lastAuditDate: '2026-12-01',
      liveStreamAvailable: true,
      liveStreamCamera: 'Wok Line A - Live Prep Feed',
      avgPrepTime: 16,
      hygieneDefaults: {
        gloves: true,
        hairnet: true,
        cleanSurface: true,
        foodCovered: false,
        kitchenClean: true
      }
    },
    {
      id: 'rest-4',
      name: 'Crust & Crumb Pizzeria',
      cuisine: 'Italian, Wood-Fired Pizza',
      location: 'Whitefield, Bengaluru',
      fssaiCertified: false,
      fssaiLicense: 'Renewal Pending',
      lastAuditDate: '2026-06-12',
      liveStreamAvailable: false,
      liveStreamCamera: null,
      avgPrepTime: 29,
      hygieneDefaults: {
        gloves: false,
        hairnet: true,
        cleanSurface: true,
        foodCovered: true,
        kitchenClean: false
      }
    },
    {
      id: 'rest-5',
      name: 'Tandoor Republic',
      cuisine: 'Punjabi, Kebabs',
      location: 'Jayanagar, Bengaluru',
      fssaiCertified: true,
      fssaiLicense: 'FSSAI-11224334005502',
      lastAuditDate: '2026-11-30',
      liveStreamAvailable: true,
      liveStreamCamera: 'Packaging & Dispatch Counter',
      avgPrepTime: 21,
      hygieneDefaults: {
        gloves: true,
        hairnet: true,
        cleanSurface: true,
        foodCovered: true,
        kitchenClean: true
      }
    }
  ];

  const orders = [
    {
      id: 'SWG-1001',
      customerId: 'usr-cust-1',
      customerName: 'Aarav Sharma',
      restaurantId: 'rest-1',
      restaurantName: 'SpiceCraft Kitchen',
      items: ['Paneer Tikka Masala', '2x Garlic Naan', 'Jeera Rice'],
      total: 485,
      stageIndex: 2, // Food preparation started
      status: ORDER_STAGES[2],
      createdAt: minsAgo(18),
      estimatedPrepMins: 18,
      actualPrepMins: 16,
      delayed: false,
      delayInfo: null,
      hygieneChecklist: {
        gloves: true,
        hairnet: true,
        cleanSurface: true,
        foodCovered: true,
        kitchenClean: true
      },
      clip: {
        videoId: 'VID-8842',
        status: 'verified',
        recordedAt: minsAgo(8),
        durationSec: 22,
        prompt: 'Show printed Order Ticket #SWG-1001 and pan across the active prep station',
        deviceInfo: 'Kitchen Tablet (Chrome 131 • Android 14)',
        isDemoPlaceholder: true,
        videoUrl: null
      }
    },
    {
      id: 'SWG-1002',
      customerId: 'usr-cust-1',
      customerName: 'Aarav Sharma',
      restaurantId: 'rest-2',
      restaurantName: 'Biryani Blues Express',
      items: ['Hyderabadi Chicken Dum Biryani', 'Mirchi Ka Salan'],
      total: 390,
      stageIndex: 3, // Food preparation completed
      status: ORDER_STAGES[3],
      createdAt: minsAgo(35),
      estimatedPrepMins: 20,
      actualPrepMins: 34,
      delayed: true,
      delayInfo: {
        durationMins: 14,
        reason: 'Fresh batch preparation in progress',
        updatedEta: 'In 12 mins',
        evidenceNote: 'New dum handi unsealed at 7:05 PM; fresh portion packed with tamper-evident seal.'
      },
      hygieneChecklist: {
        gloves: true,
        hairnet: true,
        cleanSurface: true,
        foodCovered: true,
        kitchenClean: true
      },
      clip: {
        videoId: 'VID-8849',
        status: 'pending',
        recordedAt: minsAgo(6),
        durationSec: 19,
        prompt: 'Hold up the covered food container next to Order Ticket #SWG-1002 for 3 seconds',
        deviceInfo: 'Station Cam iPad (Safari 18 • iPadOS)',
        isDemoPlaceholder: true,
        videoUrl: null
      }
    },
    {
      id: 'SWG-1003',
      customerId: 'usr-cust-1',
      customerName: 'Aarav Sharma',
      restaurantId: 'rest-3',
      restaurantName: 'Wok & Roll Studio',
      items: ['Chilli Garlic Hakka Noodles', 'Veg Crystal Dimsums (6 pcs)'],
      total: 420,
      stageIndex: 5, // Delivered
      status: ORDER_STAGES[5],
      createdAt: minsAgo(140),
      estimatedPrepMins: 16,
      actualPrepMins: 15,
      delayed: false,
      delayInfo: null,
      hygieneChecklist: {
        gloves: true,
        hairnet: true,
        cleanSurface: true,
        foodCovered: true,
        kitchenClean: true
      },
      clip: {
        videoId: 'VID-8810',
        status: 'verified',
        recordedAt: minsAgo(125),
        durationSec: 25,
        prompt: 'Show gloved hands sealing the dish for #SWG-1003 and pan to the clean counter',
        deviceInfo: 'WokStation-01 (Chrome 131 • Linux)',
        isDemoPlaceholder: true,
        videoUrl: null
      }
    },
    {
      id: 'SWG-1004',
      customerId: 'usr-cust-1',
      customerName: 'Aarav Sharma',
      restaurantId: 'rest-4',
      restaurantName: 'Crust & Crumb Pizzeria',
      items: ['Farmhouse Wood-Fired Pizza (11")', 'Cheesy Garlic Bread'],
      total: 615,
      stageIndex: 4, // Picked up
      status: ORDER_STAGES[4],
      createdAt: minsAgo(55),
      estimatedPrepMins: 22,
      actualPrepMins: 42,
      delayed: true,
      delayInfo: {
        durationMins: 20,
        reason: 'High peak-hour kitchen volume',
        updatedEta: 'Arriving in 8 mins',
        evidenceNote: 'Wood-fired oven queue backed up by 9 orders.'
      },
      hygieneChecklist: {
        gloves: false,
        hairnet: true,
        cleanSurface: true,
        foodCovered: true,
        kitchenClean: false
      },
      clip: null // Missing clip!
    },
    {
      id: 'SWG-1005',
      customerId: 'usr-cust-1',
      customerName: 'Aarav Sharma',
      restaurantId: 'rest-5',
      restaurantName: 'Tandoor Republic',
      items: ['Amritsari Kulcha Combo', 'Dal Makhani'],
      total: 360,
      stageIndex: 1, // Restaurant accepted
      status: ORDER_STAGES[1],
      createdAt: minsAgo(7),
      estimatedPrepMins: 20,
      actualPrepMins: null,
      delayed: false,
      delayInfo: null,
      hygieneChecklist: {
        gloves: true,
        hairnet: true,
        cleanSurface: true,
        foodCovered: true,
        kitchenClean: true
      },
      clip: null
    },
    {
      id: 'SWG-1006',
      customerId: 'usr-cust-2',
      customerName: 'Meera Krishnan',
      restaurantId: 'rest-1',
      restaurantName: 'SpiceCraft Kitchen',
      items: ['Butter Chicken', '3x Tandoori Roti'],
      total: 510,
      stageIndex: 0, // Order placed
      status: ORDER_STAGES[0],
      createdAt: minsAgo(3),
      estimatedPrepMins: 18,
      actualPrepMins: null,
      delayed: false,
      delayInfo: null,
      hygieneChecklist: {
        gloves: true,
        hairnet: true,
        cleanSurface: true,
        foodCovered: true,
        kitchenClean: true
      },
      clip: null
    },
    {
      id: 'SWG-1007',
      customerId: 'usr-cust-3',
      customerName: 'Rohan Verma',
      restaurantId: 'rest-4',
      restaurantName: 'Crust & Crumb Pizzeria',
      items: ['Pepperoni Feast Pizza', 'Tiramisu Cup'],
      total: 740,
      stageIndex: 5, // Delivered
      status: ORDER_STAGES[5],
      createdAt: minsAgo(210),
      estimatedPrepMins: 20,
      actualPrepMins: 38,
      delayed: true,
      delayInfo: {
        durationMins: 18,
        reason: 'Specialty ingredient restocking',
        updatedEta: 'Delivered',
        evidenceNote: 'Delayed awaiting fresh mozzarella batch.'
      },
      hygieneChecklist: {
        gloves: false,
        hairnet: false,
        cleanSurface: true,
        foodCovered: true,
        kitchenClean: false
      },
      clip: {
        videoId: 'VID-8791',
        status: 'flagged',
        recordedAt: minsAgo(185),
        durationSec: 16,
        prompt: 'Display Order #SWG-1007 on the kitchen screen and show the chef wearing a hairnet',
        deviceInfo: 'Mobile Browser (Chrome • Android)',
        isDemoPlaceholder: true,
        videoUrl: null
      }
    },
    {
      id: 'SWG-1008',
      customerId: 'usr-cust-4',
      customerName: 'Ananya Iyer',
      restaurantId: 'rest-1',
      restaurantName: 'SpiceCraft Kitchen',
      items: ['Mutton Rogan Josh', 'Saffron Pulao'],
      total: 620,
      stageIndex: 5, // Delivered
      status: ORDER_STAGES[5],
      createdAt: minsAgo(190),
      estimatedPrepMins: 22,
      actualPrepMins: 20,
      delayed: false,
      delayInfo: null,
      hygieneChecklist: {
        gloves: true,
        hairnet: true,
        cleanSurface: true,
        foodCovered: true,
        kitchenClean: true
      },
      clip: {
        videoId: 'VID-8799',
        status: 'verified',
        recordedAt: minsAgo(172),
        durationSec: 24,
        prompt: 'Show printed Order Ticket #SWG-1008 and pan across the active prep station',
        deviceInfo: 'Kitchen Tablet (Chrome 131 • Android 14)',
        isDemoPlaceholder: true,
        videoUrl: null
      }
    },
    {
      id: 'SWG-1009',
      customerId: 'usr-cust-5',
      customerName: 'Kabir Mehta',
      restaurantId: 'rest-3',
      restaurantName: 'Wok & Roll Studio',
      items: ['Thai Green Curry Bowl', 'Jasmine Rice'],
      total: 445,
      stageIndex: 2, // Food preparation started
      status: ORDER_STAGES[2],
      createdAt: minsAgo(14),
      estimatedPrepMins: 16,
      actualPrepMins: 14,
      delayed: false,
      delayInfo: null,
      hygieneChecklist: {
        gloves: true,
        hairnet: true,
        cleanSurface: true,
        foodCovered: false,
        kitchenClean: true
      },
      clip: {
        videoId: 'VID-8854',
        status: 'pending',
        recordedAt: minsAgo(4),
        durationSec: 21,
        prompt: 'Show gloved hands sealing the dish for #SWG-1009 and pan to the clean counter',
        deviceInfo: 'WokStation-01 (Chrome 131 • Linux)',
        isDemoPlaceholder: true,
        videoUrl: null
      }
    },
    {
      id: 'SWG-1010',
      customerId: 'usr-cust-1',
      customerName: 'Aarav Sharma',
      restaurantId: 'rest-5',
      restaurantName: 'Tandoor Republic',
      items: ['Tandoori Chicken (Half)', 'Mint Chutney', 'Laccha Paratha'],
      total: 470,
      stageIndex: 5, // Delivered
      status: ORDER_STAGES[5],
      createdAt: minsAgo(320),
      estimatedPrepMins: 22,
      actualPrepMins: 21,
      delayed: false,
      delayInfo: null,
      hygieneChecklist: {
        gloves: true,
        hairnet: true,
        cleanSurface: true,
        foodCovered: true,
        kitchenClean: true
      },
      clip: {
        videoId: 'VID-8760',
        status: 'verified',
        recordedAt: minsAgo(302),
        durationSec: 27,
        prompt: 'Hold up the covered food container next to Order Ticket #SWG-1010 for 3 seconds',
        deviceInfo: 'TandoorTab-02 (Chrome 131 • Android)',
        isDemoPlaceholder: true,
        videoUrl: null
      }
    }
  ];

  const complaints = [
    {
      id: 'CMP-301',
      orderId: 'SWG-1004',
      restaurantId: 'rest-4',
      restaurantName: 'Crust & Crumb Pizzeria',
      customerName: 'Aarav Sharma',
      category: 'Missing preparation video',
      description: 'Order was delayed by 20 minutes and no TrustClip preparation video was uploaded.',
      status: 'Open',
      createdAt: minsAgo(15),
      adminDecision: ''
    },
    {
      id: 'CMP-302',
      orderId: 'SWG-1007',
      restaurantId: 'rest-4',
      restaurantName: 'Crust & Crumb Pizzeria',
      customerName: 'Rohan Verma',
      category: 'Hygiene concerns',
      description: 'Staff in the clip was not wearing gloves or a hairnet near the pizza counter.',
      status: 'Investigating',
      createdAt: minsAgo(160),
      adminDecision: 'Clip flagged by Trust Ops. Warning notice drafted for Crust & Crumb.'
    },
    {
      id: 'CMP-303',
      orderId: 'SWG-1002',
      restaurantId: 'rest-2',
      restaurantName: 'Biryani Blues Express',
      customerName: 'Aarav Sharma',
      category: 'Incorrect delay information',
      description: 'Delay timer updated twice without early notification.',
      status: 'Resolved',
      createdAt: minsAgo(25),
      adminDecision: 'Verified fresh batch prep clip. Restaurant advised to update ETA earlier.'
    }
  ];

  return { restaurants, orders, complaints };
}

// ============================================================================
// DYNAMIC TRUSTSCORE ENGINE (100-POINT TRANSPARENT FORMULA)
// ============================================================================

function computeRestaurantTrustScore(restaurant, orders, complaints) {
  const restOrders = orders.filter((o) => o.restaurantId === restaurant.id);
  const eligibleOrders = restOrders.filter((o) => o.stageIndex >= 2); // prep started or beyond
  const restComplaints = complaints.filter((c) => c.restaurantId === restaurant.id);

  // 1. Video Submission Consistency (25 pts)
  const withClips = eligibleOrders.filter((o) => o.clip !== null).length;
  const videoConsistency = eligibleOrders.length > 0
    ? Math.round((withClips / eligibleOrders.length) * 25)
    : 20;

  // 2. Order Prep Transparency / Verified Clips (20 pts)
  const verifiedClips = eligibleOrders.filter((o) => o.clip && o.clip.status === 'verified').length;
  const flaggedClips = eligibleOrders.filter((o) => o.clip && o.clip.status === 'flagged').length;
  const prepTransparency = eligibleOrders.length > 0
    ? Math.max(0, Math.round(((verifiedClips + (withClips - verifiedClips - flaggedClips) * 0.6) / eligibleOrders.length) * 20))
    : 16;

  // 3. Hygiene Indicators (20 pts)
  const h = restaurant.hygieneDefaults;
  const hygieneChecks = [h.gloves, h.hairnet, h.cleanSurface, h.foodCovered, h.kitchenClean].filter(Boolean).length;
  const fssaiBonus = restaurant.fssaiCertified ? 4 : 0;
  const hygieneScore = Math.min(20, Math.round((hygieneChecks / 5) * 16) + fssaiBonus);

  // 4. Delay Accountability (15 pts)
  const delayedOrders = restOrders.filter((o) => o.delayed);
  const documentedDelays = delayedOrders.filter((o) => o.delayInfo && o.delayInfo.reason && o.delayInfo.evidenceNote).length;
  let delayScore = 15;
  if (restOrders.length > 0 && delayedOrders.length > 0) {
    const delayRatio = delayedOrders.length / restOrders.length;
    const docRatio = documentedDelays / delayedOrders.length;
    delayScore = Math.max(3, Math.round(15 - delayRatio * 7 + docRatio * 3));
    delayScore = Math.min(15, delayScore);
  }

  // 5. Low Complaint Ratio (20 pts)
  const openOrInvestigating = restComplaints.filter((c) => c.status !== 'Dismissed').length;
  const complaintScore = Math.max(0, 20 - openOrInvestigating * 6);

  const total = Math.min(100, Math.max(0, videoConsistency + prepTransparency + hygieneScore + delayScore + complaintScore));

  return {
    total,
    breakdown: {
      videoConsistency,
      prepTransparency,
      hygieneScore,
      delayScore,
      complaintScore
    },
    stats: {
      totalOrders: restOrders.length,
      completedOrders: restOrders.filter((o) => o.stageIndex === 5).length,
      delayedOrders: delayedOrders.length,
      videosUploaded: restOrders.filter((o) => o.clip !== null).length,
      complaintsCount: restComplaints.length
    }
  };
}

// ============================================================================
// UI SUB-COMPONENTS
// ============================================================================

function EvidenceBadge({ status }) {
  const cfg = EVIDENCE_BADGES[status] || EVIDENCE_BADGES.recorded;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.className}`}>
      <Icon className="w-3.5 h-3.5" />
      {cfg.label}
    </span>
  );
}

function TrustScorePill({ score }) {
  const color =
    score >= 85
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : score >= 65
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : 'bg-rose-50 text-rose-700 border-rose-200';
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${color}`}>
      <ShieldCheck className="w-3.5 h-3.5" />
      {score}/100
    </span>
  );
}

function ToastContainer({ toasts, onDismiss }) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl shadow-lg border text-sm transition-all ${
            t.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : t.type === 'warning'
              ? 'bg-amber-50 border-amber-200 text-amber-800'
              : 'bg-slate-900 border-slate-800 text-white'
          }`}
        >
          {t.type === 'error' ? (
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-rose-600" />
          ) : t.type === 'warning' ? (
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-amber-600" />
          ) : (
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#FC8019]" />
          )}
          <div className="flex-1 leading-snug">{t.message}</div>
          <button onClick={() => onDismiss(t.id)} className="opacity-60 hover:opacity-100">
            <XCircle className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// LOGIN & REGISTRATION SCREEN
// ============================================================================

function AuthScreen({ onLogin, users, onRegister }) {
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('aarav@trustview.in');
  const [password, setPassword] = useState('customer123');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (mode === 'login') {
      const found = users.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
      );
      if (!found) {
        setError('Invalid credentials. Use one of the 1-Click Demo Login buttons below.');
        return;
      }
      onLogin(found);
    } else {
      if (!name.trim() || !email.trim() || password.length < 6) {
        setError('Please enter your name, a valid email, and a password (min 6 characters).');
        return;
      }
      const exists = users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (exists) {
        setError('An account with this email already exists.');
        return;
      }
      const newUser = {
        id: generateId('usr'),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        restaurantId: role === 'restaurant' ? 'rest-1' : undefined
      };
      onRegister(newUser);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Brand Panel */}
        <div className="lg:col-span-6 bg-slate-900 text-white rounded-2xl p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[#FC8019]/20 blur-3xl pointer-events-none" />
          <div>
            <div className="inline-flex items-center gap-2.5 bg-white/10 border border-white/15 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#FC8019] mb-6">
              <ShieldCheck className="w-4 h-4" />
              Swiggy Food Transparency Prototype
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Swiggy <span className="text-[#FC8019]">TrustView</span>
            </h1>
            <p className="text-slate-300 mt-2 text-lg font-medium">
              See Your Food. Trust Your Order.
            </p>
            <p className="text-slate-400 mt-4 text-sm leading-relaxed">
              Order-linked kitchen preparation TrustClips, honest live kitchen availability, verified hygiene transparency, and real-time delay accountability connecting Customers, Restaurants, and Swiggy Trust Ops.
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <p className="text-xs uppercase tracking-wider text-slate-400 font-semibold">
              1-Click Hackathon Judge Demo Logins
            </p>
            <div className="grid grid-cols-1 gap-2.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.id}
                  onClick={() => onLogin(acc)}
                  className="w-full text-left p-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#FC8019]/60 transition flex items-center justify-between group"
                >
                  <div>
                    <div className="font-semibold text-sm text-white flex items-center gap-2">
                      {acc.role === 'customer' && <User className="w-4 h-4 text-[#FC8019]" />}
                      {acc.role === 'restaurant' && <Store className="w-4 h-4 text-[#FC8019]" />}
                      {acc.role === 'admin' && <Shield className="w-4 h-4 text-[#FC8019]" />}
                      {acc.label}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5 font-mono">
                      {acc.email} / {acc.password}
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#FC8019] group-hover:translate-x-0.5 transition flex items-center gap-1">
                    Enter <ChevronRight className="w-4 h-4" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Auth Form */}
        <div className="lg:col-span-6 bg-white rounded-2xl p-8 border border-slate-200 shadow-sm flex flex-col justify-center">
          <div className="flex gap-2 p-1 bg-slate-100 rounded-xl mb-6">
            <button
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition ${
                mode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setMode('register'); setError(''); }}
              className={`flex-1 py-2 text-sm font-semibold rounded-lg transition ${
                mode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              Create Account
            </button>
          </div>

          <h2 className="text-xl font-bold text-slate-900">
            {mode === 'login' ? 'Welcome back to TrustView' : 'Register a new TrustView account'}
          </h2>
          <p className="text-sm text-slate-500 mt-1 mb-6">
            {mode === 'login'
              ? 'Sign in with your role credentials or use the 1-click demo buttons.'
              : 'Choose your role to test the end-to-end transparency workflow.'}
          </p>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Account Role</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['customer', 'restaurant', 'admin'].map((r) => (
                      <button
                        type="button"
                        key={r}
                        onClick={() => setRole(r)}
                        className={`py-2 px-3 rounded-xl text-xs font-semibold capitalize border transition ${
                          role === r
                            ? 'bg-[#FC8019]/10 border-[#FC8019] text-[#FC8019]'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Priya Deshmukh"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FC8019]/30 focus:border-[#FC8019]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FC8019]/30 focus:border-[#FC8019]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#FC8019]/30 focus:border-[#FC8019]"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#FC8019] hover:bg-[#e56e0d] text-white font-bold text-sm shadow-sm transition flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" />
              {mode === 'login' ? 'Sign In to Dashboard' : 'Create Account & Enter'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// CUSTOMER DASHBOARD
// ============================================================================

function CustomerDashboard({
  currentUser,
  orders,
  restaurants,
  complaints,
  demoVideoUrls,
  onPlaceOrder,
  onSubmitComplaint,
  addToast
}) {
  const customerOrders = useMemo(
    () => orders.filter((o) => o.customerId === currentUser.id || currentUser.id === 'usr-cust-1'),
    [orders, currentUser.id]
  );

  const [selectedOrderId, setSelectedOrderId] = useState(customerOrders[0]?.id || orders[0]?.id);
  const [showNewOrderModal, setShowNewOrderModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [liveViewState, setLiveViewState] = useState({}); // { [orderId]: 'requested' | 'connected' }

  // New Order Form state
  const [newRestId, setNewRestId] = useState(restaurants[0].id);
  const [newItemsText, setNewItemsText] = useState('Butter Paneer Bowl, 2x Tandoori Roti');
  const [newTotal, setNewTotal] = useState(430);

  // Report Form state
  const [reportCategory, setReportCategory] = useState(COMPLAINT_CATEGORIES[0]);
  const [reportDesc, setReportDesc] = useState('');

  const selectedOrder =
    customerOrders.find((o) => o.id === selectedOrderId) || customerOrders[0] || orders[0];
  const selectedRestaurant = restaurants.find((r) => r.id === selectedOrder?.restaurantId);
  const restTrust = selectedRestaurant
    ? computeRestaurantTrustScore(selectedRestaurant, orders, complaints)
    : null;

  const activeOrders = customerOrders.filter((o) => o.stageIndex < 5);
  const previousOrders = customerOrders.filter((o) => o.stageIndex === 5);

  const handleRequestLiveView = () => {
    if (!selectedRestaurant) return;
    if (!selectedRestaurant.liveStreamAvailable) {
      addToast(
        `${selectedRestaurant.name} does not have an active live kitchen camera right now. Recorded clips are never shown as live streams.`,
        'warning'
      );
      return;
    }
    setLiveViewState((prev) => ({ ...prev, [selectedOrder.id]: 'requested' }));
    addToast(`Live kitchen stream requested for ${selectedRestaurant.name}...`);
    setTimeout(() => {
      setLiveViewState((prev) => ({ ...prev, [selectedOrder.id]: 'connected' }));
      addToast(`Connected to ${selectedRestaurant.liveStreamCamera} (Live Kitchen View).`);
    }, 1000);
  };

  const handleCreateOrder = (e) => {
    e.preventDefault();
    const rest = restaurants.find((r) => r.id === newRestId);
    const items = newItemsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!rest || items.length === 0) return;

    const createdId = onPlaceOrder({
      customerId: currentUser.id,
      customerName: currentUser.name,
      restaurantId: rest.id,
      restaurantName: rest.name,
      items,
      total: Number(newTotal) || 350
    });
    setSelectedOrderId(createdId);
    setShowNewOrderModal(false);
  };

  const handleReportSubmit = (e) => {
    e.preventDefault();
    if (!reportDesc.trim() || !selectedOrder) return;
    onSubmitComplaint({
      orderId: selectedOrder.id,
      restaurantId: selectedOrder.restaurantId,
      restaurantName: selectedOrder.restaurantName,
      customerName: currentUser.name,
      category: reportCategory,
      description: reportDesc.trim()
    });
    setReportDesc('');
    setShowReportModal(false);
  };

  const clipVideoSrc =
    selectedOrder?.clip?.videoUrl || (selectedOrder?.clip ? demoVideoUrls[selectedOrder.id] : null);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Customer Transparency Hub</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track live order stages, watch order-linked TrustClips, and inspect kitchen hygiene indicators.
          </p>
        </div>
        <button
          onClick={() => setShowNewOrderModal(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FC8019] hover:bg-[#e56e0d] text-white font-semibold text-sm shadow-sm transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          Place New Order
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Sidebar: Active & Previous Orders */}
        <div className="lg:col-span-4 space-y-5">
          {/* Active Orders */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-900">Active Orders ({activeOrders.length})</h2>
              <span className="text-xs text-[#FC8019] font-semibold">Live Sync</span>
            </div>
            <div className="space-y-2.5">
              {activeOrders.length === 0 && (
                <p className="text-xs text-slate-400 py-4 text-center">No active orders. Place one above!</p>
              )}
              {activeOrders.map((order) => (
                <button
                  key={order.id}
                  onClick={() => setSelectedOrderId(order.id)}
                  className={`w-full text-left p-3.5 rounded-xl border transition ${
                    selectedOrder?.id === order.id
                      ? 'bg-[#FC8019]/5 border-[#FC8019] ring-1 ring-[#FC8019]/20'
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-slate-900">{order.id}</span>
                    <span className="text-xs font-semibold text-slate-700">{formatINR(order.total)}</span>
                  </div>
                  <div className="text-xs font-medium text-slate-600 mt-0.5">{order.restaurantName}</div>
                  <div className="flex items-center justify-between mt-2 gap-2">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 truncate">
                      {order.status}
                    </span>
                    {order.delayed && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 shrink-0">
                        Delayed +{order.delayInfo?.durationMins}m
                      </span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Previous Orders */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <h2 className="text-sm font-bold text-slate-900 mb-3">
              Previous Orders ({previousOrders.length})
            </h2>
            <div className="space-y-2">
              {previousOrders.map((order) => (
                <button
                  key={order.id}
                  onClick={() => setSelectedOrderId(order.id)}
                  className={`w-full text-left p-3 rounded-xl border transition ${
                    selectedOrder?.id === order.id
                      ? 'bg-[#FC8019]/5 border-[#FC8019]'
                      : 'bg-slate-50/60 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-slate-900">{order.id}</span>
                    <span className="text-xs text-slate-500">{formatINR(order.total)}</span>
                  </div>
                  <div className="text-xs text-slate-600 mt-0.5">{order.restaurantName}</div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="text-[11px] text-emerald-700 font-medium">Delivered</span>
                    {order.clip ? (
                      <span className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Video className="w-3 h-3 text-[#FC8019]" /> Clip Available
                      </span>
                    ) : (
                      <span className="text-[11px] text-rose-600">No Clip</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Main Order Details */}
        {selectedOrder && selectedRestaurant && (
          <div className="lg:col-span-8 space-y-6">
            {/* 1. Order Header & 6-Stage Tracker */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-lg font-extrabold text-slate-900">{selectedOrder.restaurantName}</h2>
                    {restTrust && <TrustScorePill score={restTrust.total} />}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Order <span className="font-mono font-semibold text-slate-700">{selectedOrder.id}</span> • Placed{' '}
                    {formatTimestamp(selectedOrder.createdAt)}
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {selectedOrder.items.map((item, idx) => (
                      <span
                        key={idx}
                        className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg font-medium"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => setShowReportModal(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition shrink-0"
                >
                  <FileWarning className="w-4 h-4" />
                  Report Issue
                </button>
              </div>

              {/* 6-Stage Stepper */}
              <div className="mt-5">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  6-Stage Order Progress
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
                  {ORDER_STAGES.map((stage, idx) => {
                    const completed = idx <= selectedOrder.stageIndex;
                    const current = idx === selectedOrder.stageIndex;
                    return (
                      <div
                        key={stage}
                        className={`p-2.5 rounded-xl border text-center transition ${
                          current
                            ? 'bg-[#FC8019]/10 border-[#FC8019] text-[#FC8019]'
                            : completed
                            ? 'bg-emerald-50/70 border-emerald-200 text-emerald-800'
                            : 'bg-slate-50 border-slate-200 text-slate-400'
                        }`}
                      >
                        <div className="flex justify-center mb-1">
                          {completed ? (
                            <CheckCircle2 className="w-4 h-4" />
                          ) : (
                            <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
                          )}
                        </div>
                        <div className="text-[11px] font-semibold leading-tight">{stage}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 2. Order Delay Transparency Card (if delayed) */}
            {selectedOrder.delayed && selectedOrder.delayInfo && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <h3 className="text-sm font-bold text-amber-900">
                        Order Delay Transparency Notice (+{selectedOrder.delayInfo.durationMins} mins)
                      </h3>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                        Updated ETA: {selectedOrder.delayInfo.updatedEta}
                      </span>
                    </div>
                    <p className="text-xs text-amber-800 mt-1.5">
                      <span className="font-semibold">Restaurant Reason:</span> {selectedOrder.delayInfo.reason}
                    </p>
                    {selectedOrder.delayInfo.evidenceNote && (
                      <p className="text-xs text-amber-700 mt-1 bg-white/70 p-2.5 rounded-xl border border-amber-200/70">
                        <span className="font-semibold">Supporting Preparation Evidence:</span>{' '}
                        {selectedOrder.delayInfo.evidenceNote}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 3. TrustClip Video Verification Panel */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Video className="w-5 h-5 text-[#FC8019]" />
                    TrustClip Preparation Video
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    15–30s order-linked kitchen evidence. Videos are reviewed by Trust Ops and never claimed tamper-proof.
                  </p>
                </div>
                {selectedOrder.clip && <EvidenceBadge status={selectedOrder.clip.status} />}
              </div>

              {selectedOrder.clip ? (
                <div className="space-y-4">
                  <div className="rounded-xl overflow-hidden bg-slate-950 border border-slate-200 aspect-video relative">
                    {clipVideoSrc ? (
                      <video
                        key={clipVideoSrc}
                        src={clipVideoSrc}
                        controls
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-6 text-center">
                        <Film className="w-10 h-10 mb-2 text-[#FC8019] animate-pulse" />
                        <p className="text-sm font-medium text-white">Rendering playable demo TrustClip...</p>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-slate-400 font-medium">Video ID</div>
                      <div className="font-mono font-bold text-slate-800 mt-0.5">{selectedOrder.clip.videoId}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-slate-400 font-medium">Order ID</div>
                      <div className="font-mono font-bold text-slate-800 mt-0.5">{selectedOrder.id}</div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-slate-400 font-medium">Recorded Timestamp</div>
                      <div className="font-semibold text-slate-800 mt-0.5">
                        {formatTimestamp(selectedOrder.clip.recordedAt)}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="text-slate-400 font-medium">Prep Status</div>
                      <div className="font-semibold text-slate-800 mt-0.5">{selectedOrder.status}</div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-center">
                  <Video className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-700">No TrustClip Uploaded Yet</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                    {selectedOrder.stageIndex < 2
                      ? 'The restaurant will record a 15–30s TrustClip once food preparation begins.'
                      : 'This eligible order is currently missing a preparation video. You can report this issue or switch to the Restaurant Dashboard to record & upload one now.'}
                  </p>
                </div>
              )}
            </div>

            {/* 4. Live Kitchen View & Hygiene Transparency */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Live Kitchen View */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Radio className="w-4 h-4 text-[#FC8019]" />
                      On-Demand Live Kitchen View
                    </h3>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        selectedRestaurant.liveStreamAvailable
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {selectedRestaurant.liveStreamAvailable ? 'Camera Online' : 'Offline'}
                    </span>
                  </div>

                  {selectedRestaurant.liveStreamAvailable ? (
                    <div className="mt-3 space-y-3">
                      {liveViewState[selectedOrder.id] === 'connected' ? (
                        <div className="rounded-xl bg-slate-900 text-white p-4 border border-emerald-500/40">
                          <div className="flex items-center justify-between text-xs mb-2">
                            <span className="inline-flex items-center gap-1.5 text-emerald-400 font-bold">
                              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                              LIVE STREAM CONNECTED
                            </span>
                            <span className="font-mono text-slate-400">720p • WebRTC</span>
                          </div>
                          <p className="text-xs text-slate-300">
                            Feed: <span className="font-semibold text-white">{selectedRestaurant.liveStreamCamera}</span>
                          </p>
                          <p className="text-[11px] text-slate-400 mt-2">
                            Live stream session active for {selectedOrder.id}. Audio is muted for staff privacy.
                          </p>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {selectedRestaurant.name} supports opt-in live kitchen viewing ({selectedRestaurant.liveStreamCamera}). Request a 60-second live window while your order is active.
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
                      <span className="font-semibold text-slate-800 block mb-1">
                        Live streaming is currently unavailable for {selectedRestaurant.name}.
                      </span>
                      TrustView never substitutes a recorded TrustClip as a live stream. Please refer to the timestamped TrustClip above for recorded preparation evidence.
                    </div>
                  )}
                </div>

                <button
                  onClick={handleRequestLiveView}
                  className={`mt-4 w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
                    selectedRestaurant.liveStreamAvailable
                      ? 'bg-slate-900 hover:bg-slate-800 text-white'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  <Eye className="w-4 h-4" />
                  {liveViewState[selectedOrder.id] === 'connected'
                    ? 'Reconnect Live View'
                    : 'Request Live View'}
                </button>
              </div>

              {/* Hygiene Transparency */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-3">
                  <ClipboardCheck className="w-4 h-4 text-[#FC8019]" />
                  Hygiene Transparency
                </h3>

                {/* Visually Observed */}
                <div className="mb-4">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Visually Observed (Prep Clip / Staff Checklist)
                  </div>
                  <div className="grid grid-cols-1 gap-1.5">
                    {[
                      { key: 'gloves', label: 'Gloves used' },
                      { key: 'hairnet', label: 'Hairnet used' },
                      { key: 'cleanSurface', label: 'Clean preparation surface' },
                      { key: 'foodCovered', label: 'Food covered' },
                      { key: 'kitchenClean', label: 'Kitchen cleanliness' }
                    ].map((ind) => {
                      const ok = selectedOrder.hygieneChecklist?.[ind.key];
                      return (
                        <div
                          key={ind.key}
                          className="flex items-center justify-between text-xs py-1 px-2.5 rounded-lg bg-slate-50"
                        >
                          <span className="text-slate-700 font-medium">{ind.label}</span>
                          {ok ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                              <Check className="w-3.5 h-3.5" /> Observed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
                              <XCircle className="w-3.5 h-3.5" /> Not Observed
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Independently Verified */}
                <div className="pt-3 border-t border-slate-100">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Independently Verified Hygiene Certification
                  </div>
                  <div
                    className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                      selectedRestaurant.fssaiCertified
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                        : 'bg-amber-50 border-amber-200 text-amber-900'
                    }`}
                  >
                    <Award className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">
                        {selectedRestaurant.fssaiCertified
                          ? 'FSSAI Hygiene Audit Verified'
                          : 'FSSAI Audit Renewal Pending'}
                      </div>
                      <div className="text-[11px] opacity-80 mt-0.5">
                        License: {selectedRestaurant.fssaiLicense} • Last Audit: {selectedRestaurant.lastAuditDate}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Place New Order Modal */}
      {showNewOrderModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">Place New Swiggy TrustView Order</h3>
              <button onClick={() => setShowNewOrderModal(false)} className="text-slate-400 hover:text-slate-600">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateOrder} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select Restaurant</label>
                <select
                  value={newRestId}
                  onChange={(e) => setNewRestId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {restaurants.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.cuisine})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Items (comma-separated)</label>
                <input
                  type="text"
                  value={newItemsText}
                  onChange={(e) => setNewItemsText(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Order Total (₹)</label>
                <input
                  type="number"
                  min="100"
                  max="5000"
                  value={newTotal}
                  onChange={(e) => setNewTotal(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  required
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewOrderModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#FC8019] hover:bg-[#e56e0d] text-white text-sm font-bold"
                >
                  Place Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Issue Modal */}
      {showReportModal && selectedOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-slate-900">Report Transparency Issue</h3>
              <button onClick={() => setShowReportModal(false)} className="text-slate-400 hover:text-slate-600">
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Reporting for Order <span className="font-mono font-bold">{selectedOrder.id}</span> ({selectedOrder.restaurantName}). Reports are immediately routed to Swiggy Trust Ops.
            </p>
            <form onSubmit={handleReportSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Issue Category</label>
                <select
                  value={reportCategory}
                  onChange={(e) => setReportCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {COMPLAINT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Details</label>
                <textarea
                  rows={3}
                  value={reportDesc}
                  onChange={(e) => setReportDesc(e.target.value)}
                  placeholder="Describe what you observed in the TrustClip or order timeline..."
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  required
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-bold"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// RESTAURANT DASHBOARD (WITH REAL MEDIARECORDER API VIDEO CAPTURE)
// ============================================================================

function RestaurantDashboard({
  restaurants,
  orders,
  complaints,
  onUpdateOrderStage,
  onRejectOrder,
  onUploadTrustClip,
  onUpdateHygiene,
  onReportDelay,
  addToast
}) {
  const [activeRestId, setActiveRestId] = useState('rest-1');
  const restaurant = restaurants.find((r) => r.id === activeRestId) || restaurants[0];
  const restOrders = useMemo(
    () => orders.filter((o) => o.restaurantId === restaurant.id),
    [orders, restaurant.id]
  );
  const trustData = useMemo(
    () => computeRestaurantTrustScore(restaurant, orders, complaints),
    [restaurant, orders, complaints]
  );

  // Target order for TrustClip / Hygiene / Delay
  const [targetOrderId, setTargetOrderId] = useState(restOrders[0]?.id || '');
  useEffect(() => {
    if (!restOrders.some((o) => o.id === targetOrderId)) {
      setTargetOrderId(restOrders[0]?.id || '');
    }
  }, [restOrders, targetOrderId]);

  const targetOrder = restOrders.find((o) => o.id === targetOrderId);

  // Randomized verification prompt
  const [promptIndex, setPromptIndex] = useState(0);
  const currentPrompt = useMemo(() => {
    const raw = VERIFICATION_PROMPTS[promptIndex % VERIFICATION_PROMPTS.length];
    return raw.replace('{ORDER_ID}', targetOrderId || 'SWG-XXXX');
  }, [promptIndex, targetOrderId]);

  // MediaRecorder state
  const videoPreviewRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordedBlobUrl, setRecordedBlobUrl] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // Delay Form state
  const [delayReason, setDelayReason] = useState(DELAY_REASONS[0]);
  const [delayMins, setDelayMins] = useState(15);
  const [delayEvidence, setDelayEvidence] = useState('');

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const enableCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      setCameraActive(true);
      setRecordedBlobUrl(null);
      setTimeout(() => {
        if (videoPreviewRef.current) {
          videoPreviewRef.current.srcObject = stream;
          videoPreviewRef.current.play().catch(() => {});
        }
      }, 100);
      addToast('Kitchen camera enabled. Ready to record 15–30s TrustClip.');
    } catch (err) {
      addToast(
        'Camera permission denied or no webcam found. Use "Upload Video File" or "Generate Live Test Clip" below.',
        'warning'
      );
    }
  };

  const startRecording = () => {
    if (!streamRef.current) {
      addToast('Please enable camera first.', 'warning');
      return;
    }
    try {
      chunksRef.current = [];
      const recorder = new MediaRecorder(streamRef.current);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setRecordedBlobUrl(url);
        setIsRecording(false);
        if (timerRef.current) clearInterval(timerRef.current);
      };

      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      timerRef.current = setInterval(() => {
        setRecordSeconds((prev) => {
          if (prev >= 30) {
            stopRecording();
            return 30;
          }
          return prev + 1;
        });
      }, 1000);
    } catch (err) {
      addToast('MediaRecorder failed to start in this browser.', 'error');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);
  };

  const handleFileUploadFallback = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setRecordedBlobUrl(url);
    setRecordSeconds(18);
    addToast(`Loaded video file "${file.name}" for preview.`);
  };

  const handleGenerateTestClip = async () => {
    if (!targetOrder) return;
    addToast('Generating playable live test TrustClip...');
    const url = await generatePlayableDemoVideo({
      orderId: targetOrder.id,
      restaurantName: restaurant.name,
      dishName: targetOrder.items[0] || 'Order Items',
      timestampLabel: formatTimestamp(new Date().toISOString())
    });
    if (url) {
      setRecordedBlobUrl(url);
      setRecordSeconds(18);
      addToast('Live test TrustClip generated! Preview and click Upload TrustClip.');
    } else {
      addToast('Browser does not support canvas video recording.', 'error');
    }
  };

  const handleUploadClip = () => {
    if (!targetOrder || !recordedBlobUrl) {
      addToast('Record or select a video clip first.', 'warning');
      return;
    }
    setIsUploading(true);
    setUploadProgress(15);

    const interval = setInterval(() => {
      setUploadProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          const videoId = generateId('VID');
          onUploadTrustClip(targetOrder.id, {
            videoId,
            status: 'pending',
            recordedAt: new Date().toISOString(),
            durationSec: Math.max(15, recordSeconds || 18),
            prompt: currentPrompt,
            deviceInfo: `${navigator.platform || 'Web'} • Kitchen Browser Session`,
            isDemoPlaceholder: false,
            videoUrl: recordedBlobUrl
          });
          setRecordedBlobUrl(null);
          setUploadProgress(0);
          return 100;
        }
        return p + 25;
      });
    }, 250);
  };

  const handleDelaySubmit = (e) => {
    e.preventDefault();
    if (!targetOrder) return;
    onReportDelay(targetOrder.id, {
      durationMins: Number(delayMins) || 10,
      reason: delayReason,
      updatedEta: `In ${Number(delayMins) + 10} mins`,
      evidenceNote: delayEvidence.trim() || 'Kitchen team notified customer with live prep status.'
    });
    setDelayEvidence('');
  };

  return (
    <div className="space-y-6">
      {/* Restaurant Selector & Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-xl font-bold text-slate-900">{restaurant.name}</h1>
            <TrustScorePill score={trustData.total} />
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {restaurant.cuisine} • {restaurant.location} • FSSAI: {restaurant.fssaiLicense}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-500">Demo Switch Restaurant:</label>
          <select
            value={activeRestId}
            onChange={(e) => setActiveRestId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold bg-slate-50"
          >
            {restaurants.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Analytics KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {[
          { label: 'Total Orders', value: trustData.stats.totalOrders },
          { label: 'Completed', value: trustData.stats.completedOrders },
          { label: 'Delayed', value: trustData.stats.delayedOrders, warn: trustData.stats.delayedOrders > 0 },
          { label: 'Videos Uploaded', value: trustData.stats.videosUploaded },
          { label: 'Complaints', value: trustData.stats.complaintsCount, warn: trustData.stats.complaintsCount > 0 },
          { label: 'Avg Prep Time', value: `${restaurant.avgPrepTime}m` },
          { label: 'TrustScore', value: `${trustData.total}/100`, highlight: true }
        ].map((kpi) => (
          <div
            key={kpi.label}
            className={`p-3.5 rounded-2xl border ${
              kpi.highlight
                ? 'bg-[#FC8019]/5 border-[#FC8019]/30'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="text-[11px] font-medium text-slate-500">{kpi.label}</div>
            <div
              className={`text-lg font-extrabold mt-1 ${
                kpi.highlight
                  ? 'text-[#FC8019]'
                  : kpi.warn
                  ? 'text-rose-600'
                  : 'text-slate-900'
              }`}
            >
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Incoming & Active Orders Queue */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h2 className="text-sm font-bold text-slate-900 mb-3">
              Order Management Queue ({restOrders.length})
            </h2>
            <div className="space-y-3">
              {restOrders.map((order) => (
                <div
                  key={order.id}
                  onClick={() => setTargetOrderId(order.id)}
                  className={`p-4 rounded-xl border transition cursor-pointer ${
                    targetOrderId === order.id
                      ? 'border-[#FC8019] bg-[#FC8019]/5'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-slate-900">{order.id}</span>
                        <span className="text-xs text-slate-500">• {order.customerName}</span>
                      </div>
                      <div className="text-xs text-slate-600 mt-1">{order.items.join(', ')}</div>
                    </div>
                    <span className="text-xs font-bold text-slate-800">{formatINR(order.total)}</span>
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {order.status}
                      </span>
                      {order.clip ? (
                        <EvidenceBadge status={order.clip.status} />
                      ) : (
                        <span className="text-[11px] text-amber-600 font-semibold">No Clip</span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      {order.stageIndex === 0 && (
                        <>
                          <button
                            onClick={() => onUpdateOrderStage(order.id, 1)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                          >
                            Accept
                          </button>
                          <button
                            onClick={() => onRejectOrder(order.id)}
                            className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {order.stageIndex === 1 && (
                        <button
                          onClick={() => onUpdateOrderStage(order.id, 2)}
                          className="px-2.5 py-1 rounded-lg bg-[#FC8019] hover:bg-[#e56e0d] text-white text-xs font-semibold"
                        >
                          Start Prep
                        </button>
                      )}
                      {order.stageIndex === 2 && (
                        <button
                          onClick={() => onUpdateOrderStage(order.id, 3)}
                          className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
                        >
                          Mark Prep Done
                        </button>
                      )}
                      {order.stageIndex === 3 && (
                        <button
                          onClick={() => onUpdateOrderStage(order.id, 4)}
                          className="px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold"
                        >
                          Mark Picked Up
                        </button>
                      )}
                      {order.stageIndex === 4 && (
                        <button
                          onClick={() => onUpdateOrderStage(order.id, 5)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                          Mark Delivered
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hygiene Checklist & Delay Management for Selected Order */}
          {targetOrder && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Hygiene Checklist */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <h3 className="text-sm font-bold text-slate-900 mb-1">Hygiene Checklist</h3>
                <p className="text-[11px] text-slate-500 mb-3">Order {targetOrder.id} staff verification</p>
                <div className="space-y-2">
                  {[
                    { key: 'gloves', label: 'Gloves used' },
                    { key: 'hairnet', label: 'Hairnet used' },
                    { key: 'cleanSurface', label: 'Clean surface' },
                    { key: 'foodCovered', label: 'Covered food' },
                    { key: 'kitchenClean', label: 'Kitchen cleanliness' }
                  ].map((item) => (
                    <label
                      key={item.key}
                      className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-50 cursor-pointer"
                    >
                      <span className="font-medium text-slate-700">{item.label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(targetOrder.hygieneChecklist?.[item.key])}
                        onChange={(e) =>
                          onUpdateHygiene(targetOrder.id, item.key, e.target.checked)
                        }
                        className="accent-[#FC8019] w-4 h-4"
                      />
                    </label>
                  ))}
                </div>
              </div>

              {/* Delay Management */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4">
                <h3 className="text-sm font-bold text-slate-900 mb-1">Delay Management</h3>
                <p className="text-[11px] text-slate-500 mb-3">Notify customer for {targetOrder.id}</p>
                <form onSubmit={handleDelaySubmit} className="space-y-2.5">
                  <select
                    value={delayReason}
                    onChange={(e) => setDelayReason(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                  >
                    {DELAY_REASONS.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="5"
                    max="60"
                    value={delayMins}
                    onChange={(e) => setDelayMins(e.target.value)}
                    placeholder="Additional mins"
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 text-xs"
                  />
                  <input
                    type="text"
                    value={delayEvidence}
                    onChange={(e) => setDelayEvidence(e.target.value)}
                    placeholder="Supporting evidence note..."
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-200 text-xs"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition"
                  >
                    Log Delay & Notify Customer
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: TrustClip MediaRecorder Studio */}
        <div className="lg:col-span-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Camera className="w-5 h-5 text-[#FC8019]" />
                  TrustClip Recording Studio
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Record a 15–30s preparation clip via MediaRecorder API linked to the selected order.
                </p>
              </div>
              <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
                {targetOrderId || 'No Order'}
              </span>
            </div>

            {/* Randomized Authenticity Verification Prompt */}
            <div className="p-3.5 rounded-xl bg-[#FC8019]/10 border border-[#FC8019]/30 flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#FC8019]">
                  Randomized Verification Prompt
                </div>
                <div className="text-xs font-semibold text-slate-800 mt-0.5">{currentPrompt}</div>
              </div>
              <button
                onClick={() => setPromptIndex((i) => i + 1)}
                className="p-1.5 rounded-lg bg-white border border-orange-200 text-[#FC8019] hover:bg-orange-50 shrink-0"
                title="New random prompt"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Video Preview / Camera Feed */}
            <div className="rounded-xl overflow-hidden bg-slate-950 aspect-video relative border border-slate-200">
              {recordedBlobUrl ? (
                <video src={recordedBlobUrl} controls className="w-full h-full object-contain" />
              ) : cameraActive ? (
                <video ref={videoPreviewRef} muted playsInline className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 p-6 text-center">
                  <Camera className="w-10 h-10 mb-2 opacity-60" />
                  <p className="text-sm font-medium text-white">Camera Preview Standby</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Click "Enable Camera" to record live, or use the file upload / test clip generator below.
                  </p>
                </div>
              )}

              {isRecording && (
                <div className="absolute top-3 left-3 flex items-center gap-2 bg-rose-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                  <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                  REC 00:{String(recordSeconds).padStart(2, '0')} / 00:30
                </div>
              )}
            </div>

            {/* Recording Progress Bar */}
            {isRecording && (
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-[#FC8019] h-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (recordSeconds / 30) * 100)}%` }}
                />
              </div>
            )}

            {/* Controls */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <button
                onClick={enableCamera}
                className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Camera className="w-4 h-4" />
                Enable Camera
              </button>

              {!isRecording ? (
                <button
                  onClick={startRecording}
                  disabled={!cameraActive}
                  className="py-2.5 px-3 rounded-xl bg-[#FC8019] hover:bg-[#e56e0d] disabled:opacity-40 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Play className="w-4 h-4" />
                  Start Recording
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="py-2.5 px-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  <Square className="w-4 h-4" />
                  Stop Recording
                </button>
              )}

              <button
                onClick={handleGenerateTestClip}
                className="col-span-2 sm:col-span-1 py-2.5 px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4 h-4 text-[#FC8019]" />
                Generate Test Clip
              </button>
            </div>

            {/* Fallback File Upload */}
            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-600">
                <span className="font-semibold text-slate-800">No webcam?</span> Upload a local video file instead:
              </div>
              <label className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer shrink-0">
                Choose Video
                <input type="file" accept="video/*" onChange={handleFileUploadFallback} className="hidden" />
              </label>
            </div>

            {/* Upload Progress & Submit */}
            {isUploading && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>Uploading TrustClip & generating server timestamp...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            <button
              onClick={handleUploadClip}
              disabled={!recordedBlobUrl || isUploading || !targetOrder}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-sm font-bold flex items-center justify-center gap-2 transition"
            >
              <Upload className="w-4 h-4" />
              Upload TrustClip to Order {targetOrderId}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// ADMIN / SWIGGY DASHBOARD
// ============================================================================

function AdminDashboard({
  restaurants,
  orders,
  complaints,
  demoVideoUrls,
  onVerifyClip,
  onUpdateComplaint
}) {
  const [activeTab, setActiveTab] = useState('restaurants');

  // Revenue Calculator state
  const [ordersPerDay, setOrdersPerDay] = useState(1000);
  const [revenuePerOrder, setRevenuePerOrder] = useState(5);

  const dailyRev = ordersPerDay * revenuePerOrder;
  const monthlyRev = dailyRev * 30;
  const annualRev = dailyRev * 365;

  // Complaint decision notes state
  const [decisionNotes, setDecisionNotes] = useState({});

  // KPI metrics
  const verifiedCount = orders.filter((o) => o.clip?.status === 'verified').length;
  const pendingCount = orders.filter((o) => o.clip?.status === 'pending').length;
  const delayedOrders = orders.filter((o) => o.delayed);
  const missingClipOrders = orders.filter((o) => o.stageIndex >= 2 && !o.clip);
  const ordersWithClips = orders.filter((o) => o.clip !== null);

  const tabs = [
    { id: 'restaurants', label: 'Restaurant Monitoring', icon: Store },
    { id: 'videos', label: 'Video Verification', icon: Video },
    { id: 'delays', label: 'Delay Monitoring', icon: Clock },
    { id: 'trustscore', label: 'TrustScore Formula', icon: ShieldCheck },
    { id: 'reports', label: 'Reports & Complaints', icon: MessageSquareWarning },
    { id: 'revenue', label: 'Business Model & Revenue', icon: IndianRupee }
  ];

  return (
    <div className="space-y-6">
      {/* Admin Overview KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { label: 'Total Restaurants', value: restaurants.length, color: 'text-slate-900' },
          { label: 'Total Orders', value: orders.length, color: 'text-slate-900' },
          { label: 'Verified Videos', value: verifiedCount, color: 'text-emerald-600' },
          { label: 'Pending Videos', value: pendingCount, color: 'text-amber-600' },
          { label: 'Delayed Orders', value: delayedOrders.length, color: 'text-rose-600' },
          { label: 'Customer Complaints', value: complaints.length, color: 'text-[#FC8019]' }
        ].map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-2xl border border-slate-200 p-4">
            <div className="text-xs font-medium text-slate-500">{kpi.label}</div>
            <div className={`text-2xl font-extrabold mt-1 ${kpi.color}`}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap border transition ${
                active
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB A: Restaurant Monitoring */}
      {activeTab === 'restaurants' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">Restaurant Transparency Monitoring</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live TrustScores, uploaded clips, hygiene compliance, and automatic repeated-complaint alerts.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[11px]">
                <tr>
                  <th className="px-5 py-3">Restaurant</th>
                  <th className="px-5 py-3">TrustScore</th>
                  <th className="px-5 py-3">FSSAI Audit</th>
                  <th className="px-5 py-3">Clips Uploaded</th>
                  <th className="px-5 py-3">Complaints</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {restaurants.map((r) => {
                  const td = computeRestaurantTrustScore(r, orders, complaints);
                  const repeatedFlag = td.stats.complaintsCount >= 2;
                  return (
                    <tr key={r.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-900">{r.name}</div>
                        <div className="text-slate-500">{r.location}</div>
                      </td>
                      <td className="px-5 py-4">
                        <TrustScorePill score={td.total} />
                      </td>
                      <td className="px-5 py-4">
                        {r.fssaiCertified ? (
                          <span className="text-emerald-700 font-semibold">Verified</span>
                        ) : (
                          <span className="text-amber-600 font-semibold">Pending Renewal</span>
                        )}
                      </td>
                      <td className="px-5 py-4 font-semibold text-slate-700">
                        {td.stats.videosUploaded} / {td.stats.totalOrders} orders
                      </td>
                      <td className="px-5 py-4 font-bold text-slate-800">{td.stats.complaintsCount}</td>
                      <td className="px-5 py-4">
                        {repeatedFlag ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-bold">
                            <AlertTriangle className="w-3.5 h-3.5" /> Repeated Complaints
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold">
                            Good Standing
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB B: Video Verification Queue */}
      {activeTab === 'videos' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ordersWithClips.map((order) => {
              const src = order.clip.videoUrl || demoVideoUrls[order.id];
              return (
                <div key={order.id} className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm text-slate-900">
                        {order.id} • {order.restaurantName}
                      </div>
                      <div className="text-xs text-slate-500 font-mono">
                        {order.clip.videoId} • {formatTimestamp(order.clip.recordedAt)}
                      </div>
                    </div>
                    <EvidenceBadge status={order.clip.status} />
                  </div>

                  <div className="rounded-xl overflow-hidden bg-slate-950 aspect-video">
                    {src ? (
                      <video src={src} controls className="w-full h-full object-contain" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                        Loading demo clip...
                      </div>
                    )}
                  </div>

                  <div className="text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-1">
                    <div>
                      <span className="font-semibold text-slate-700">Prompt:</span> {order.clip.prompt}
                    </div>
                    <div className="text-slate-500 flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5" /> {order.clip.deviceInfo}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => onVerifyClip(order.id, 'verified')}
                      className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                    >
                      Approve (Verified Evidence)
                    </button>
                    <button
                      onClick={() => onVerifyClip(order.id, 'flagged')}
                      className="flex-1 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold"
                    >
                      Flag as Suspicious
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Missing Clips List */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h3 className="text-sm font-bold text-slate-900 mb-3">
              Eligible Orders Missing TrustClips ({missingClipOrders.length})
            </h3>
            {missingClipOrders.length === 0 ? (
              <p className="text-xs text-emerald-700 font-medium">All eligible orders have uploaded TrustClips!</p>
            ) : (
              <div className="space-y-2">
                {missingClipOrders.map((o) => (
                  <div
                    key={o.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs"
                  >
                    <div>
                      <span className="font-mono font-bold text-slate-900">{o.id}</span> — {o.restaurantName} ({o.status})
                    </div>
                    <span className="font-bold text-amber-800">Missing Clip Alert</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB C: Delay Monitoring */}
      {activeTab === 'delays' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Delay Accountability & Pattern Monitoring</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Compares estimated vs actual preparation times and flags unverified or excessive delays.
            </p>
          </div>
          <div className="space-y-3">
            {delayedOrders.map((o) => {
              const suspicious = !o.clip || (o.delayInfo?.durationMins || 0) >= 18;
              return (
                <div key={o.id} className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-slate-900">{o.id}</span>
                      <span className="text-xs font-semibold text-slate-700">{o.restaurantName}</span>
                      {suspicious && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                          Suspicious Delay Pattern
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 mt-1">
                      Reason: <span className="font-semibold">{o.delayInfo?.reason}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Estimated Prep: {o.estimatedPrepMins}m • Actual Prep: {o.actualPrepMins}m (+{o.delayInfo?.durationMins}m)
                    </div>
                  </div>
                  <div className="text-xs font-semibold text-slate-700">
                    Evidence: {o.clip ? <EvidenceBadge status={o.clip.status} /> : <span className="text-rose-600">No Video</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB D: TrustScore System & Formula */}
      {activeTab === 'trustscore' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-base font-bold text-slate-900 mb-1">Transparent 100-Point TrustScore Formula</h2>
            <p className="text-xs text-slate-500 mb-4">
              Recalculated live whenever clips are uploaded, verified, flagged, or complaints are updated.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {[
                { name: 'Video Consistency', weight: '25 pts', desc: 'Eligible orders with uploaded clips' },
                { name: 'Prep Transparency', weight: '20 pts', desc: 'Verified vs flagged clip ratio' },
                { name: 'Hygiene Indicators', weight: '20 pts', desc: '5 observed checks + FSSAI audit' },
                { name: 'Delay Accountability', weight: '15 pts', desc: 'On-time rate & documented delays' },
                { name: 'Low Complaint Ratio', weight: '20 pts', desc: 'Deductions for unresolved reports' }
              ].map((f) => (
                <div key={f.name} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-xs font-bold text-[#FC8019]">{f.weight}</div>
                  <div className="text-sm font-bold text-slate-900 mt-1">{f.name}</div>
                  <div className="text-[11px] text-slate-500 mt-1">{f.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {restaurants.map((r) => {
              const td = computeRestaurantTrustScore(r, orders, complaints);
              return (
                <div key={r.id} className="bg-white rounded-2xl border border-slate-200 p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="font-bold text-sm text-slate-900">{r.name}</div>
                    <TrustScorePill score={td.total} />
                  </div>
                  <div className="space-y-2 text-xs">
                    {[
                      { label: 'Video Consistency', val: td.breakdown.videoConsistency, max: 25 },
                      { label: 'Prep Transparency', val: td.breakdown.prepTransparency, max: 20 },
                      { label: 'Hygiene Indicators', val: td.breakdown.hygieneScore, max: 20 },
                      { label: 'Delay Accountability', val: td.breakdown.delayScore, max: 15 },
                      { label: 'Low Complaint Ratio', val: td.breakdown.complaintScore, max: 20 }
                    ].map((row) => (
                      <div key={row.label}>
                        <div className="flex justify-between mb-1">
                          <span className="text-slate-600">{row.label}</span>
                          <span className="font-bold text-slate-800">{row.val}/{row.max}</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#FC8019] rounded-full"
                            style={{ width: `${(row.val / row.max) * 100}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB E: Report / Complaint Management */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          {complaints.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs text-slate-500">{c.id}</span>
                    <span className="font-bold text-sm text-slate-900">{c.category}</span>
                    <span className="text-xs text-slate-500">• Order {c.orderId} ({c.restaurantName})</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{c.description}</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Reported by {c.customerName} on {formatTimestamp(c.createdAt)}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 ${
                    c.status === 'Resolved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : c.status === 'Investigating'
                      ? 'bg-amber-50 text-amber-700'
                      : c.status === 'Dismissed'
                      ? 'bg-slate-100 text-slate-600'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {c.status}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100">
                <input
                  type="text"
                  value={decisionNotes[c.id] ?? c.adminDecision ?? ''}
                  onChange={(e) => setDecisionNotes((prev) => ({ ...prev, [c.id]: e.target.value }))}
                  placeholder="Enter admin investigation decision note..."
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
                <div className="flex gap-1.5">
                  {['Investigating', 'Resolved', 'Dismissed'].map((st) => (
                    <button
                      key={st}
                      onClick={() => onUpdateComplaint(c.id, st, decisionNotes[c.id] ?? c.adminDecision ?? '')}
                      className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB F: Business Model & Revenue Calculator */}
      {activeTab === 'revenue' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FC8019]/10 text-[#FC8019] text-xs font-bold mb-2">
              <TrendingUp className="w-3.5 h-3.5" />
              Swiggy TrustView Monetization Model
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Interactive Revenue Calculator (₹5–₹10 / Order Transparency Service)
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Adjust daily TrustView-enabled order volume and per-order transparency fee to model Swiggy's recurring revenue.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-5 p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-2">
                  <span>Orders per Day</span>
                  <span className="text-[#FC8019] font-mono">{ordersPerDay.toLocaleString('en-IN')} orders</span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="50000"
                  step="100"
                  value={ordersPerDay}
                  onChange={(e) => setOrdersPerDay(Number(e.target.value))}
                  className="w-full accent-[#FC8019]"
                />
                <input
                  type="number"
                  min="1"
                  value={ordersPerDay}
                  onChange={(e) => setOrdersPerDay(Math.max(0, Number(e.target.value)))}
                  className="mt-2 w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-700 mb-2">
                  <span>Revenue per Order (₹1 – ₹20)</span>
                  <span className="text-[#FC8019] font-mono">₹{revenuePerOrder} / order</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="20"
                  step="1"
                  value={revenuePerOrder}
                  onChange={(e) => setRevenuePerOrder(Number(e.target.value))}
                  className="w-full accent-[#FC8019]"
                />
                <div className="flex justify-between text-[11px] text-slate-400 mt-1">
                  <span>₹1</span>
                  <span className="font-semibold text-slate-600">Proposed: ₹5 – ₹10</span>
                  <span>₹20</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div className="p-5 rounded-2xl bg-slate-900 text-white">
                <div className="text-xs text-slate-400 font-medium">Daily Revenue</div>
                <div className="text-3xl font-extrabold text-[#FC8019] mt-1">{formatINR(dailyRev)}</div>
              </div>
              <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
                <div className="text-xs text-emerald-700 font-semibold">Monthly Revenue (30 Days)</div>
                <div className="text-3xl font-extrabold text-emerald-900 mt-1">{formatINR(monthlyRev)}</div>
              </div>
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="text-xs text-slate-500 font-semibold">Annualized Revenue (365 Days)</div>
                <div className="text-2xl font-extrabold text-slate-900 mt-1">{formatINR(annualRev)}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// MAIN APPLICATION SHELL
// ============================================================================

export default function App() {
  // Load persisted state or seed fresh demo data
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // Ignore storage errors
    }
    return getInitialData();
  });

  const [users, setUsers] = useState(DEMO_ACCOUNTS);
  const [currentUser, setCurrentUser] = useState(null);
  const [showLanding, setShowLanding] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [demoVideoUrls, setDemoVideoUrls] = useState({});

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  // Persist state to localStorage (strip transient blob URLs so reload regenerates cleanly)
  useEffect(() => {
    try {
      const serializable = {
        ...state,
        orders: state.orders.map((o) =>
          o.clip && o.clip.isDemoPlaceholder ? { ...o, clip: { ...o.clip, videoUrl: null } } : o
        )
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch (e) {
      // Ignore quota errors
    }
  }, [state]);

  // Generate real playable HTML5 WebM demo videos for pre-seeded orders with clips
  useEffect(() => {
    let cancelled = false;
    const generateAll = async () => {
      const ordersNeedingDemo = state.orders.filter(
        (o) => o.clip && !o.clip.videoUrl && !demoVideoUrls[o.id]
      );
      for (const order of ordersNeedingDemo) {
        if (cancelled) break;
        const url = await generatePlayableDemoVideo({
          orderId: order.id,
          restaurantName: order.restaurantName,
          dishName: order.items[0] || 'Prepared Dish',
          timestampLabel: formatTimestamp(order.clip.recordedAt)
        });
        if (url && !cancelled) {
          setDemoVideoUrls((prev) => ({ ...prev, [order.id]: url }));
        }
      }
    };
    generateAll();
    return () => {
      cancelled = true;
    };
  }, [state.orders.length]);

  // Actions
  const handleQuickSwitchRole = (role) => {
    const target = DEMO_ACCOUNTS.find((a) => a.role === role);
    if (target) {
      setCurrentUser(target);
      addToast(`Switched to ${target.label} view.`);
    }
  };

  const handleResetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(getInitialData());
    setDemoVideoUrls({});
    addToast('Demo data reset to initial state.');
  };

  const handlePlaceOrder = ({ customerId, customerName, restaurantId, restaurantName, items, total }) => {
    const nextNum = 1001 + state.orders.length;
    const newId = `SWG-${nextNum}`;
    const rest = state.restaurants.find((r) => r.id === restaurantId);
    const newOrder = {
      id: newId,
      customerId,
      customerName,
      restaurantId,
      restaurantName,
      items,
      total,
      stageIndex: 0,
      status: ORDER_STAGES[0],
      createdAt: new Date().toISOString(),
      estimatedPrepMins: rest?.avgPrepTime || 20,
      actualPrepMins: null,
      delayed: false,
      delayInfo: null,
      hygieneChecklist: rest?.hygieneDefaults || {
        gloves: true,
        hairnet: true,
        cleanSurface: true,
        foodCovered: true,
        kitchenClean: true
      },
      clip: null
    };
    setState((prev) => ({ ...prev, orders: [newOrder, ...prev.orders] }));
    addToast(`Order ${newId} placed! Switch to Restaurant Dashboard to accept & record a TrustClip.`);
    return newId;
  };

  const handleUpdateOrderStage = (orderId, newStageIndex) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? { ...o, stageIndex: newStageIndex, status: ORDER_STAGES[newStageIndex] }
          : o
      )
    }));
    addToast(`Order ${orderId} updated to "${ORDER_STAGES[newStageIndex]}".`);
  };

  const handleRejectOrder = (orderId) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.filter((o) => o.id !== orderId)
    }));
    addToast(`Order ${orderId} rejected and removed from active queue.`, 'warning');
  };

  const handleUploadTrustClip = (orderId, clipData) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) => (o.id === orderId ? { ...o, clip: clipData } : o))
    }));
    addToast(`TrustClip ${clipData.videoId} uploaded for ${orderId} (Pending Verification).`);
  };

  const handleUpdateHygiene = (orderId, key, value) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? { ...o, hygieneChecklist: { ...o.hygieneChecklist, [key]: value } }
          : o
      )
    }));
    addToast(`Hygiene indicator updated for ${orderId}.`);
  };

  const handleReportDelay = (orderId, delayInfo) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              delayed: true,
              actualPrepMins: (o.estimatedPrepMins || 20) + delayInfo.durationMins,
              delayInfo
            }
          : o
      )
    }));
    addToast(`Delay notice (+${delayInfo.durationMins}m) sent to customer for ${orderId}.`, 'warning');
  };

  const handleSubmitComplaint = (complaint) => {
    const newComplaint = {
      ...complaint,
      id: generateId('CMP'),
      status: 'Open',
      createdAt: new Date().toISOString(),
      adminDecision: ''
    };
    setState((prev) => ({ ...prev, complaints: [newComplaint, ...prev.complaints] }));
    addToast(`Report ${newComplaint.id} submitted to Swiggy Trust Ops.`);
  };

  const handleVerifyClip = (orderId, newStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId && o.clip ? { ...o, clip: { ...o.clip, status: newStatus } } : o
      )
    }));
    addToast(
      `TrustClip for ${orderId} marked as ${newStatus === 'verified' ? 'Verified Evidence' : 'Reported / Flagged'}.`,
      newStatus === 'verified' ? 'success' : 'warning'
    );
  };

  const handleUpdateComplaint = (complaintId, status, adminDecision) => {
    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) =>
        c.id === complaintId ? { ...c, status, adminDecision } : c
      )
    }));
    addToast(`Complaint ${complaintId} updated to "${status}".`);
  };

  if (!currentUser && showLanding) {
    return (
      <div className="min-h-screen overflow-hidden bg-[#fffaf5] text-slate-900">
        <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <a href="#home" className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#FC8019] text-white shadow-lg shadow-orange-200"><ShieldCheck className="h-6 w-6" /></span>
            <span><span className="block text-xl font-black tracking-tight">Trust<span className="text-[#FC8019]">View</span></span><span className="block text-[10px] font-bold uppercase tracking-[.2em] text-slate-400">Powered by transparency</span></span>
          </a>
          <nav className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
            <a href="#how" className="transition hover:text-[#FC8019]">How it works</a><a href="#features" className="transition hover:text-[#FC8019]">Why TrustView</a><a href="#impact" className="transition hover:text-[#FC8019]">Our impact</a>
          </nav>
          <button onClick={() => setShowLanding(false)} className="rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#FC8019]">Open demo <span aria-hidden="true">→</span></button>
        </header>

        <main id="home">
          <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-[1.02fr_.98fr] lg:pb-28 lg:pt-16">
            <div className="pointer-events-none absolute -left-40 top-10 h-96 w-96 rounded-full bg-orange-200/40 blur-3xl" />
            <div className="relative z-10">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/80 px-4 py-2 text-xs font-bold text-[#c65a08] shadow-sm"><span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500"/> A new standard for food-order transparency</div>
              <h1 className="max-w-2xl text-5xl font-black leading-[1.06] tracking-[-.055em] sm:text-6xl lg:text-[4.35rem]">Your food journey,<br/><span className="text-[#FC8019]">in full view.</span></h1>
              <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">From kitchen preparation to your doorstep, see meaningful order updates and preparation evidence that help build confidence in every meal.</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row"><button onClick={() => setShowLanding(false)} className="rounded-full bg-[#FC8019] px-7 py-4 text-sm font-extrabold text-white shadow-xl shadow-orange-200 transition hover:-translate-y-1 hover:bg-orange-600">Explore the live demo <span className="ml-2">→</span></button><a href="#how" className="rounded-full border border-slate-200 bg-white px-7 py-4 text-center text-sm font-bold text-slate-700 transition hover:border-orange-300 hover:text-[#FC8019]">See how it works</a></div>
              <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-xs font-semibold text-slate-500"><span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600"/> Clear order milestones</span><span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-emerald-600"/> Evidence-led updates</span><span className="flex items-center gap-2"><Clock className="h-4 w-4 text-emerald-600"/> Delay visibility</span></div>
            </div>
            <div className="relative mx-auto w-full max-w-xl lg:ml-auto">
              <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-orange-200/70 via-amber-100/50 to-rose-100 blur-2xl" />
              <div className="relative overflow-hidden rounded-[2rem] border border-white bg-white p-4 shadow-2xl shadow-orange-200/50 sm:p-6">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4"><div><p className="text-xs font-bold uppercase tracking-widest text-slate-400">TrustView order tracking</p><p className="mt-1 text-lg font-extrabold">Your meal is in progress</p></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">● Live demo</span></div>
                <div className="my-5 overflow-hidden rounded-2xl bg-slate-900"><div className="relative flex min-h-48 items-center justify-center bg-[radial-gradient(ellipse_at_50%_65%,#854d0e_0%,#422006_38%,#172033_78%)] p-6 text-center"><div className="absolute inset-0 opacity-20" style={{backgroundImage:'radial-gradient(#fff 1px, transparent 1px)',backgroundSize:'18px 18px'}}/><div className="relative"><div className="mx-auto mb-3 grid h-20 w-20 place-items-center rounded-full border border-white/20 bg-white/10 text-5xl backdrop-blur">🍲</div><p className="text-sm font-bold text-white">Preparation evidence preview</p><p className="mt-1 text-xs text-white/60">Illustrative demo footage · Not a live kitchen feed</p></div><span className="absolute left-4 top-4 rounded-full bg-black/40 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">TrustClip preview</span></div></div>
                <div className="rounded-2xl bg-[#fff8f1] p-4"><div className="mb-4 flex items-center justify-between"><div><p className="text-xs font-semibold text-slate-500">Order #SWG-1042</p><p className="font-extrabold">Paneer Tikka Bowl</p></div><span className="rounded-full bg-orange-100 px-3 py-1.5 text-xs font-bold text-orange-700">Preparing</span></div><div className="space-y-3">{[{t:'Order placed',d:'Restaurant received your order',ok:true},{t:'Preparation started',d:'Kitchen is preparing your meal',ok:true},{t:'TrustClip evidence',d:'Demo evidence available for review',ok:true},{t:'Out for delivery',d:'Waiting for pickup',ok:false}].map((x,i)=><div key={x.t} className="flex items-start gap-3"><div className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${x.ok?'bg-emerald-100 text-emerald-700':'bg-slate-200 text-slate-500'}`}>{x.ok?<Check className="h-3.5 w-3.5"/>:<Clock className="h-3.5 w-3.5"/>}</div><div className="flex-1"><p className="text-xs font-bold">{x.t}</p><p className="text-[11px] text-slate-500">{x.d}</p></div>{i===2&&<span className="text-[10px] font-bold text-emerald-700">RECORDED</span>}</div>)}</div></div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center"><div className="rounded-xl border border-slate-100 p-3"><p className="text-lg font-black">01</p><p className="text-[10px] font-semibold text-slate-500">Order</p></div><div className="rounded-xl border border-slate-100 p-3"><p className="text-lg font-black">02</p><p className="text-[10px] font-semibold text-slate-500">Evidence</p></div><div className="rounded-xl border border-slate-100 p-3"><p className="text-lg font-black">03</p><p className="text-[10px] font-semibold text-slate-500">Delivery</p></div></div>
              </div>
            </div>
          </section>

          <section id="features" className="border-y border-orange-100 bg-white py-16"><div className="mx-auto max-w-7xl px-5 sm:px-8"><div className="mx-auto max-w-2xl text-center"><p className="text-xs font-black uppercase tracking-[.22em] text-[#FC8019]">Trust is built on visibility</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">A clearer view at every step.</h2><p className="mt-4 text-slate-500">One connected experience for customers, restaurant teams and operations.</p></div><div className="mt-10 grid gap-4 md:grid-cols-3">{[{icon:Eye,title:'See the progress',desc:'Follow order milestones and get clearer updates as your meal moves through preparation.'},{icon:Video,title:'Preparation evidence',desc:'Restaurants can record or upload a TrustClip linked to an order for customer visibility.'},{icon:ShieldCheck,title:'Accountability built in',desc:'Hygiene indicators, delay notices and customer reports support a more transparent workflow.'}].map((f,i)=><article key={f.title} className="rounded-3xl border border-slate-100 bg-[#fffdfa] p-7 transition hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-100/60"><div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-orange-100 text-[#FC8019]"><f.icon className="h-6 w-6"/></div><h3 className="text-lg font-extrabold">{f.title}</h3><p className="mt-3 text-sm leading-6 text-slate-500">{f.desc}</p></article>)}</div></div></section>

          <section id="how" className="mx-auto max-w-7xl px-5 py-16 sm:px-8"><div className="grid gap-10 lg:grid-cols-2 lg:items-center"><div><p className="text-xs font-black uppercase tracking-[.22em] text-[#FC8019]">Simple by design</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Three steps to a more transparent order.</h2><p className="mt-4 max-w-lg leading-7 text-slate-500">TrustView brings the customer journey and restaurant workflow into one easy-to-understand demo.</p></div><div className="space-y-4">{[{n:'01',t:'Place and accept',d:'A customer places an order and the restaurant accepts it.'},{n:'02',t:'Record and update',d:'The restaurant updates preparation status, hygiene indicators and TrustClip evidence.'},{n:'03',t:'Review and resolve',d:'Customers see order updates, while Trust Ops can review evidence and reports.'}].map(x=><div key={x.n} className="flex gap-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"><span className="text-2xl font-black text-orange-300">{x.n}</span><div><h3 className="font-extrabold">{x.t}</h3><p className="mt-1 text-sm leading-6 text-slate-500">{x.d}</p></div></div>)}</div></div></section>

          <section id="impact" className="bg-slate-950 px-5 py-16 text-white sm:px-8"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 md:flex-row md:items-center"><div><p className="text-xs font-black uppercase tracking-[.22em] text-orange-400">Experience the workflow</p><h2 className="mt-3 max-w-2xl text-3xl font-black tracking-tight sm:text-4xl">Transparency should be part of every order.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">Explore the customer, restaurant and Trust Ops demo experiences with sample data.</p></div><button onClick={() => setShowLanding(false)} className="shrink-0 rounded-full bg-[#FC8019] px-7 py-4 text-sm font-extrabold text-white transition hover:bg-orange-500">Launch TrustView demo →</button></div></section>
        </main>
        <footer className="flex flex-col items-center justify-between gap-3 px-5 py-6 text-xs font-medium text-slate-400 sm:flex-row sm:px-8"><span>© 2026 TrustView · A food-order transparency concept</span><span>Demo experience · Sample data only</span></footer>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <>
        <AuthScreen
          users={users}
          onLogin={(u) => {
            setCurrentUser(u);
            addToast(`Signed in as ${u.name} (${u.role}).`);
          }}
          onRegister={(newUser) => {
            setUsers((prev) => [...prev, newUser]);
            setCurrentUser(newUser);
            addToast(`Account created! Welcome, ${newUser.name}.`);
          }}
        />
        <ToastContainer
          toasts={toasts}
          onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1E293B] flex flex-col">
      {/* Persistent Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FC8019] text-white flex items-center justify-center shadow-xs">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="font-extrabold text-base leading-none text-slate-900">
                Swiggy <span className="text-[#FC8019]">TrustView</span>
              </div>
              <div className="text-[11px] text-slate-500 hidden sm:block mt-0.5">
                See Your Food. Trust Your Order.
              </div>
            </div>
          </div>

          {/* Quick Role Switcher Pill */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            {[
              { role: 'customer', label: 'Customer', icon: User },
              { role: 'restaurant', label: 'Restaurant', icon: Store },
              { role: 'admin', label: 'Admin', icon: Shield }
            ].map((item) => {
              const Icon = item.icon;
              const active = currentUser.role === item.role;
              return (
                <button
                  key={item.role}
                  onClick={() => handleQuickSwitchRole(item.role)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    active
                      ? 'bg-[#FC8019] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-600"
              title="Reset Demo Data"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Reset Demo</span>
            </button>
            <button
              onClick={() => setCurrentUser(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
        {currentUser.role === 'customer' && (
          <CustomerDashboard
            currentUser={currentUser}
            orders={state.orders}
            restaurants={state.restaurants}
            complaints={state.complaints}
            demoVideoUrls={demoVideoUrls}
            onPlaceOrder={handlePlaceOrder}
            onSubmitComplaint={handleSubmitComplaint}
            addToast={addToast}
          />
        )}

        {currentUser.role === 'restaurant' && (
          <RestaurantDashboard
            restaurants={state.restaurants}
            orders={state.orders}
            complaints={state.complaints}
            onUpdateOrderStage={handleUpdateOrderStage}
            onRejectOrder={handleRejectOrder}
            onUploadTrustClip={handleUploadTrustClip}
            onUpdateHygiene={handleUpdateHygiene}
            onReportDelay={handleReportDelay}
            addToast={addToast}
          />
        )}

        {currentUser.role === 'admin' && (
          <AdminDashboard
            restaurants={state.restaurants}
            orders={state.orders}
            complaints={state.complaints}
            demoVideoUrls={demoVideoUrls}
            onVerifyClip={handleVerifyClip}
            onUpdateComplaint={handleUpdateComplaint}
          />
        )}
      </main>

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))}
      />
    </div>
  );
}