"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Play, 
  X, 
  ChevronLeft, 
  ChevronRight,
  Sparkles,
  Maximize2,
  Film,
  Camera,
  Loader2,
  Trophy
} from "lucide-react";
import { cyberAudio } from "@/lib/audio";

interface GalleryMedia {
  id: string;
  type: "video" | "image";
  src: string;
  title: string;
  tag: string;
  subtitle: string;
  description: string;
  date: string;
}

// Photos and videos from Enigma 1.0.
const GALLERY_SOURCE: GalleryMedia[] = [
  {
    id: "v-aftermovie",
    type: "video",
    src: "/enigma1/enigma1-aftermovie.mp4",
    title: "Official Techfest Aftermovie",
    tag: "VIDEO",
    subtitle: "Enigma 1.0 Cinema Recap",
    description: "Official aftermovie capturing the inauguration, coding marathons, FIFA arena, and stage ceremonies at UDCS Mumbai.",
    date: "March 11, 2026"
  },
  {
    id: "p-code",
    type: "image",
    src: "/enigma1/5.jpg",
    title: "Blind Date With Code Champions",
    tag: "PHOTO",
    subtitle: "Raza Sayyed, Adnan Irfani & Bhagyalakshmi",
    description: "Celebrating the top coders who conquered blind typing and pure logic in the signature coding circuit.",
    date: "March 11, 2026"
  },
  {
    id: "v-arena",
    type: "video",
    src: "/enigma1/enigma1-arena.mp4",
    title: "Esports Arena Battles",
    tag: "VIDEO",
    subtitle: "FIFA Tournament Action",
    description: "Action-packed gameplay footage and cheering spectators during the FIFA tournament finals.",
    date: "March 11, 2026"
  },
  {
    id: "p-kanojia",
    type: "image",
    src: "/enigma1/4.jpg",
    title: "Dr. Mahendra Kanojia",
    tag: "PHOTO",
    subtitle: "Inaugurating ENIGMA 2026",
    description: "Inaugural address by Dr. Mahendra Kanojia, inspiring university scholars and tech delegates with his visionary keynote.",
    date: "March 11, 2026"
  },
  {
    id: "v-highlights",
    type: "video",
    src: "/enigma1/enigma1-highlights.mp4",
    title: "Stage Ceremony Highlights",
    tag: "VIDEO",
    subtitle: "Awards & Distribution",
    description: "Official award presentations and speech moments honoring victorious delegates on the main auditorium stage.",
    date: "March 11, 2026"
  },
  {
    id: "p-vibes",
    type: "image",
    src: "/enigma1/8.jpg",
    title: "Compile The Vibes Champions",
    tag: "PHOTO",
    subtitle: "Aayan Shaikh, Avaish Khan & Vidhan Gambhir",
    description: "First place victors in the rapid-fire debugging and real-time execution sprint.",
    date: "March 11, 2026"
  },
  {
    id: "p-fifa",
    type: "image",
    src: "/enigma1/6.jpg",
    title: "FIFA Addicts Esports Champions",
    tag: "PHOTO",
    subtitle: "Yash Nikalje, Partik Charya & Om Mahadik",
    description: "Champions of the intense tournament bracket who lifted the Enigma 1.0 esports trophy.",
    date: "March 11, 2026"
  },
  {
    id: "v-preview",
    type: "video",
    src: "/enigma1/enigma1-preview.mp4",
    title: "Fast Showcase Reel",
    tag: "VIDEO",
    subtitle: "Techfest Highlights",
    description: "A fast-cut vertical reel highlighting student crowds, coding intensity, and celebration moments.",
    date: "March 11, 2026"
  },
  {
    id: "p-hunt",
    type: "image",
    src: "/enigma1/7.jpg",
    title: "Decode The Hunt Champions",
    tag: "PHOTO",
    subtitle: "Suthakar Anburaj, Gandhar Bagde & Umair Momin",
    description: "The detective minds who cracked multi-stage cryptographic ciphers across Mumbai University Kalina campus.",
    date: "March 11, 2026"
  },
  {
    id: "v-crowd",
    type: "video",
    src: "/enigma1/enigma1-crowd.mp4",
    title: "Auditorium Crowd Energy",
    tag: "VIDEO",
    subtitle: "Live Delegate Roars",
    description: "The electric atmosphere, chants, and thunderous applause from student delegates inside the UDCS auditorium.",
    date: "March 11, 2026"
  },
  {
    id: "p-saluja",
    type: "image",
    src: "/enigma1/3.jpg",
    title: "Mr. Vipul Saluja",
    tag: "PHOTO",
    subtitle: "Industry Visionary Address",
    description: "Keynote address by Mr. Vipul Saluja on software engineering careers, distributed systems, and modern tech innovation.",
    date: "March 11, 2026"
  },
  {
    id: "p-shinde",
    type: "image",
    src: "/enigma1/1.jpg",
    title: "Event Judge: Mr. Jayesh Shinde",
    tag: "PHOTO",
    subtitle: "Technical Jury & Mentor",
    description: "Critical technical evaluation, mentorship, and project appraisal across student competition circuits.",
    date: "March 11, 2026"
  },
  {
    id: "p-sen",
    type: "image",
    src: "/enigma1/2.jpg",
    title: "Event Judge: Ms. Indrani Sen",
    tag: "PHOTO",
    subtitle: "Academic Jury & Guidance",
    description: "Esteemed judge assessing algorithmic structure, innovative thinking, and student presentation.",
    date: "March 11, 2026"
  },
  ...[
  {
    "id": "selected-img_0007",
    "type": "image" as const,
    "src": "/enigma1/selected/img_0007.webp",
    "title": "Awards & certificates",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Awards & certificates at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_0047",
    "type": "image" as const,
    "src": "/enigma1/selected/img_0047.webp",
    "title": "Techfest moments",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Techfest moments at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_0053",
    "type": "image" as const,
    "src": "/enigma1/selected/img_0053.webp",
    "title": "Guest addresses",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Guest addresses at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_0066",
    "type": "image" as const,
    "src": "/enigma1/selected/img_0066.webp",
    "title": "Guest welcome",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Guest welcome at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_0111",
    "type": "image" as const,
    "src": "/enigma1/selected/img_0111.webp",
    "title": "Awards & certificates",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Awards & certificates at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_0112",
    "type": "image" as const,
    "src": "/enigma1/selected/img_0112.webp",
    "title": "Awards & certificates",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Awards & certificates at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_0118",
    "type": "image" as const,
    "src": "/enigma1/selected/img_0118.webp",
    "title": "Awards & certificates",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Awards & certificates at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_0129",
    "type": "image" as const,
    "src": "/enigma1/selected/img_0129.webp",
    "title": "Team & participants",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Team & participants at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7127",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7127.webp",
    "title": "On campus",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "On campus at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7129",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7129.webp",
    "title": "On campus",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "On campus at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7137",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7137.webp",
    "title": "Techfest moments",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Techfest moments at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7148",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7148.webp",
    "title": "On stage",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "On stage at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7155",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7155.webp",
    "title": "On campus",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "On campus at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7188",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7188.webp",
    "title": "Coding in action",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Coding in action at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7189",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7189.webp",
    "title": "Coding in action",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Coding in action at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7193",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7193.webp",
    "title": "Coding in action",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Coding in action at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7197",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7197.webp",
    "title": "Coding in action",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Coding in action at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7201",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7201.webp",
    "title": "Coding in action",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Coding in action at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7215",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7215.webp",
    "title": "On stage",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "On stage at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7222",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7222.webp",
    "title": "On stage",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "On stage at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7242",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7242.webp",
    "title": "Coding in action",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Coding in action at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7290",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7290.webp",
    "title": "Guest welcome",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Guest welcome at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7295",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7295.webp",
    "title": "Team & participants",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Team & participants at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7373",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7373.webp",
    "title": "Awards & certificates",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Awards & certificates at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7383",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7383.webp",
    "title": "Awards & certificates",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Awards & certificates at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7385",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7385.webp",
    "title": "Awards & certificates",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Awards & certificates at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7390",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7390.webp",
    "title": "Awards & certificates",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Awards & certificates at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7423",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7423.webp",
    "title": "Team & participants",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Team & participants at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7424",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7424.webp",
    "title": "Team & participants",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Team & participants at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7425",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7425.webp",
    "title": "Team & participants",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Team & participants at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_7426",
    "type": "image" as const,
    "src": "/enigma1/selected/img_7426.webp",
    "title": "Team & participants",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Team & participants at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_9878",
    "type": "image" as const,
    "src": "/enigma1/selected/img_9878.webp",
    "title": "Techfest moments",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Techfest moments at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_9880",
    "type": "image" as const,
    "src": "/enigma1/selected/img_9880.webp",
    "title": "Techfest moments",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Techfest moments at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_9907",
    "type": "image" as const,
    "src": "/enigma1/selected/img_9907.webp",
    "title": "Guest addresses",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Guest addresses at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_9912",
    "type": "image" as const,
    "src": "/enigma1/selected/img_9912.webp",
    "title": "Techfest moments",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Techfest moments at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_9915",
    "type": "image" as const,
    "src": "/enigma1/selected/img_9915.webp",
    "title": "Guest addresses",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Guest addresses at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_9924",
    "type": "image" as const,
    "src": "/enigma1/selected/img_9924.webp",
    "title": "Guest welcome",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Guest welcome at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  },
  {
    "id": "selected-img_9987",
    "type": "image" as const,
    "src": "/enigma1/selected/img_9987.webp",
    "title": "Coding in action",
    "tag": "PHOTO",
    "subtitle": "Enigma 1.0 · Department of Computer Science",
    "description": "Coding in action at Enigma 1.0, Department of Computer Science, University of Mumbai.",
    "date": "March 11, 2026"
  }
]
];

// A stable mix keeps server rendering and lightbox navigation in the same order.
function arrangeMemories(items: GalleryMedia[]): GalleryMedia[] {
  const photos = items.filter(item => item.type === "image").sort((a, b) => {
    const score = (id: string) => Array.from(id).reduce((hash, char) => Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0, 2166136261);
    return score(a.id) - score(b.id) || a.id.localeCompare(b.id);
  });
  const featured = ["selected-img_7425", "selected-img_7189", "selected-img_7383"];
  const ordered = [...featured.map(id => photos.find(item => item.id === id)!).filter(Boolean), ...photos.filter(item => !featured.includes(item.id))];
  const videos = items.filter(item => item.type === "video");
  const result: GalleryMedia[] = [];
  ordered.forEach((photo, index) => {
    result.push(photo);
    if (index % 8 === 2 && videos.length) result.push(videos.shift()!);
  });
  return [...result, ...videos];
}
const GALLERY_ITEMS = arrangeMemories(GALLERY_SOURCE);

export default function Enigma2LegacyGallery({ fullGallery = false }: { fullGallery?: boolean }) {
  const [filter, setFilter] = useState<"all" | "image" | "video">("all");
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [videoBuffering, setVideoBuffering] = useState(false);
  const prefetchedVideosRef = useRef<Set<string>>(new Set());

  const warmVideoHeader = useCallback((src: string) => {
    if (typeof window === "undefined" || prefetchedVideosRef.current.has(src)) return;
    prefetchedVideosRef.current.add(src);
    // Warm up the faststart header bytes so clicking a video begins playback almost immediately.
    void fetch(src, { headers: { Range: "bytes=0-131071" } }).catch(() => {});
  }, []);

  const openMemoryItem = useCallback((idx: number) => {
    const item = GALLERY_ITEMS[idx];
    setVideoBuffering(item?.type === "video");
    setSelectedIdx(idx);
  }, []);

  const previewPhotos = ["selected-img_7425", "selected-img_7189", "selected-img_7383", "selected-img_9924", "selected-img_7295"];
  const groups = fullGallery
    ? [{ label: "All memories", items: GALLERY_ITEMS.filter(item => filter === "all" || item.type === filter) }]
    : [{ label: "Watch the highlights", items: GALLERY_ITEMS.filter(item => item.type === "video") },
       { label: "A few favourite moments", items: previewPhotos.map(id => GALLERY_ITEMS.find(item => item.id === id)!).filter(Boolean) }];

  useEffect(() => {
    if (selectedIdx === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [selectedIdx]);

  // Keyboard navigation for Lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedIdx === null) return;
      if (e.key === "ArrowRight") {
        const nextIdx = (selectedIdx + 1) % GALLERY_ITEMS.length;
        setVideoBuffering(GALLERY_ITEMS[nextIdx]?.type === "video");
        setSelectedIdx(nextIdx);
      } else if (e.key === "ArrowLeft") {
        const prevIdx = (selectedIdx - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
        setVideoBuffering(GALLERY_ITEMS[prevIdx]?.type === "video");
        setSelectedIdx(prevIdx);
      } else if (e.key === "Escape") {
        setVideoBuffering(false);
        setSelectedIdx(null);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedIdx]);

  const activeItem = selectedIdx !== null ? GALLERY_ITEMS[selectedIdx] : null;

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    cyberAudio.playClick();
    if (selectedIdx === null) return;
    const prevIdx = (selectedIdx - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    setVideoBuffering(GALLERY_ITEMS[prevIdx]?.type === "video");
    setSelectedIdx(prevIdx);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    cyberAudio.playClick();
    if (selectedIdx === null) return;
    const nextIdx = (selectedIdx + 1) % GALLERY_ITEMS.length;
    setVideoBuffering(GALLERY_ITEMS[nextIdx]?.type === "video");
    setSelectedIdx(nextIdx);
  };

  return (
    <section
      id={fullGallery ? "all-memories" : "legacy"}
      className="py-10 sm:py-14 relative overflow-hidden bg-[#04060b] select-none text-gray-100 border-t border-white/10"
    >
      {/* Subtle Ambient Backdrops (zero-blur GPU radial gradients) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden opacity-30">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(34,211,238,.07)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,.07)_1px,transparent_1px)] bg-[size:80px_80px] [mask-image:linear-gradient(to_bottom,transparent,black,transparent)]" />
      </div>
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(6,182,212,0.12) 0%, transparent 70%)" }}
      />
      <div
        aria-hidden="true"
        className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(245,158,11,0.1) 0%, transparent 70%)" }}
      />

      <div data-nosnippet className="max-w-[1440px] mx-auto px-3 sm:px-6 relative z-10">
        
        {/* ============================================================== */}
        {/* CURVISH CONTAINER BOX - CENTERED HEADER & TIGHT PADDING       */}
        {/* ============================================================== */}
        <div className="rounded-3xl sm:rounded-[2.5rem] bg-gradient-to-br from-[#0c101d] via-[#080b14] to-[#05070f] border-2 border-white/15 p-5 sm:p-7 md:p-8 shadow-2xl relative overflow-hidden space-y-6">
          
          {/* Subtle Corner Brackets */}
          <div className="absolute top-3.5 left-3.5 w-3.5 h-3.5 border-t-2 border-l-2 border-cyan-400/40 pointer-events-none" />
          <div className="absolute top-3.5 right-3.5 w-3.5 h-3.5 border-t-2 border-r-2 border-cyan-400/40 pointer-events-none" />
          <div className="absolute bottom-3.5 left-3.5 w-3.5 h-3.5 border-b-2 border-l-2 border-cyan-400/40 pointer-events-none" />
          <div className="absolute bottom-3.5 right-3.5 w-3.5 h-3.5 border-b-2 border-r-2 border-cyan-400/40 pointer-events-none" />

          {/* CENTERED HEADER (Simple, clear wording - no confusion between last year & current event) */}
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            {/* Archive Status Pill - No // design */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-950/70 border border-amber-500/40 text-[10px] sm:text-xs font-[family-name:var(--font-jetbrains-mono)] font-bold text-amber-300 uppercase shadow-md tracking-wider">
              <Trophy size={13} className="text-amber-400 shrink-0" />
              <span>LAST YEAR&apos;S EVENT • 11 MARCH 2026</span>
            </div>

            {/* Title */}
            <h2 className="font-[family-name:var(--font-orbitron)] font-black text-2xl sm:text-3xl md:text-4xl text-white tracking-tight leading-tight">
              ENIGMA 1.0{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-cyan-300">
                MEMORIES
              </span>
            </h2>

            {/* Simple, clear wording */}
            <div className="space-y-1.5">
              <p className="font-[family-name:var(--font-jetbrains-mono)] text-xs sm:text-sm text-gray-300 leading-relaxed">
                Photos and videos from Enigma 1.0, held on <span className="text-amber-300 font-bold">11 March 2026</span>.
              </p>
              <p className="font-[family-name:var(--font-jetbrains-mono)] text-[11px] sm:text-xs text-cyan-300 font-medium">
                Our upcoming event <span className="text-white font-bold">Enigma 2.0</span> is happening on <span className="text-cyan-300 font-bold underline underline-offset-2">16 January 2027</span>.
              </p>
            </div>
          </div>

          {fullGallery && <div className="flex flex-wrap items-center justify-center gap-3" role="group" aria-label="Filter memories">{(["all", "video", "image"] as const).map(value => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)} className={`rounded-full border px-5 py-2.5 text-sm transition ${filter === value ? "border-cyan-300/60 bg-cyan-300/15 text-cyan-100" : "border-white/15 text-slate-400 hover:text-white"}`}>{value === "all" ? "All memories" : value === "video" ? "Videos" : "Photos"}<span className="ml-2 text-xs opacity-60">{GALLERY_ITEMS.filter(item => value === "all" || item.type === value).length}</span></button>)}</div>}
          {groups.map(group => <div key={group.label} className="space-y-3">
          {!fullGallery && <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.18em] text-slate-400">{group.label === "Watch the highlights" ? <Film size={15} className="text-cyan-300" /> : <Camera size={15} className="text-amber-300" />}{group.label}</h3>}
          <div className={fullGallery ? "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5" : "grid grid-flow-col auto-cols-[72%] sm:auto-cols-[38%] lg:auto-cols-auto lg:grid-flow-row lg:grid-cols-5 gap-3 sm:gap-4 overflow-x-auto pb-2 snap-x snap-mandatory"}>
            {group.items.map(item => {
              const idx = GALLERY_ITEMS.indexOf(item);
              return (
              <button
                type="button"
                aria-label={`Open ${item.title}`}
                key={item.id}
                onMouseEnter={item.type === "video" ? () => warmVideoHeader(item.src) : undefined}
                onFocus={item.type === "video" ? () => warmVideoHeader(item.src) : undefined}
                onClick={() => {
                  cyberAudio.playClick();
                  openMemoryItem(idx);
                }}
                className={`group snap-start text-left relative rounded-2xl overflow-hidden bg-black/80 border cursor-pointer shadow-lg flex flex-col justify-between transition-all hover:scale-[1.02] ${
                  item.type === "video" 
                    ? "border-cyan-500/40 hover:border-cyan-300 hover:shadow-[0_0_20px_rgba(6,182,212,0.4)]"
                    : "border-white/15 hover:border-amber-400 hover:shadow-[0_0_20px_rgba(251,191,36,0.3)]"
                }`}
              >
                {/* Visual Thumbnail */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-black">
                  {item.type === "video" ? (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <Image
                        src={item.src.replace(".mp4", "-poster.jpg")}
                        alt={`${item.title} — ${item.subtitle}`}
                        fill
                        sizes={fullGallery ? "(max-width: 768px) 50vw, 25vw" : "(max-width: 640px) 72vw, 20vw"}
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 flex items-center justify-center transition-all">
                        <div className="w-8 h-8 rounded-full bg-cyan-400/90 text-black flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                          <Play size={13} className="translate-x-0.5 fill-black" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <Image
                      src={item.src}
                      alt={`${item.title} — ${item.subtitle}`}
                      fill
                      sizes={fullGallery ? "(max-width: 768px) 50vw, 25vw" : "(max-width: 640px) 72vw, 20vw"}
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  )}

                  {/* Top Badge: Type Indicator */}
                  <div className={`absolute top-2 left-2 px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold uppercase shadow-sm border ${
                    item.type === "video"
                      ? "bg-cyan-950/85 border-cyan-400/50 text-cyan-300"
                      : "bg-amber-950/85 border-amber-400/50 text-amber-300"
                  }`}>
                    {item.tag}
                  </div>

                  {/* Expand icon */}
                  <div className="absolute bottom-2 right-2 w-5 h-5 rounded-full bg-black/70 border border-white/20 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 size={10} />
                  </div>
                </div>

                {/* Bottom title strip */}
                <div className="p-2 sm:p-2.5 bg-[#080b15] border-t border-white/10 space-y-0.5">
                  <h4 className="font-[family-name:var(--font-orbitron)] font-bold text-[10.5px] text-white truncate group-hover:text-cyan-300 transition-colors">
                    {item.title}
                  </h4>
                  <p className="text-[9.5px] text-gray-400 truncate font-sans">
                    {item.subtitle}
                  </p>
                </div>
              </button>
            ); })}
          </div>
          </div>)}
          {!fullGallery && <div className="pt-3 text-center"><Link href="/memories" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-3 rounded-full border border-cyan-300/40 bg-cyan-300 px-7 py-3.5 text-sm font-semibold text-[#061018] shadow-[0_0_30px_rgba(34,211,238,.15)] transition hover:bg-cyan-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300">View all photos &amp; videos<ChevronRight size={17} /></Link><p className="mt-3 text-xs text-slate-500">{GALLERY_ITEMS.length} memories · Opens in a new tab</p></div>}

        </div>

      </div>

      {/* ============================================================== */}
      {/* FULLSCREEN LIGHTBOX MODAL                                      */}
      {/* ============================================================== */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Memory viewer"
            onClick={() => setSelectedIdx(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/95 backdrop-blur-2xl"
          >
            {/* Previous Arrow Button */}
            <button
              onClick={handlePrev}
              aria-label="Previous item"
              className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-black/75 hover:bg-black/95 border border-white/20 text-white flex items-center justify-center backdrop-blur-md transition-all z-20 shadow-2xl hover:scale-110 cursor-pointer"
            >
              <ChevronLeft size={26} />
            </button>

            {/* Next Arrow Button */}
            <button
              onClick={handleNext}
              aria-label="Next item"
              className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-black/75 hover:bg-black/95 border border-white/20 text-white flex items-center justify-center backdrop-blur-md transition-all z-20 shadow-2xl hover:scale-110 cursor-pointer"
            >
              <ChevronRight size={26} />
            </button>

            {/* Modal Card */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full max-h-[92vh] rounded-3xl bg-[#0c0f1b] border-2 border-white/20 shadow-2xl overflow-hidden flex flex-col"
            >
              {/* Modal Top Bar */}
              <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-black/60">
                <div className="flex items-center gap-3">
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${
                    activeItem.type === "video"
                      ? "bg-cyan-950/80 border-cyan-500/50 text-cyan-300"
                      : "bg-amber-950/80 border-amber-500/50 text-amber-300"
                  }`}>
                    {activeItem.tag} ARCHIVE
                  </span>
                  <div>
                    <h3 className="font-[family-name:var(--font-orbitron)] text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
                      {activeItem.title}
                    </h3>
                    <span className="text-[10px] font-mono text-gray-400">
                      {selectedIdx !== null ? selectedIdx + 1 : 1} of {GALLERY_ITEMS.length} • {activeItem.date}
                    </span>
                  </div>
                </div>

                <button
                  aria-label="Close viewer"
                  autoFocus
                  onClick={() => setSelectedIdx(null)}
                  className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Main Media Display Viewport */}
              <div className="relative flex-1 min-h-[300px] sm:min-h-[480px] bg-black flex items-center justify-center overflow-hidden">
                {activeItem.type === "video" ? (
                  <div className="relative flex w-full items-center justify-center bg-black">
                    <video
                      key={activeItem.src}
                      src={activeItem.src}
                      poster={activeItem.src.replace(".mp4", "-poster.jpg")}
                      preload="auto"
                      playsInline
                      controls
                      autoPlay
                      onLoadedData={() => setVideoBuffering(false)}
                      onCanPlay={() => setVideoBuffering(false)}
                      onPlaying={() => setVideoBuffering(false)}
                      onWaiting={() => setVideoBuffering(true)}
                      onError={() => setVideoBuffering(false)}
                      className="max-h-[68vh] w-full object-contain"
                    />
                    {videoBuffering && (
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/45 backdrop-blur-[2px]">
                        <Loader2 size={28} className="animate-spin text-cyan-300" />
                        <span className="rounded-full border border-white/15 bg-black/75 px-3 py-1 font-mono text-[11px] text-cyan-200">
                          Streaming highlight…
                        </span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="relative w-full h-[65vh]">
                    <Image
                      src={activeItem.src}
                      alt={activeItem.title}
                      fill
                      className="object-contain"
                      priority
                    />
                  </div>
                )}
              </div>

              {/* Modal Footer Description */}
              <div className="p-4 sm:p-5 border-t border-white/10 bg-[#090b14] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-amber-300">
                      {activeItem.subtitle}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-gray-300 font-sans leading-relaxed">
                    {activeItem.description}
                  </p>
                </div>

                <button
                  onClick={() => setSelectedIdx(null)}
                  className="px-4 py-2 rounded-xl bg-white text-black font-mono text-xs font-bold uppercase tracking-wider transition-all self-start sm:self-auto cursor-pointer shadow-lg shrink-0 hover:bg-gray-200"
                >
                  Close Viewer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
