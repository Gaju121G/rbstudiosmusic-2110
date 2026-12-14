import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import db from '@/lib/shared/kliv-database.js';
import { useLang } from '@/lib/i18n';

// Festival theme — admin site_settings se on/off hota hai (festival_enabled / festival_name).
// FestivalProvider App me mount hota hai; FestivalBanner har page par upar dikhta hai,
// FestivalHero sirf home page par stylish celebration section dikhata hai.
// Har festival ka apna colour-palette + emoji set hai — poori website usi rang me chamakti hai.

export interface FestivalTheme {
  key: string;
  label: string;
  emoji: string;
  /** banner / hero gradient ke 3 rang */
  colors: [string, string, string];
  /** bright accent — scrollbar, selection, highlights */
  accent: string;
  /** rgba glow/shadow colour */
  glow: string;
  /** banner me upar se girne wale emoji */
  sparks: string[];
  /** home hero confetti emojis */
  confetti: string[];
  /** calendar date (approx) — AUTO calendar mode me isi din se days tak theme lagta hai */
  date?: { m: number; d: number; days: number };
}

/** Admin panel me dikhane wala poora festival list */
export const FESTIVALS: FestivalTheme[] = [
  { date: { m: 11, d: 8, days: 5 }, key: 'diwali', label: 'Diwali', emoji: '🪔', colors: ['#7c1d6f', '#c026d3', '#f59e0b'], accent: '#fde68a', glow: 'rgba(219, 39, 119, 0.45)', sparks: ['✦', '✨', '🪔', '✧'], confetti: ['🪔', '✨', '🎆', '🎇'] },
  { date: { m: 3, d: 4, days: 2 }, key: 'holi', label: 'Holi', emoji: '🎨', colors: ['#db2777', '#16a34a', '#eab308'], accent: '#f0abfc', glow: 'rgba(219, 39, 119, 0.40)', sparks: ['🎨', '✧', '🌈', '✦'], confetti: ['🎨', '🌈', '💧', '✨'] },
  { date: { m: 10, d: 11, days: 9 }, key: 'navratri', label: 'Navratri', emoji: '🔱', colors: ['#dc2626', '#ea580c', '#a21caf'], accent: '#fdba74', glow: 'rgba(220, 38, 38, 0.40)', sparks: ['🔱', '✦', '💃', '✧'], confetti: ['🔱', '🥁', '💫', '✨'] },
  { date: { m: 3, d: 20, days: 3 }, key: 'eid', label: 'Eid Mubarak', emoji: '🌙', colors: ['#047857', '#0d9488', '#d4af37'], accent: '#fcd34d', glow: 'rgba(4, 120, 87, 0.40)', sparks: ['🌙', '⭐', '✧', '✦'], confetti: ['🌙', '⭐', '🕌', '✨'] },
  { date: { m: 12, d: 25, days: 2 }, key: 'christmas', label: 'Christmas', emoji: '🎄', colors: ['#b91c1c', '#15803d', '#e5e7eb'], accent: '#fca5a5', glow: 'rgba(185, 28, 28, 0.40)', sparks: ['❄', '🎄', '✦', '❄️'], confetti: ['🎄', '🎅', '🎁', '❄️'] },
  { date: { m: 1, d: 1, days: 3 }, key: 'newyear', label: 'New Year', emoji: '🎊', colors: ['#1d4ed8', '#7c3aed', '#eab308'], accent: '#fde047', glow: 'rgba(29, 78, 216, 0.40)', sparks: ['🎊', '✦', '🥂', '✧'], confetti: ['🎊', '🥂', '🎆', '✨'] },
  { date: { m: 9, d: 14, days: 10 }, key: 'ganesh', label: 'Ganesh Chaturthi', emoji: '🕉️', colors: ['#ea580c', '#dc2626', '#eab308'], accent: '#fdba74', glow: 'rgba(234, 88, 12, 0.40)', sparks: ['🕉️', '✦', '🌺', '✧'], confetti: ['🕉️', '🌺', '🪔', '✨'] },
  { date: { m: 8, d: 28, days: 1 }, key: 'rakhi', label: 'Raksha Bandhan', emoji: '🪢', colors: ['#b45309', '#e11d48', '#f472b6'], accent: '#fecdd3', glow: 'rgba(225, 29, 72, 0.35)', sparks: ['🪢', '✧', '🌸', '✦'], confetti: ['🪢', '🌸', '💝', '✨'] },
  { date: { m: 8, d: 15, days: 1 }, key: 'independence', label: 'Independence Day', emoji: '🇮🇳', colors: ['#ea580c', '#f8fafc', '#16a34a'], accent: '#93c5fd', glow: 'rgba(234, 88, 12, 0.35)', sparks: ['🇮🇳', '✦', '✧', '✨'], confetti: ['🇮🇳', '🎆', '✨', '🎉'] },
  { date: { m: 9, d: 3, days: 4 }, key: 'onam', label: 'Onam', emoji: '🌼', colors: ['#ca8a04', '#65a30d', '#f59e0b'], accent: '#fef08a', glow: 'rgba(202, 138, 4, 0.35)', sparks: ['🌼', '✦', '🍃', '✧'], confetti: ['🌼', '🍃', '🌺', '✨'] },
  { date: { m: 1, d: 14, days: 4 }, key: 'pongal', label: 'Pongal', emoji: '🌾', colors: ['#b45309', '#ca8a04', '#4d7c0f'], accent: '#fde68a', glow: 'rgba(180, 83, 9, 0.35)', sparks: ['🌾', '✦', '☀️', '✧'], confetti: ['🌾', '☀️', '🪔', '✨'] },
  { date: { m: 4, d: 14, days: 2 }, key: 'baisakhi', label: 'Baisakhi', emoji: '🌾', colors: ['#15803d', '#ca8a04', '#ea580c'], accent: '#fde68a', glow: 'rgba(21, 128, 61, 0.35)', sparks: ['🌾', '✦', '🥁', '✧'], confetti: ['🌾', '🥁', '💫', '✨'] },
  { date: { m: 2, d: 15, days: 1 }, key: 'shivratri', label: 'Maha Shivratri', emoji: '🔱', colors: ['#1e3a8a', '#4338ca', '#94a3b8'], accent: '#a5b4fc', glow: 'rgba(30, 58, 138, 0.45)', sparks: ['🔱', '🌙', '✦', '✧'], confetti: ['🔱', '🌙', '🕉️', '✨'] },
  { date: { m: 11, d: 24, days: 1 }, key: 'gurpurab', label: 'Gurpurab', emoji: '🪯', colors: ['#f97316', '#f59e0b', '#38bdf8'], accent: '#fdba74', glow: 'rgba(249, 115, 22, 0.40)', sparks: ['🪯', '✦', '✧', '💫'], confetti: ['🪯', '💫', '✨', '📖'] },
  { date: { m: 9, d: 4, days: 1 }, key: 'janmashtami', label: 'Krishna Janmashtami', emoji: '🦚', colors: ['#1d4ed8', '#7c3aed', '#facc15'], accent: '#fcd34d', glow: 'rgba(29, 78, 216, 0.40)', sparks: ['🦚', '🌸', '✦', '🪈'], confetti: ['🦚', '🌸', '🪈', '✨'] },
  { date: { m: 1, d: 15, days: 1 }, key: 'sankranti', label: 'Makar Sankranti', emoji: '🪁', colors: ['#0284c7', '#f59e0b', '#dc2626'], accent: '#fde68a', glow: 'rgba(2, 132, 199, 0.38)', sparks: ['🪁', '☀️', '✦', '✧'], confetti: ['🪁', '☀️', '🌾', '✨'] },
  { date: { m: 1, d: 13, days: 1 }, key: 'lohri', label: 'Lohri', emoji: '🔥', colors: ['#7c2d12', '#ea580c', '#eab308'], accent: '#fdba74', glow: 'rgba(124, 45, 18, 0.42)', sparks: ['🔥', '✦', '🌾', '✧'], confetti: ['🔥', '🌾', '🎆', '✨'] },
  { date: { m: 3, d: 19, days: 1 }, key: 'gudipadwa', label: 'Gudi Padwa', emoji: '🎏', colors: ['#b91c1c', '#f59e0b', '#facc15'], accent: '#fef08a', glow: 'rgba(185, 28, 28, 0.38)', sparks: ['🎏', '🌸', '✦', '✧'], confetti: ['🎏', '🌸', '🥭', '✨'] },
  { date: { m: 3, d: 19, days: 1 }, key: 'ugadi', label: 'Ugadi', emoji: '🌸', colors: ['#15803d', '#eab308', '#f472b6'], accent: '#fde68a', glow: 'rgba(21, 128, 61, 0.38)', sparks: ['🌸', '🥭', '✦', '✧'], confetti: ['🌸', '🥭', '🌺', '✨'] },
  { date: { m: 4, d: 14, days: 1 }, key: 'vishu', label: 'Vishu', emoji: '🌺', colors: ['#facc15', '#16a34a', '#eab308'], accent: '#fef08a', glow: 'rgba(250, 204, 21, 0.35)', sparks: ['🌺', '🪔', '✦', '✧'], confetti: ['🌺', '🪔', '💫', '✨'] },
  { date: { m: 11, d: 15, days: 4 }, key: 'chhath', label: 'Chhath Puja', emoji: '🌞', colors: ['#c2410c', '#f59e0b', '#78350f'], accent: '#fdba74', glow: 'rgba(194, 65, 12, 0.40)', sparks: ['🌞', '🌾', '✦', '🌊'], confetti: ['🌞', '🌊', '🌾', '✨'] },
  { date: { m: 3, d: 26, days: 1 }, key: 'ramnavami', label: 'Ram Navami', emoji: '🏹', colors: ['#dc2626', '#f59e0b', '#fde047'], accent: '#fde047', glow: 'rgba(220, 38, 38, 0.42)', sparks: ['🏹', '🏛️', '✦', '✧'], confetti: ['🏹', '🏛️', '🌸', '✨'] },
  { date: { m: 4, d: 2, days: 1 }, key: 'hanuman', label: 'Hanuman Jayanti', emoji: '🚩', colors: ['#b91c1c', '#f97316', '#fbbf24'], accent: '#fcd34d', glow: 'rgba(185, 28, 28, 0.40)', sparks: ['🚩', '⚡', '✦', '✧'], confetti: ['🚩', '⚡', '💫', '✨'] },
  { date: { m: 4, d: 2, days: 1 }, key: 'mahavir', label: 'Mahavir Jayanti', emoji: '🙏', colors: ['#065f46', '#0d9488', '#facc15'], accent: '#fef08a', glow: 'rgba(6, 95, 70, 0.40)', sparks: ['🙏', '🕊️', '✦', '✧'], confetti: ['🙏', '🕊️', '💫', '✨'] },
  { date: { m: 5, d: 1, days: 1 }, key: 'buddha', label: 'Buddha Purnima', emoji: '🌕', colors: ['#4338ca', '#6366f1', '#e5e7eb'], accent: '#c7d2fe', glow: 'rgba(67, 56, 202, 0.40)', sparks: ['🌕', '🪷', '✦', '✧'], confetti: ['🌕', '🪷', '💫', '✨'] },
  { date: { m: 8, d: 6, days: 1 }, key: 'teej', label: 'Hariyali Teej', emoji: '🦋', colors: ['#15803d', '#22c55e', '#f472b6'], accent: '#bbf7d0', glow: 'rgba(21, 128, 61, 0.38)', sparks: ['🦋', '🌿', '✦', '✧'], confetti: ['🦋', '🌿', '🌸', '✨'] },
  { date: { m: 11, d: 1, days: 1 }, key: 'karvachauth', label: 'Karva Chauth', emoji: '🌙', colors: ['#be123c', '#a21caf', '#f59e0b'], accent: '#fbcfe8', glow: 'rgba(190, 18, 60, 0.40)', sparks: ['🌙', '💍', '✦', '✧'], confetti: ['🌙', '💍', '💫', '✨'] },
  { date: { m: 11, d: 6, days: 1 }, key: 'dhanteras', label: 'Dhanteras', emoji: '💰', colors: ['#78350f', '#d97706', '#fbbf24'], accent: '#fde68a', glow: 'rgba(120, 53, 15, 0.42)', sparks: ['💰', '🪙', '✦', '✧'], confetti: ['💰', '🪙', '🪔', '✨'] },
  { date: { m: 11, d: 10, days: 1 }, key: 'bhaidooj', label: 'Bhai Dooj', emoji: '🪔', colors: ['#9d174d', '#db2777', '#f59e0b'], accent: '#fbcfe8', glow: 'rgba(157, 23, 77, 0.40)', sparks: ['🪔', '💝', '✦', '✧'], confetti: ['🪔', '💝', '🌸', '✨'] },
  { date: { m: 1, d: 26, days: 1 }, key: 'republic', label: 'Republic Day', emoji: '🇮🇳', colors: ['#1e40af', '#f8fafc', '#16a34a'], accent: '#93c5fd', glow: 'rgba(30, 64, 175, 0.35)', sparks: ['🇮🇳', '✦', '🎗️', '✧'], confetti: ['🇮🇳', '🎆', '✨', '🎉'] },
  { date: { m: 10, d: 2, days: 1 }, key: 'gandhi', label: 'Gandhi Jayanti', emoji: '🕊️', colors: ['#166534', '#f8fafc', '#f59e0b'], accent: '#d9f99d', glow: 'rgba(22, 101, 52, 0.35)', sparks: ['🕊️', '✦', '🧂', '✧'], confetti: ['🕊️', '🌸', '💫', '✨'] },
  { date: { m: 10, d: 11, days: 5 }, key: 'durgapuja', label: 'Durga Puja', emoji: '🌺', colors: ['#b91c1c', '#dc2626', '#facc15'], accent: '#fde68a', glow: 'rgba(185, 28, 28, 0.42)', sparks: ['🌺', '🥁', '✦', '✧'], confetti: ['🌺', '🪔', '💫', '✨'] },
  { date: { m: 1, d: 23, days: 1 }, key: 'basantpanchami', label: 'Basant Panchami', emoji: '🎼', colors: ['#ca8a04', '#eab308', '#facc15'], accent: '#fef08a', glow: 'rgba(202, 138, 4, 0.38)', sparks: ['🎼', '🌼', '✦', '✧'], confetti: ['🎼', '🌼', '🌸', '✨'] },
  { date: { m: 6, d: 21, days: 1 }, key: 'worldmusicday', label: 'World Music Day', emoji: '🎵', colors: ['#7c3aed', '#db2777', '#06b6d4'], accent: '#a5f3fc', glow: 'rgba(124, 58, 237, 0.40)', sparks: ['🎵', '🎶', '✦', '🎤'], confetti: ['🎵', '🎶', '🎤', '✨'] },
  { date: { m: 7, d: 15, days: 1 }, key: 'rathyatra', label: 'Rath Yatra', emoji: '🛕', colors: ['#c2410c', '#b91c1c', '#facc15'], accent: '#fdba74', glow: 'rgba(194, 65, 12, 0.40)', sparks: ['🛕', '🛞', '✦', '✧'], confetti: ['🛕', '🌸', '🥁', '✨'] },
  { date: { m: 2, d: 14, days: 1 }, key: 'valentine', label: "Valentine's Day", emoji: '💝', colors: ['#be123c', '#db2777', '#f472b6'], accent: '#fbcfe8', glow: 'rgba(190, 18, 60, 0.38)', sparks: ['💝', '❤️', '✦', '✧'], confetti: ['💝', '❤️', '🌹', '✨'] },
  { date: { m: 4, d: 5, days: 1 }, key: 'easter', label: 'Easter', emoji: '🐣', colors: ['#0d9488', '#22c55e', '#fde047'], accent: '#fef9c3', glow: 'rgba(13, 148, 136, 0.35)', sparks: ['🐣', '🥚', '✦', '✧'], confetti: ['🐣', '🥚', '🌷', '✨'] },
  { date: { m: 10, d: 31, days: 1 }, key: 'halloween', label: 'Halloween', emoji: '🎃', colors: ['#7c2d12', '#ea580c', '#4ade80'], accent: '#fdba74', glow: 'rgba(124, 45, 18, 0.45)', sparks: ['🎃', '👻', '✦', '🕷️'], confetti: ['🎃', '👻', '🕸️', '✨'] },
  { date: { m: 11, d: 14, days: 1 }, key: 'childrensday', label: "Children's Day", emoji: '🧸', colors: ['#0284c7', '#f59e0b', '#f472b6'], accent: '#bae6fd', glow: 'rgba(2, 132, 199, 0.35)', sparks: ['🧸', '🎈', '✦', '✧'], confetti: ['🧸', '🎈', '🍭', '✨'] },
  { date: { m: 4, d: 14, days: 1 }, key: 'ambedkar', label: 'Ambedkar Jayanti', emoji: '📘', colors: ['#1d4ed8', '#0891b2', '#f8fafc'], accent: '#93c5fd', glow: 'rgba(29, 78, 216, 0.35)', sparks: ['📘', '✦', '⚖️', '✧'], confetti: ['📘', '⚖️', '💙', '✨'] },
  { date: { m: 8, d: 17, days: 1 }, key: 'nowruz', label: 'Parsi New Year', emoji: '🌸', colors: ['#0f766e', '#d97706', '#fbbf24'], accent: '#fde68a', glow: 'rgba(15, 118, 110, 0.38)', sparks: ['🌸', '☀️', '✦', '✧'], confetti: ['🌸', '☀️', '💫', '✨'] },
  { date: { m: 10, d: 20, days: 1 }, key: 'dussehra', label: 'Dussehra', emoji: '🏹', colors: ['#b91c1c', '#ea580c', '#facc15'], accent: '#fde047', glow: 'rgba(185, 28, 28, 0.42)', sparks: ['🏹', '🔥', '✦', '⚡'], confetti: ['🏹', '🔥', '🎆', '✨'] },
  { date: { m: 8, d: 12, days: 1 }, key: 'nagpanchami', label: 'Nag Panchami', emoji: '🐍', colors: ['#166534', '#4d7c0f', '#facc15'], accent: '#fde68a', glow: 'rgba(22, 101, 52, 0.38)', sparks: ['🐍', '🥛', '✦', '✧'], confetti: ['🐍', '🥛', '🌾', '✨'] },
  { key: 'kumbh', label: 'Kumbh Mela', emoji: '🏺', colors: ['#c2410c', '#ea580c', '#facc15'], accent: '#fde68a', glow: 'rgba(194, 65, 12, 0.42)', sparks: ['🏺', '🌊', '✦', '🕉️'], confetti: ['🏺', '🌊', '🪷', '✨'] },
  { date: { m: 10, d: 10, days: 1 }, key: 'mahalaya', label: 'Mahalaya', emoji: '🪷', colors: ['#7f1d1d', '#9f1239', '#e7e5e4'], accent: '#fecdd3', glow: 'rgba(127, 29, 29, 0.38)', sparks: ['🪷', '🕯️', '✦', '✧'], confetti: ['🪷', '🕯️', '💫', '✨'] },
  { key: 'sawan', label: 'Sawan Somvar', emoji: '🍃', colors: ['#14532d', '#15803d', '#0ea5e9'], accent: '#bbf7d0', glow: 'rgba(20, 83, 45, 0.38)', sparks: ['🍃', '💧', '✦', '🕉️'], confetti: ['🍃', '💧', '🌱', '✨'] },
  { date: { m: 5, d: 24, days: 1 }, key: 'gangadussehra', label: 'Ganga Dussehra', emoji: '🌊', colors: ['#0369a1', '#0891b2', '#38bdf8'], accent: '#bae6fd', glow: 'rgba(3, 105, 161, 0.38)', sparks: ['🌊', '🪷', '✦', '🕊️'], confetti: ['🌊', '🪷', '💙', '✨'] },
  { date: { m: 2, d: 17, days: 2 }, key: 'lunarnewyear', label: 'Lunar New Year', emoji: '🐉', colors: ['#dc2626', '#ea580c', '#facc15'], accent: '#fde047', glow: 'rgba(220, 38, 38, 0.42)', sparks: ['🐉', '🧧', '✦', '🏮'], confetti: ['🐉', '🧧', '🏮', '✨'] },
  { date: { m: 4, d: 13, days: 3 }, key: 'songkran', label: 'Songkran', emoji: '💦', colors: ['#0891b2', '#22d3ee', '#fde047'], accent: '#a5f3fc', glow: 'rgba(8, 145, 178, 0.38)', sparks: ['💦', '🌊', '✦', '🌼'], confetti: ['💦', '🌊', '🌼', '✨'] },
  { date: { m: 11, d: 26, days: 1 }, key: 'thanksgiving', label: 'Thanksgiving', emoji: '🦃', colors: ['#78350f', '#b45309', '#ca8a04'], accent: '#fde68a', glow: 'rgba(120, 53, 15, 0.40)', sparks: ['🦃', '🍂', '✦', '🌽'], confetti: ['🦃', '🍂', '🌽', '✨'] },
  { date: { m: 3, d: 17, days: 1 }, key: 'stpatricks', label: "St. Patrick's Day", emoji: '☘️', colors: ['#14532d', '#16a34a', '#facc15'], accent: '#bbf7d0', glow: 'rgba(20, 83, 45, 0.38)', sparks: ['☘️', '🌈', '✦', '🎩'], confetti: ['☘️', '🌈', '🎩', '✨'] },
  { date: { m: 5, d: 10, days: 1 }, key: 'mothersday', label: "Mother's Day", emoji: '💐', colors: ['#be185d', '#ec4899', '#f9a8d4'], accent: '#fbcfe8', glow: 'rgba(190, 24, 93, 0.36)', sparks: ['💐', '❤️', '✦', '🌷'], confetti: ['💐', '❤️', '🌷', '✨'] },
  { date: { m: 6, d: 21, days: 1 }, key: 'fathersday', label: "Father's Day", emoji: '👔', colors: ['#1e3a8a', '#3b82f6', '#f59e0b'], accent: '#93c5fd', glow: 'rgba(30, 58, 138, 0.38)', sparks: ['👔', '💙', '✦', '🧢'], confetti: ['👔', '💙', '🧢', '✨'] },
  { date: { m: 3, d: 8, days: 1 }, key: 'womensday', label: "Women's Day", emoji: '💜', colors: ['#6d28d9', '#a21caf', '#f472b6'], accent: '#f5d0fe', glow: 'rgba(109, 40, 217, 0.38)', sparks: ['💜', '🌷', '✦', '✧'], confetti: ['💜', '🌷', '💫', '✨'] },
  { date: { m: 6, d: 21, days: 1 }, key: 'yogaday', label: 'Yoga Day', emoji: '🧘', colors: ['#15803d', '#0d9488', '#facc15'], accent: '#fef08a', glow: 'rgba(21, 128, 61, 0.36)', sparks: ['🧘', '🌤️', '✦', '🌿'], confetti: ['🧘', '🌿', '🌞', '✨'] },
  { date: { m: 9, d: 5, days: 1 }, key: 'teachersday', label: "Teachers' Day", emoji: '📚', colors: ['#7c2d12', '#c2410c', '#fbbf24'], accent: '#fde68a', glow: 'rgba(124, 45, 18, 0.36)', sparks: ['📚', '✏️', '✦', '🎓'], confetti: ['📚', '✏️', '🎓', '✨'] },
  { date: { m: 4, d: 22, days: 1 }, key: 'earthday', label: 'Earth Day', emoji: '🌍', colors: ['#166534', '#0d9488', '#38bdf8'], accent: '#bbf7d0', glow: 'rgba(22, 101, 52, 0.36)', sparks: ['🌍', '🌱', '✦', '♻️'], confetti: ['🌍', '🌱', '💚', '✨'] },
  { date: { m: 4, d: 14, days: 7 }, key: 'bihu', label: 'Bohag Bihu', emoji: '🎭', colors: ['#b91c1c', '#f59e0b', '#16a34a'], accent: '#fde68a', glow: 'rgba(185, 28, 28, 0.38)', sparks: ['🎭', '🌾', '✦', '🥁'], confetti: ['🎭', '🌾', '🥁', '✨'] },
  { date: { m: 4, d: 14, days: 1 }, key: 'puthandu', label: 'Tamil New Year', emoji: '🥭', colors: ['#b91c1c', '#ea580c', '#fbbf24'], accent: '#fef08a', glow: 'rgba(185, 28, 28, 0.36)', sparks: ['🥭', '🌺', '✦', '🪔'], confetti: ['🥭', '🌺', '🪔', '✨'] },
  { date: { m: 11, d: 9, days: 1 }, key: 'gujaratinewyear', label: 'Bestu Varas', emoji: '🪔', colors: ['#86198f', '#db2777', '#fbbf24'], accent: '#fde68a', glow: 'rgba(134, 25, 143, 0.38)', sparks: ['🪔', '✨', '📖', '✧'], confetti: ['🪔', '✨', '🍬', '🎉'] },
  { date: { m: 10, d: 24, days: 1 }, key: 'valmiki', label: 'Valmiki Jayanti', emoji: '📜', colors: ['#4c1d95', '#b45309', '#fbbf24'], accent: '#fde68a', glow: 'rgba(76, 29, 149, 0.36)', sparks: ['📜', '🕊️', '✦', '✧'], confetti: ['📜', '🕊️', '💫', '✨'] },
  { date: { m: 11, d: 9, days: 1 }, key: 'govardhan', label: 'Govardhan Puja', emoji: '🐄', colors: ['#166534', '#65a30d', '#f59e0b'], accent: '#fde68a', glow: 'rgba(22, 101, 52, 0.38)', sparks: ['🐄', '🌾', '✦', '🪔'], confetti: ['🐄', '🌾', '🪔', '✨'] },
  { date: { m: 11, d: 23, days: 1 }, key: 'devdeepawali', label: 'Dev Deepawali', emoji: '🪔', colors: ['#5b21b6', '#8b5cf6', '#fde047'], accent: '#fde68a', glow: 'rgba(91, 33, 182, 0.40)', sparks: ['🪔', '🌊', '✦', '🕯️'], confetti: ['🪔', '🕯️', '✨', '🌊'] },
  { date: { m: 4, d: 19, days: 1 }, key: 'akshayatritiya', label: 'Akshaya Tritiya', emoji: '🪙', colors: ['#a16207', '#eab308', '#fef08a'], accent: '#fef9c3', glow: 'rgba(161, 98, 7, 0.38)', sparks: ['🪙', '✦', '🌞', '✧'], confetti: ['🪙', '🌞', '💫', '✨'] },
  { date: { m: 7, d: 29, days: 1 }, key: 'gurupurnima', label: 'Guru Purnima', emoji: '📖', colors: ['#0f766e', '#14b8a6', '#fbbf24'], accent: '#fde68a', glow: 'rgba(15, 118, 110, 0.38)', sparks: ['📖', '🌕', '✦', '🌻'], confetti: ['📖', '🌕', '🌻', '✨'] },
  { date: { m: 2, d: 18, days: 1 }, key: 'ramadan', label: 'Ramadan Kareem', emoji: '🌙', colors: ['#365314', '#65a30d', '#facc15'], accent: '#fef08a', glow: 'rgba(54, 83, 20, 0.40)', sparks: ['🌙', '⭐', '✦', '🕌'], confetti: ['🌙', '⭐', '🕌', '✨'] },
  { date: { m: 10, d: 27, days: 1 }, key: 'ahoiashtami', label: 'Ahoi Ashtami', emoji: '🌟', colors: ['#0369a1', '#38bdf8', '#f472b6'], accent: '#bae6fd', glow: 'rgba(3, 105, 161, 0.36)', sparks: ['🌟', '🌙', '✦', '🥣'], confetti: ['🌟', '🌙', '💫', '✨'] },
  // ---- ALL DAYS CALENDAR — world/national days (approx dates) ----
  { date: { m: 1, d: 12, days: 1 }, key: 'youthday', label: 'National Youth Day', emoji: '🚀', colors: ['#c2410c', '#f97316', '#fbbf24'], accent: '#ffedd5', glow: 'rgba(194, 65, 12, 0.36)', sparks: ['🚀', '✦', '🎯', '✧'], confetti: ['🚀', '🎯', '💫', '✨'] },
  { date: { m: 2, d: 13, days: 1 }, key: 'radioday', label: 'World Radio Day', emoji: '📻', colors: ['#7f1d1d', '#dc2626', '#fdba74'], accent: '#fed7aa', glow: 'rgba(127, 29, 29, 0.38)', sparks: ['📻', '🎵', '✦', '✧'], confetti: ['📻', '🎵', '🎶', '✨'] },
  { date: { m: 2, d: 19, days: 1 }, key: 'shivajijayanti', label: 'Shivaji Jayanti', emoji: '🏰', colors: ['#b91c1c', '#f59e0b', '#fbbf24'], accent: '#fde68a', glow: 'rgba(185, 28, 28, 0.38)', sparks: ['🏰', '⚔️', '✦', '🚩'], confetti: ['🏰', '⚔️', '🚩', '✨'] },
  { date: { m: 2, d: 28, days: 1 }, key: 'scienceday', label: 'National Science Day', emoji: '🔬', colors: ['#1e40af', '#0ea5e9', '#a5f3fc'], accent: '#e0f2fe', glow: 'rgba(30, 64, 175, 0.36)', sparks: ['🔬', '🧪', '✦', '✧'], confetti: ['🔬', '🧪', '💡', '✨'] },
  { date: { m: 3, d: 3, days: 1 }, key: 'wildlifeday', label: 'World Wildlife Day', emoji: '🐅', colors: ['#14532d', '#84cc16', '#dc2626'], accent: '#d9f99d', glow: 'rgba(20, 83, 45, 0.38)', sparks: ['🐅', '🌿', '✦', '🐾'], confetti: ['🐅', '🌿', '🐾', '✨'] },
  { date: { m: 3, d: 21, days: 1 }, key: 'poetryday', label: 'World Poetry Day', emoji: '🖋️', colors: ['#581c87', '#7e22ce', '#fb7185'], accent: '#f5d0fe', glow: 'rgba(88, 28, 135, 0.36)', sparks: ['🖋️', '📜', '✦', '✧'], confetti: ['🖋️', '📜', '💫', '✨'] },
  { date: { m: 3, d: 22, days: 1 }, key: 'waterday', label: 'World Water Day', emoji: '💧', colors: ['#0c4a6e', '#0284c7', '#67e8f9'], accent: '#cffafe', glow: 'rgba(12, 74, 110, 0.36)', sparks: ['💧', '🌊', '✦', '✧'], confetti: ['💧', '🌊', '💙', '✨'] },
  { date: { m: 3, d: 27, days: 1 }, key: 'theatreday', label: 'World Theatre Day', emoji: '🎭', colors: ['#831843', '#db2777', '#22d3ee'], accent: '#fbcfe8', glow: 'rgba(131, 24, 67, 0.36)', sparks: ['🎭', '🎬', '✦', '✧'], confetti: ['🎭', '🎬', '🌟', '✨'] },
  { date: { m: 4, d: 5, days: 1 }, key: 'maritimeday', label: 'National Maritime Day', emoji: '⚓', colors: ['#0c4a6e', '#0369a1', '#f59e0b'], accent: '#bae6fd', glow: 'rgba(12, 74, 110, 0.36)', sparks: ['⚓', '🌊', '✦', '🚢'], confetti: ['⚓', '🚢', '🌊', '✨'] },
  { date: { m: 4, d: 7, days: 1 }, key: 'healthday', label: 'World Health Day', emoji: '💚', colors: ['#15803d', '#4ade80', '#84cc16'], accent: '#dcfce7', glow: 'rgba(21, 128, 61, 0.36)', sparks: ['💚', '🌿', '✦', '🩺'], confetti: ['💚', '🌿', '🍎', '✨'] },
  { date: { m: 4, d: 18, days: 1 }, key: 'heritageday', label: 'World Heritage Day', emoji: '🏛️', colors: ['#7c2d12', '#b45309', '#e7e5e4'], accent: '#fde68a', glow: 'rgba(124, 45, 18, 0.36)', sparks: ['🏛️', '🗿', '✦', '✧'], confetti: ['🏛️', '🗿', '💫', '✨'] },
  { date: { m: 4, d: 29, days: 1 }, key: 'danceday', label: 'International Dance Day', emoji: '💃', colors: ['#9d174d', '#ec4899', '#fde047'], accent: '#fbcfe8', glow: 'rgba(157, 23, 77, 0.36)', sparks: ['💃', '🕺', '✦', '🎵'], confetti: ['💃', '🕺', '🎵', '✨'] },
  { date: { m: 4, d: 30, days: 1 }, key: 'phalkejayanti', label: 'Dadasaheb Phalke Jayanti', emoji: '🎬', colors: ['#450a0a', '#7f1d1d', '#fbbf24'], accent: '#fecaca', glow: 'rgba(69, 10, 10, 0.36)', sparks: ['🎬', '🎥', '✦', '🎞️'], confetti: ['🎬', '🎥', '🎞️', '✨'] },
  { date: { m: 5, d: 1, days: 1 }, key: 'maharashtraday', label: 'Maharashtra Day', emoji: '🏵️', colors: ['#b91c1c', '#f59e0b', '#22c55e'], accent: '#fde68a', glow: 'rgba(185, 28, 28, 0.36)', sparks: ['🏵️', '🚩', '✦', '✧'], confetti: ['🏵️', '🚩', '💫', '✨'] },
  { date: { m: 5, d: 11, days: 1 }, key: 'techday', label: 'National Technology Day', emoji: '💡', colors: ['#312e81', '#6366f1', '#f0abfc'], accent: '#e0e7ff', glow: 'rgba(49, 46, 129, 0.36)', sparks: ['💡', '⚙️', '✦', '⚡'], confetti: ['💡', '⚙️', '⚡', '✨'] },
  { date: { m: 6, d: 5, days: 1 }, key: 'envday', label: 'World Environment Day', emoji: '🌱', colors: ['#065f46', '#10b981', '#fde047'], accent: '#d1fae5', glow: 'rgba(6, 95, 70, 0.36)', sparks: ['🌱', '🌍', '✦', '🌿'], confetti: ['🌱', '🌍', '🌿', '✨'] },
  { date: { m: 6, d: 8, days: 1 }, key: 'oceansday', label: 'World Oceans Day', emoji: '🐬', colors: ['#0e7490', '#06b6d4', '#f0f9ff'], accent: '#cffafe', glow: 'rgba(14, 116, 144, 0.36)', sparks: ['🐬', '🌊', '✦', '🐚'], confetti: ['🐬', '🌊', '🐚', '✨'] },
  { date: { m: 6, d: 9, days: 1 }, key: 'vatapurnima', label: 'Vat Purnima', emoji: '🌳', colors: ['#166534', '#0d9488', '#f59e0b'], accent: '#d9f99d', glow: 'rgba(22, 101, 52, 0.36)', sparks: ['🌳', '🪢', '✦', '🌙'], confetti: ['🌳', '🪢', '🌙', '✨'] },
  { date: { m: 7, d: 1, days: 1 }, key: 'doctorsday', label: "National Doctors' Day", emoji: '🩺', colors: ['#be123c', '#f43f5e', '#fbbf24'], accent: '#fecdd3', glow: 'rgba(190, 18, 60, 0.36)', sparks: ['🩺', '❤️', '✦', '✧'], confetti: ['🩺', '❤️', '💫', '✨'] },
  { date: { m: 7, d: 17, days: 1 }, key: 'emojiday', label: 'World Emoji Day', emoji: '😄', colors: ['#f59e0b', '#fbbf24', '#a855f7'], accent: '#fde68a', glow: 'rgba(245, 158, 11, 0.36)', sparks: ['😄', '🎉', '✦', '✧'], confetti: ['😄', '🎉', '💫', '✨'] },
  { date: { m: 8, d: 2, days: 1 }, key: 'friendshipday', label: 'Friendship Day', emoji: '🤝', colors: ['#0369a1', '#14b8a6', '#fb7185'], accent: '#ccfbf1', glow: 'rgba(3, 105, 161, 0.36)', sparks: ['🤝', '💛', '✦', '✧'], confetti: ['🤝', '💛', '🌸', '✨'] },
  { date: { m: 8, d: 19, days: 1 }, key: 'photoday', label: 'World Photography Day', emoji: '📸', colors: ['#0f172a', '#475569', '#38bdf8'], accent: '#e0f2fe', glow: 'rgba(15, 23, 42, 0.40)', sparks: ['📸', '🌄', '✦', '✧'], confetti: ['📸', '🌄', '💫', '✨'] },
  { date: { m: 8, d: 29, days: 1 }, key: 'sportsday', label: 'National Sports Day', emoji: '🏅', colors: ['#c2410c', '#f59e0b', '#16a34a'], accent: '#fde68a', glow: 'rgba(194, 65, 12, 0.36)', sparks: ['🏅', '🏏', '✦', '🥇'], confetti: ['🏅', '🏏', '🥇', '✨'] },
  { date: { m: 9, d: 8, days: 1 }, key: 'literacyday', label: 'International Literacy Day', emoji: '📖', colors: ['#4c1d95', '#7c3aed', '#f472b6'], accent: '#ede9fe', glow: 'rgba(76, 29, 149, 0.36)', sparks: ['📖', '✏️', '✦', '✧'], confetti: ['📖', '✏️', '💫', '✨'] },
  { date: { m: 9, d: 15, days: 1 }, key: 'engineersday', label: "Engineers' Day", emoji: '⚙️', colors: ['#374151', '#6b7280', '#fbbf24'], accent: '#f3f4f6', glow: 'rgba(55, 65, 81, 0.40)', sparks: ['⚙️', '🔧', '✦', '📐'], confetti: ['⚙️', '🔧', '📐', '✨'] },
  { date: { m: 9, d: 21, days: 1 }, key: 'peaceday', label: 'World Peace Day', emoji: '🕊️', colors: ['#1d4ed8', '#60a5fa', '#e0f2fe'], accent: '#dbeafe', glow: 'rgba(29, 78, 216, 0.36)', sparks: ['🕊️', '🌍', '✦', '✧'], confetti: ['🕊️', '🌍', '💫', '✨'] },
  { date: { m: 9, d: 24, days: 1 }, key: 'anantchaturdashi', label: 'Anant Chaturdashi', emoji: '🔔', colors: ['#1e1b4b', '#4338ca', '#fbbf24'], accent: '#e0e7ff', glow: 'rgba(30, 27, 75, 0.40)', sparks: ['🔔', '🌊', '✦', '🕉️'], confetti: ['🔔', '🌊', '🪷', '✨'] },
  { date: { m: 9, d: 27, days: 1 }, key: 'tourismday', label: 'World Tourism Day', emoji: '🧳', colors: ['#0d9488', '#f59e0b', '#fde68a'], accent: '#ccfbf1', glow: 'rgba(13, 148, 136, 0.36)', sparks: ['🧳', '🗺️', '✦', '✈️'], confetti: ['🧳', '🗺️', '✈️', '✨'] },
  { date: { m: 10, d: 8, days: 1 }, key: 'airforceday', label: 'Indian Air Force Day', emoji: '✈️', colors: ['#1e3a8a', '#3b82f6', '#e5e7eb'], accent: '#dbeafe', glow: 'rgba(30, 58, 138, 0.38)', sparks: ['✈️', '🇮🇳', '✦', '🎖️'], confetti: ['✈️', '🇮🇳', '🎖️', '✨'] },
  { date: { m: 10, d: 16, days: 1 }, key: 'foodday', label: 'World Food Day', emoji: '🍲', colors: ['#9a3412', '#ea580c', '#facc15'], accent: '#fde68a', glow: 'rgba(154, 52, 18, 0.36)', sparks: ['🍲', '🌾', '✦', '🍛'], confetti: ['🍲', '🍛', '🌾', '✨'] },
  { date: { m: 10, d: 24, days: 1 }, key: 'unday', label: 'United Nations Day', emoji: '🌐', colors: ['#1d4ed8', '#3b82f6', '#86efac'], accent: '#dbeafe', glow: 'rgba(29, 78, 216, 0.34)', sparks: ['🌐', '🕊️', '✦', '🤝'], confetti: ['🌐', '🕊️', '🤝', '✨'] },
  { date: { m: 11, d: 11, days: 1 }, key: 'educationday', label: 'National Education Day', emoji: '🎓', colors: ['#312e81', '#818cf8', '#fde047'], accent: '#e0e7ff', glow: 'rgba(49, 46, 129, 0.36)', sparks: ['🎓', '📚', '✦', '✧'], confetti: ['🎓', '📚', '💫', '✨'] },
  { date: { m: 11, d: 21, days: 1 }, key: 'tvday', label: 'World Television Day', emoji: '📺', colors: ['#111827', '#4b5563', '#22d3ee'], accent: '#e2e8f0', glow: 'rgba(17, 24, 39, 0.40)', sparks: ['📺', '🎬', '✦', '✧'], confetti: ['📺', '🎬', '💫', '✨'] },
  { date: { m: 12, d: 1, days: 1 }, key: 'aidsday', label: 'World AIDS Day', emoji: '🎗️', colors: ['#9f1239', '#e11d48', '#86198f'], accent: '#fecdd3', glow: 'rgba(159, 18, 57, 0.36)', sparks: ['🎗️', '❤️', '✦', '✧'], confetti: ['🎗️', '❤️', '💫', '✨'] },
  { date: { m: 12, d: 10, days: 1 }, key: 'humanrightsday', label: 'Human Rights Day', emoji: '⚖️', colors: ['#0f766e', '#f8fafc', '#f59e0b'], accent: '#ccfbf1', glow: 'rgba(15, 118, 110, 0.36)', sparks: ['⚖️', '🕊️', '✦', '✧'], confetti: ['⚖️', '🕊️', '💫', '✨'] },
  { date: { m: 12, d: 14, days: 1 }, key: 'energyday', label: 'Energy Conservation Day', emoji: '🔋', colors: ['#78350f', '#ca8a04', '#65a30d'], accent: '#fef08a', glow: 'rgba(120, 53, 15, 0.36)', sparks: ['🔋', '⚡', '✦', '🌱'], confetti: ['🔋', '⚡', '🌱', '✨'] },
  { date: { m: 9, d: 25, days: 1 }, key: 'worldpharmacistday', label: 'World Pharmacist Day', emoji: '💊', colors: ['#0e7490', '#0d9488', '#4ade80'], accent: '#99f6e4', glow: 'rgba(13, 148, 136, 0.40)', sparks: ['💊', '⚕️', '✦', '🧪'], confetti: ['💊', '⚕️', '🩺', '✨'] },
  { date: { m: 9, d: 14, days: 1 }, key: 'hindidiwas', label: 'Hindi Diwas', emoji: '📜', colors: ['#7f1d1d', '#b91c1c', '#f59e0b'], accent: '#fde68a', glow: 'rgba(127, 29, 29, 0.38)', sparks: ['📜', '🪔', '✦', '🇮🇳'], confetti: ['📜', '🪔', '📚', '✨'] },
  { date: { m: 9, d: 29, days: 1 }, key: 'worldheartday', label: 'World Heart Day', emoji: '❤️', colors: ['#9f1239', '#e11d48', '#fb7185'], accent: '#fecdd3', glow: 'rgba(225, 29, 72, 0.40)', sparks: ['❤️', '💖', '✦', '🫀'], confetti: ['❤️', '💖', '💫', '✨'] },
  { date: { m: 10, d: 1, days: 1 }, key: 'coffeeday', label: 'International Coffee Day', emoji: '☕', colors: ['#78350f', '#92400e', '#d4a373'], accent: '#fde68a', glow: 'rgba(120, 53, 15, 0.40)', sparks: ['☕', '✦', '🫘', '✧'], confetti: ['☕', '🫘', '🥐', '✨'] },
  { date: { m: 10, d: 4, days: 1 }, key: 'animalday', label: 'World Animal Day', emoji: '🐾', colors: ['#166534', '#65a30d', '#facc15'], accent: '#d9f99d', glow: 'rgba(22, 101, 52, 0.38)', sparks: ['🐾', '🐕', '🐈', '✦'], confetti: ['🐾', '🐘', '🦁', '✨'] },
  { date: { m: 10, d: 9, days: 1 }, key: 'sightday', label: 'World Sight Day', emoji: '👁️', colors: ['#1e3a8a', '#2563eb', '#38bdf8'], accent: '#bfdbfe', glow: 'rgba(37, 99, 235, 0.38)', sparks: ['👁️', '👓', '✦', '✧'], confetti: ['👁️', '👓', '💫', '✨'] },
  { date: { m: 10, d: 11, days: 1 }, key: 'girlchildday', label: 'International Girl Child Day', emoji: '👧', colors: ['#9d174d', '#db2777', '#f9a8d4'], accent: '#fbcfe8', glow: 'rgba(219, 39, 119, 0.40)', sparks: ['👧', '🎀', '✦', '✧'], confetti: ['👧', '🎀', '💜', '✨'] },
  { date: { m: 12, d: 5, days: 1 }, key: 'soilday', label: 'World Soil Day', emoji: '🌱', colors: ['#3f6212', '#4d7c0f', '#a3e635'], accent: '#d9f99d', glow: 'rgba(77, 124, 15, 0.38)', sparks: ['🌱', '🌍', '✦', '🌿'], confetti: ['🌱', '🌿', '🌍', '✨'] },
  { date: { m: 5, d: 4, days: 1 }, key: 'laughterday', label: 'World Laughter Day', emoji: '😂', colors: ['#c2410c', '#f97316', '#fde047'], accent: '#fef08a', glow: 'rgba(249, 115, 22, 0.40)', sparks: ['😂', '🤣', '✦', '🎈'], confetti: ['😂', '🤣', '🎈', '✨'] },
  { date: { m: 8, d: 23, days: 1 }, key: 'spaceday', label: 'National Space Day', emoji: '🚀', colors: ['#1e1b4b', '#4338ca', '#818cf8'], accent: '#c7d2fe', glow: 'rgba(67, 56, 202, 0.42)', sparks: ['🚀', '🛰️', '🌙', '✦'], confetti: ['🚀', '🛰️', '🌌', '✨'] },
  // ---- v3 UPGRADE: naye festivals + national days ----
  { date: { m: 8, d: 27, days: 1 }, key: 'hartalika', label: 'Hartalika Teej', emoji: '🦚', colors: ['#166534', '#0d9488', '#f472b6'], accent: '#bbf7d0', glow: 'rgba(22, 101, 52, 0.38)', sparks: ['🦚', '🌿', '✦', '🌙'], confetti: ['🦚', '🌿', '🌸', '✨'] },
  { date: { m: 10, d: 4, days: 1 }, key: 'kojagiri', label: 'Kojagiri Purnima', emoji: '🌕', colors: ['#6d28d9', '#a21caf', '#fbbf24'], accent: '#fde68a', glow: 'rgba(109, 40, 217, 0.40)', sparks: ['🌕', '🥛', '✦', '🌙'], confetti: ['🌕', '🌙', '🪔', '✨'] },
  { date: { m: 11, d: 12, days: 1 }, key: 'tulsi', label: 'Tulsi Vivah', emoji: '🌿', colors: ['#15803d', '#eab308', '#f97316'], accent: '#fef08a', glow: 'rgba(21, 128, 61, 0.38)', sparks: ['🌿', '🪔', '✦', '🌺'], confetti: ['🌿', '🌺', '🪔', '✨'] },
  { date: { m: 12, d: 9, days: 1 }, key: 'gitajayanti', label: 'Gita Jayanti', emoji: '📖', colors: ['#7c2d12', '#b45309', '#fbbf24'], accent: '#fde68a', glow: 'rgba(124, 45, 18, 0.38)', sparks: ['📖', '🪔', '✦', '🛕'], confetti: ['📖', '🪔', '🌺', '✨'] },
  { date: { m: 7, d: 26, days: 1 }, key: 'kargil', label: 'Kargil Vijay Diwas', emoji: '🎖️', colors: ['#065f46', '#0d9488', '#f8fafc'], accent: '#99f6e4', glow: 'rgba(6, 95, 70, 0.38)', sparks: ['🎖️', '🇮🇳', '✦', '🌿'], confetti: ['🎖️', '🇮🇳', '💚', '✨'] },
  { date: { m: 1, d: 15, days: 1 }, key: 'armyday', label: 'Indian Army Day', emoji: '🪖', colors: ['#374151', '#1e3a8a', '#f8fafc'], accent: '#93c5fd', glow: 'rgba(30, 58, 138, 0.40)', sparks: ['🪖', '🇮🇳', '✦', '⚔️'], confetti: ['🪖', '🇮🇳', '💫', '✨'] },
  { date: { m: 12, d: 4, days: 1 }, key: 'navyday', label: 'Indian Navy Day', emoji: '⚓', colors: ['#0c4a6e', '#0369a1', '#f8fafc'], accent: '#bae6fd', glow: 'rgba(12, 74, 110, 0.40)', sparks: ['⚓', '🌊', '✦', '🇮🇳'], confetti: ['⚓', '🌊', '🇮🇳', '✨'] },
  { date: { m: 4, d: 30, days: 1 }, key: 'jazzday', label: 'International Jazz Day', emoji: '🎷', colors: ['#312e81', '#4338ca', '#f59e0b'], accent: '#c7d2fe', glow: 'rgba(49, 46, 129, 0.38)', sparks: ['🎷', '🎺', '✦', '🎵'], confetti: ['🎷', '🎺', '🎵', '✨'] },
  { date: { m: 4, d: 15, days: 1 }, key: 'boishakh', label: 'Pohela Boishakh', emoji: '🎏', colors: ['#dc2626', '#f97316', '#facc15'], accent: '#fef08a', glow: 'rgba(220, 38, 38, 0.38)', sparks: ['🎏', '🌸', '✦', '🥭'], confetti: ['🎏', '🌸', '🎨', '✨'] },
  { date: { m: 1, d: 25, days: 1 }, key: 'votersday', label: 'National Voters Day', emoji: '🗳️', colors: ['#1d4ed8', '#0891b2', '#f59e0b'], accent: '#93c5fd', glow: 'rgba(29, 78, 216, 0.36)', sparks: ['🗳️', '🇮🇳', '✦', '✅'], confetti: ['🗳️', '🇮🇳', '✅', '✨'] },
  { date: { m: 3, d: 30, days: 1 }, key: 'rajasthandiwas', label: 'Rajasthan Diwas', emoji: '🕌', colors: ['#c2410c', '#dc2626', '#fbbf24'], accent: '#fde68a', glow: 'rgba(194, 65, 12, 0.40)', sparks: ['🕌', '🪔', '✦', '🐪'], confetti: ['🕌', '🪔', '🐪', '✨'] },
  { date: { m: 3, d: 22, days: 1 }, key: 'bihardiwas', label: 'Bihar Diwas', emoji: '🌞', colors: ['#b45309', '#eab308', '#16a34a'], accent: '#fde68a', glow: 'rgba(180, 83, 9, 0.36)', sparks: ['🌞', '🌺', '✦', '🏛️'], confetti: ['🌞', '🌺', '🏛️', '✨'] },
  // ---- v4 UPGRADE: aur naye festivals + national days ----
  { date: { m: 1, d: 3, days: 1 }, key: 'savitribai', label: 'Savitribai Phule Jayanti', emoji: '📚', colors: ['#5b21b6', '#9333ea', '#fbbf24'], accent: '#fde68a', glow: 'rgba(147, 51, 234, 0.36)', sparks: ['📚', '✏️', '✦', '👧'], confetti: ['📚', '✏️', '💫', '✨'] },
  { date: { m: 1, d: 23, days: 1 }, key: 'netaji', label: 'Netaji Jayanti', emoji: '🎖️', colors: ['#7f1d1d', '#991b1b', '#facc15'], accent: '#fef08a', glow: 'rgba(153, 27, 27, 0.38)', sparks: ['🎖️', '🇮🇳', '✦', '🪖'], confetti: ['🎖️', '🇮🇳', '🪖', '✨'] },
  { date: { m: 2, d: 25, days: 1 }, key: 'shabebarat', label: 'Shab-e-Barat', emoji: '🌙', colors: ['#172554', '#1e3a8a', '#38bdf8'], accent: '#bae6fd', glow: 'rgba(56, 189, 248, 0.34)', sparks: ['🌙', '⭐', '✦', '🕌'], confetti: ['🌙', '⭐', '🕌', '✨'] },
  { date: { m: 3, d: 13, days: 1 }, key: 'holikadahan', label: 'Holika Dahan', emoji: '🔥', colors: ['#7c2d12', '#b45309', '#f87171'], accent: '#fed7aa', glow: 'rgba(180, 83, 9, 0.42)', sparks: ['🔥', '🌾', '✦', '🪵'], confetti: ['🔥', '🌾', '🪵', '✨'] },
  { date: { m: 3, d: 26, days: 1 }, key: 'chaitranavratri', label: 'Chaitra Navratri', emoji: '🌸', colors: ['#e11d48', '#fb7185', '#fbbf24'], accent: '#ffe4e6', glow: 'rgba(225, 29, 72, 0.36)', sparks: ['🌸', '🌺', '✦', '🥁'], confetti: ['🌸', '🌺', '🥁', '✨'] },
  { date: { m: 5, d: 2, days: 1 }, key: 'parshuram', label: 'Parshuram Jayanti', emoji: '⚔️', colors: ['#312e81', '#4f46e5', '#fb923c'], accent: '#e0e7ff', glow: 'rgba(79, 70, 229, 0.38)', sparks: ['⚔️', '🏹', '✦', '🔱'], confetti: ['⚔️', '🏹', '🔱', '✨'] },
  { date: { m: 5, d: 9, days: 1 }, key: 'rabindra', label: 'Rabindra Jayanti', emoji: '🎭', colors: ['#155e75', '#0891b2', '#fde047'], accent: '#cffafe', glow: 'rgba(8, 145, 178, 0.36)', sparks: ['🎭', '🖋️', '✦', '🎶'], confetti: ['🎭', '🖋️', '🎶', '✨'] },
  { date: { m: 5, d: 27, days: 1 }, key: 'bakrid', label: 'Bakrid Eid', emoji: '🐐', colors: ['#14532d', '#166534', '#d4d4d8'], accent: '#bbf7d0', glow: 'rgba(22, 101, 52, 0.38)', sparks: ['🐐', '🌙', '✦', '🕌'], confetti: ['🐐', '🌙', '🕌', '✨'] },
  { date: { m: 6, d: 2, days: 1 }, key: 'kabir', label: 'Sant Kabir Jayanti', emoji: '🪷', colors: ['#713f12', '#a16207', '#34d399'], accent: '#fef3c7', glow: 'rgba(161, 98, 7, 0.36)', sparks: ['🪷', '🕉️', '✦', '📜'], confetti: ['🪷', '📜', '💫', '✨'] },
  { date: { m: 6, d: 25, days: 1 }, key: 'muharram', label: 'Muharram', emoji: '🕌', colors: ['#1c1917', '#44403c', '#a8a29e'], accent: '#e7e5e4', glow: 'rgba(68, 64, 60, 0.44)', sparks: ['🕌', '🌙', '✦', '🕯️'], confetti: ['🕌', '🌙', '🕯️', '✨'] },
  { date: { m: 7, d: 6, days: 1 }, key: 'ashadhi', label: 'Ashadhi Ekadashi', emoji: '🛕', colors: ['#831843', '#be185d', '#fbbf24'], accent: '#fbcfe8', glow: 'rgba(190, 24, 93, 0.36)', sparks: ['🛕', '🚩', '✦', '🥁'], confetti: ['🛕', '🚩', '🥁', '✨'] },
  { date: { m: 8, d: 26, days: 1 }, key: 'miladunnabi', label: 'Eid-e-Milad', emoji: '🌟', colors: ['#064e3b', '#059669', '#fef08a'], accent: '#fef9c3', glow: 'rgba(5, 150, 105, 0.36)', sparks: ['🌟', '🌙', '✦', '🕌'], confetti: ['🌟', '🌙', '🕌', '✨'] },
  { date: { m: 9, d: 28, days: 1 }, key: 'bhagatsingh', label: 'Shaheed Bhagat Singh Jayanti', emoji: '🔴', colors: ['#450a0a', '#b91c1c', '#f5f5f4'], accent: '#fecaca', glow: 'rgba(185, 28, 28, 0.40)', sparks: ['🔴', '🇮🇳', '✦', '⚔️'], confetti: ['🔴', '🇮🇳', '⚔️', '✨'] },
  { date: { m: 10, d: 10, days: 1 }, key: 'mahanavami', label: 'Maha Navami', emoji: '🌺', colors: ['#7c1d6f', '#a21caf', '#fb7185'], accent: '#fbcfe8', glow: 'rgba(162, 28, 175, 0.40)', sparks: ['🌺', '🥁', '✦', '🚩'], confetti: ['🌺', '🥁', '🚩', '✨'] },
  { date: { m: 10, d: 31, days: 1 }, key: 'unityday', label: 'National Unity Day', emoji: '🏛️', colors: ['#1f2937', '#dc2626', '#84cc16'], accent: '#fde68a', glow: 'rgba(220, 38, 38, 0.36)', sparks: ['🏛️', '🤝', '✦', '🇮🇳'], confetti: ['🏛️', '🤝', '🇮🇳', '✨'] },
  { date: { m: 11, d: 1, days: 1 }, key: 'ayurvedaday', label: 'Ayurveda Day', emoji: '🌿', colors: ['#134e4a', '#0f766e', '#4ade80'], accent: '#bbf7d0', glow: 'rgba(15, 118, 110, 0.38)', sparks: ['🌿', '🍃', '✦', '🧑‍⚕️'], confetti: ['🌿', '🍃', '💚', '✨'] },
  { date: { m: 11, d: 26, days: 1 }, key: 'constitutionday', label: 'Constitution Day', emoji: '📜', colors: ['#0c4a6e', '#1e40af', '#fbbf24'], accent: '#bfdbfe', glow: 'rgba(30, 64, 175, 0.38)', sparks: ['📜', '⚖️', '✦', '🇮🇳'], confetti: ['📜', '⚖️', '🇮🇳', '✨'] },
  { date: { m: 12, d: 7, days: 1 }, key: 'flagday', label: 'Armed Forces Flag Day', emoji: '🎗️', colors: ['#171717', '#dc2626', '#facc15'], accent: '#fef08a', glow: 'rgba(220, 38, 38, 0.36)', sparks: ['🎗️', '🪖', '✦', '🇮🇳'], confetti: ['🎗️', '🪖', '🇮🇳', '✨'] },
  { date: { m: 12, d: 22, days: 1 }, key: 'mathday', label: 'National Mathematics Day', emoji: '🧮', colors: ['#1e1b4b', '#3730a3', '#22d3ee'], accent: '#c7d2fe', glow: 'rgba(55, 48, 163, 0.40)', sparks: ['🧮', '➗', '✦', '📐'], confetti: ['🧮', '➗', '📐', '✨'] },
  { date: { m: 12, d: 23, days: 1 }, key: 'kisandiwas', label: 'Kisan Diwas', emoji: '🌾', colors: ['#3f6212', '#65a30d', '#fde047'], accent: '#ecfccb', glow: 'rgba(101, 163, 13, 0.36)', sparks: ['🌾', '🚜', '✦', '🌻'], confetti: ['🌾', '🚜', '🌻', '✨'] },
  // ---- v5 UPGRADE: 15 naye themes ----
  { date: { m: 6, d: 26, days: 1 }, key: 'beatlesday', label: 'Global Beatles Day', emoji: '🎸', colors: ['#431407', '#9a3412', '#f59e0b'], accent: '#fde68a', glow: 'rgba(67, 20, 7, 0.38)', sparks: ['🎸', '🎵', '✦', '🎶'], confetti: ['🎸', '🎵', '🎶', '✨'] },
  { date: { m: 9, d: 30, days: 1 }, key: 'podcastday', label: 'International Podcast Day', emoji: '🎙️', colors: ['#1e3a8a', '#6366f1', '#f472b6'], accent: '#c7d2fe', glow: 'rgba(30, 58, 138, 0.38)', sparks: ['🎙️', '🎧', '✦', '🎶'], confetti: ['🎙️', '🎧', '🎵', '✨'] },
  { date: { m: 11, d: 13, days: 1 }, key: 'kindnessday', label: 'World Kindness Day', emoji: '🤗', colors: ['#be185d', '#f472b6', '#fde68a'], accent: '#fbcfe8', glow: 'rgba(190, 24, 93, 0.36)', sparks: ['🤗', '💗', '✦', '🌈'], confetti: ['🤗', '💗', '🌈', '✨'] },
  { date: { m: 1, d: 4, days: 1 }, key: 'brailleday', label: 'World Braille Day', emoji: '📖', colors: ['#1d4ed8', '#3b82f6', '#facc15'], accent: '#bfdbfe', glow: 'rgba(29, 78, 216, 0.36)', sparks: ['📖', '💛', '✦', '♿'], confetti: ['📖', '💛', '✨', '✦'] },
  { date: { m: 2, d: 21, days: 1 }, key: 'motherlanguageday', label: 'Mother Language Day', emoji: '🗣️', colors: ['#5b21b6', '#8b5cf6', '#fbbf24'], accent: '#ddd6fe', glow: 'rgba(91, 33, 182, 0.38)', sparks: ['🗣️', '📜', '✦', '🌍'], confetti: ['🗣️', '🌍', '📜', '✨'] },
  { date: { m: 3, d: 4, days: 1 }, key: 'safetyday', label: 'National Safety Day', emoji: '🦺', colors: ['#b45309', '#f59e0b', '#f8fafc'], accent: '#fde68a', glow: 'rgba(180, 83, 9, 0.36)', sparks: ['🦺', '⚠️', '✦', '🛡️'], confetti: ['🦺', '🛡️', '💛', '✨'] },
  { date: { m: 3, d: 25, days: 1 }, key: 'purpleday', label: 'Purple Day', emoji: '💜', colors: ['#581c87', '#a855f7', '#e9d5ff'], accent: '#e9d5ff', glow: 'rgba(88, 28, 135, 0.40)', sparks: ['💜', '✦', '🌀', '✧'], confetti: ['💜', '🌀', '✨', '💗'] },
  { date: { m: 5, d: 17, days: 1 }, key: 'hypertensionday', label: 'World Hypertension Day', emoji: '🫀', colors: ['#9f1239', '#e11d48', '#fda4af'], accent: '#fecdd3', glow: 'rgba(159, 18, 57, 0.36)', sparks: ['🫀', '❤️', '✦', '🩺'], confetti: ['❤️', '🩺', '💫', '✨'] },
  { date: { m: 5, d: 31, days: 1 }, key: 'notobacco', label: 'World No Tobacco Day', emoji: '🚭', colors: ['#166534', '#22c55e', '#f8fafc'], accent: '#bbf7d0', glow: 'rgba(22, 101, 52, 0.36)', sparks: ['🚭', '🌿', '✦', '💚'], confetti: ['🌿', '💚', '✨', '🍃'] },
  { date: { m: 7, d: 11, days: 1 }, key: 'populationday', label: 'World Population Day', emoji: '👥', colors: ['#0c4a6e', '#0284c7', '#a5f3fc'], accent: '#cffafe', glow: 'rgba(12, 74, 110, 0.36)', sparks: ['👥', '🌍', '✦', '📊'], confetti: ['🌍', '📊', '💙', '✨'] },
  { date: { m: 8, d: 12, days: 1 }, key: 'youthdayint', label: 'International Youth Day', emoji: '🛹', colors: ['#4c1d95', '#7c3aed', '#22d3ee'], accent: '#ddd6fe', glow: 'rgba(76, 29, 149, 0.38)', sparks: ['🛹', '⚡', '✦', '🚀'], confetti: ['⚡', '🚀', '💫', '✨'] },
  { date: { m: 10, d: 16, days: 1 }, key: 'bossday', label: 'National Boss Day', emoji: '👑', colors: ['#78350f', '#d97706', '#fde68a'], accent: '#fef08a', glow: 'rgba(120, 53, 15, 0.38)', sparks: ['👑', '💼', '✦', '📈'], confetti: ['👑', '💼', '✨', '🎉'] },
  { date: { m: 12, d: 31, days: 2 }, key: 'newyearseve', label: "New Year's Eve", emoji: '🎆', colors: ['#0f172a', '#6d28d9', '#fbbf24'], accent: '#fde047', glow: 'rgba(109, 40, 217, 0.45)', sparks: ['🎆', '🥳', '✦', '🥂'], confetti: ['🎆', '🥳', '🥂', '✨'] },
  { date: { m: 4, d: 10, days: 1 }, key: 'siblingsday', label: 'Siblings Day', emoji: '👫', colors: ['#be123c', '#f97316', '#fbbf24'], accent: '#fecdd3', glow: 'rgba(190, 18, 60, 0.36)', sparks: ['👫', '💛', '✦', '✧'], confetti: ['👫', '💛', '🌈', '✨'] },
  // ---- v6 UPGRADE: "sab festivals" — 14 naye (total 183) ----
  { date: { m: 4, d: 3, days: 1 }, key: 'goodfriday', label: 'Good Friday', emoji: '✝️', colors: ['#450a0a', '#7f1d1d', '#525252'], accent: '#fecaca', glow: 'rgba(127, 29, 29, 0.40)', sparks: ['✝️', '🕯️', '✦', '🙏'], confetti: ['🕯️', '🙏', '✨', '✦'] },
  { date: { m: 4, d: 1, days: 1 }, key: 'aprilfools', label: "April Fools' Day", emoji: '🃏', colors: ['#7e22ce', '#f43f5e', '#facc15'], accent: '#fef08a', glow: 'rgba(126, 34, 206, 0.38)', sparks: ['🃏', '🤡', '✦', '🎈'], confetti: ['🃏', '🎈', '🎉', '✨'] },
  { date: { m: 2, d: 15, days: 1 }, key: 'ravidas', label: 'Sant Ravidas Jayanti', emoji: '🙏', colors: ['#166534', '#15803d', '#fbbf24'], accent: '#fde68a', glow: 'rgba(22, 101, 52, 0.38)', sparks: ['🙏', '🪔', '✦', '📜'], confetti: ['🙏', '🪔', '📜', '✨'] },
  { date: { m: 4, d: 23, days: 1 }, key: 'worldbookday', label: 'World Book Day', emoji: '📚', colors: ['#1e3a8a', '#2563eb', '#f59e0b'], accent: '#bfdbfe', glow: 'rgba(37, 99, 235, 0.36)', sparks: ['📚', '📖', '✦', '✒️'], confetti: ['📚', '📖', '✨', '✒️'] },
  { date: { m: 5, d: 3, days: 1 }, key: 'pressfreedom', label: 'World Press Freedom Day', emoji: '📰', colors: ['#0f766e', '#0d9488', '#f8fafc'], accent: '#99f6e4', glow: 'rgba(13, 148, 136, 0.36)', sparks: ['📰', '✒️', '✦', '🗣️'], confetti: ['📰', '🗣️', '✨', '✦'] },
  { date: { m: 5, d: 15, days: 1 }, key: 'familyday', label: 'International Day of Families', emoji: '👨‍👩‍👧‍👦', colors: ['#7c2d12', '#ea580c', '#fed7aa'], accent: '#ffedd5', glow: 'rgba(234, 88, 12, 0.34)', sparks: ['👨‍👩‍👧‍👦', '🏡', '✦', '💗'], confetti: ['🏡', '💗', '✨', '🌈'] },
  { date: { m: 7, d: 18, days: 1 }, key: 'mandeladay', label: 'Nelson Mandela Day', emoji: '🕊️', colors: ['#0c4a6e', '#0284c7', '#fbbf24'], accent: '#bae6fd', glow: 'rgba(2, 132, 199, 0.36)', sparks: ['🕊️', '🤝', '✦', '🌍'], confetti: ['🕊️', '🤝', '🌍', '✨'] },
  { date: { m: 7, d: 29, days: 1 }, key: 'tigerday', label: 'International Tiger Day', emoji: '🐯', colors: ['#78350f', '#c2410c', '#fbbf24'], accent: '#fde68a', glow: 'rgba(194, 65, 12, 0.40)', sparks: ['🐯', '🐅', '✦', '🌿'], confetti: ['🐯', '🐅', '🌿', '✨'] },
  { date: { m: 8, d: 26, days: 1 }, key: 'dogday', label: 'International Dog Day', emoji: '🐕', colors: ['#7c2d12', '#b45309', '#fcd34d'], accent: '#fde68a', glow: 'rgba(180, 83, 9, 0.36)', sparks: ['🐕', '🐾', '✦', '🦴'], confetti: ['🐕', '🐾', '🦴', '✨'] },
  { date: { m: 9, d: 16, days: 1 }, key: 'ozoneday', label: 'World Ozone Day', emoji: '🌍', colors: ['#0c4a6e', '#0891b2', '#4ade80'], accent: '#a5f3fc', glow: 'rgba(8, 145, 178, 0.38)', sparks: ['🌍', '☁️', '✦', '🌿'], confetti: ['🌍', '🌿', '💙', '✨'] },
  { date: { m: 10, d: 10, days: 1 }, key: 'mentalhealthday', label: 'World Mental Health Day', emoji: '🧠', colors: ['#166534', '#16a34a', '#a7f3d0'], accent: '#dcfce7', glow: 'rgba(22, 163, 74, 0.36)', sparks: ['🧠', '💚', '✦', '🫶'], confetti: ['🧠', '💚', '🫶', '✨'] },

  { date: { m: 12, d: 26, days: 1 }, key: 'boxingday', label: 'Boxing Day', emoji: '🎁', colors: ['#166534', '#dc2626', '#f8fafc'], accent: '#fecaca', glow: 'rgba(220, 38, 38, 0.36)', sparks: ['🎁', '🎉', '✦', '🎄'], confetti: ['🎁', '🎄', '🎉', '✨'] },
];

const DEFAULT_THEME: FestivalTheme = {
  key: 'celebration',
  label: 'Celebration',
  emoji: '🎉',
  colors: ['#7c3aed', '#db2777', '#f59e0b'],
  accent: '#fde68a',
  glow: 'rgba(124, 58, 237, 0.40)',
  sparks: ['✦', '✨', '✧', '🎉'],
  confetti: ['🎉', '🎊', '✨', '🎈'],
};

/** '#rrggbb' + alpha → 'rgba(r, g, b, a)' */
export function hexToRgba(hex: string, alpha: number): string {
  let h = hex.replace('#', '').trim();
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  const a = Math.min(Math.max(alpha, 0), 1);
  if ([r, g, b].some(Number.isNaN)) return `rgba(124, 58, 237, ${a})`;
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

/* ============ CUSTOM FESTIVAL (naya option) ============
 * Admin apna khud ka theme bana sakta hai — naam, emoji aur 3 rang.
 * Source of truth site_settings (festival_custom) hai; provider har load par
 * use localStorage me sync karta hai taaki saare components sync me theme de sakein. */
export const CUSTOM_FESTIVAL_KEY = 'rb-studio-custom-festival';

interface CustomFestivalJson {
  label?: string;
  emoji?: string;
  colors?: string[];
}

/** localStorage se custom theme (agar saved hai) */
export function loadCustomFestival(): FestivalTheme | null {
  try {
    const raw = localStorage.getItem(CUSTOM_FESTIVAL_KEY);
    if (!raw) return null;
    const o = JSON.parse(raw) as CustomFestivalJson;
    const label = String(o.label || '').trim();
    const colors = Array.isArray(o.colors) ? o.colors.map(String) : [];
    if (!label || colors.length < 3) return null;
    const pick = (i: number, fallback: string): string => {
      const c = colors[i];
      return typeof c === 'string' && c.startsWith('#') ? c : fallback;
    };
    const safe: [string, string, string] = [pick(0, '#7c3aed'), pick(1, '#db2777'), pick(2, '#f59e0b')];
    return {
      key: 'custom',
      label,
      emoji: String(o.emoji || '🎉').slice(0, 4),
      colors: safe,
      accent: '#fde68a',
      glow: hexToRgba(safe[0], 0.4),
      sparks: [String(o.emoji || '✨').slice(0, 4), '✦', '✧', '🎉'],
      confetti: [String(o.emoji || '🎉').slice(0, 4), '🎊', '✨', '🎈'],
    };
  } catch {
    return null;
  }
}

/** custom theme localStorage me save (admin apply karte waqt turant lag jaye) */
export function saveCustomFestivalLocal(theme: CustomFestivalJson): void {
  try {
    localStorage.setItem(CUSTOM_FESTIVAL_KEY, JSON.stringify(theme));
  } catch {
    /* private mode — koi baat nahi */
  }
}

/** naam se festival theme dhoondo — label, key, custom theme ya partial match */
export function findFestival(name: string): FestivalTheme {
  const n = String(name || '').toLowerCase().trim();
  if (!n) return DEFAULT_THEME;
  const byLabel = FESTIVALS.find((f) => f.label.toLowerCase() === n);
  if (byLabel) return byLabel;
  const byKey = FESTIVALS.find((f) => f.key === n);
  if (byKey) return byKey;
  // CUSTOM festival — admin ka apna banaya theme (exact naam match)
  const custom = loadCustomFestival();
  if (custom && custom.label.toLowerCase() === n) return custom;
  const firstWord = n.split(' ')[0];
  const partial = FESTIVALS.find(
    (f) =>
      n.includes(f.key) ||
      f.key.includes(n) ||
      f.label.toLowerCase().includes(n) ||
      f.label.toLowerCase().split(' ')[0] === firstWord
  );
  return partial || DEFAULT_THEME;
}

/**
 * Di gayi date par kaunsa festival chal raha hai — multi-day windows ke saath.
 * AUTO (calendar) mode har din isi se decide karta hai; jis din festival hai
 * website apne aap uske rang me ho jaati hai, din khatam hote hi normal.
 * (Tithi-based tyohaar ki dates approximate hain — theme ke liye kaafi.)
 */
export function getFestivalForDate(date: Date): FestivalTheme | null {
  const y = date.getFullYear();
  const today = Math.floor(Date.UTC(y, date.getMonth(), date.getDate()) / 86400000);
  for (const f of FESTIVALS) {
    if (!f.date) continue;
    const start = Math.floor(Date.UTC(y, f.date.m - 1, f.date.d) / 86400000);
    if (today >= start && today < start + Math.max(1, f.date.days)) return f;
  }
  return null;
}

/** admin chip par dikhane ke liye chhota date label — "8 Nov+4d" ya "Manual" */
export function festivalDateLabel(f: FestivalTheme): string {
  if (!f.date) return 'Manual';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return f.date.d + ' ' + months[f.date.m - 1] + (f.date.days > 1 ? '+' + (f.date.days - 1) + 'd' : '');
}

/**
 * ALL DAYS calendar — jab koi festival nahi chal raha, tab hafte ke din ka
 * music theme lagta hai (Music Monday, New Music Friday...). Admin isko
 * "Har Din Theme" switch se on karta hai (festival_daily setting).
 */
export const DAILY_THEMES: FestivalTheme[] = [
  { key: 'sundaysoul', label: 'Sunday Soul', emoji: '☀️', colors: ['#92400e', '#f59e0b', '#fbbf24'], accent: '#fde68a', glow: 'rgba(245, 158, 11, 0.35)', sparks: ['☀️', '🎵', '✦', '☕'], confetti: ['☀️', '🎵', '☕', '✨'] },
  { key: 'musicmonday', label: 'Music Monday', emoji: '🎶', colors: ['#312e81', '#4f46e5', '#818cf8'], accent: '#c7d2fe', glow: 'rgba(79, 70, 229, 0.35)', sparks: ['🎶', '🎵', '✦', '🎤'], confetti: ['🎶', '🎵', '🎤', '✨'] },
  { key: 'tracktuesday', label: 'Track Tuesday', emoji: '🎸', colors: ['#7f1d1d', '#dc2626', '#f59e0b'], accent: '#fecaca', glow: 'rgba(220, 38, 38, 0.35)', sparks: ['🎸', '🎵', '✦', '🔥'], confetti: ['🎸', '🎵', '🔥', '✨'] },
  { key: 'melodywednesday', label: 'Melody Wednesday', emoji: '🎧', colors: ['#065f46', '#0d9488', '#14b8a6'], accent: '#99f6e4', glow: 'rgba(13, 148, 136, 0.35)', sparks: ['🎧', '🎵', '✦', '✧'], confetti: ['🎧', '🎵', '💫', '✨'] },
  { key: 'throwbackthursday', label: 'Throwback Thursday', emoji: '💿', colors: ['#7c2d12', '#b45309', '#f59e0b'], accent: '#fde68a', glow: 'rgba(180, 83, 9, 0.35)', sparks: ['💿', '🎵', '✦', '📼'], confetti: ['💿', '📼', '🎵', '✨'] },
  { key: 'newmusicfriday', label: 'New Music Friday', emoji: '🔥', colors: ['#831843', '#db2777', '#f472b6'], accent: '#fbcfe8', glow: 'rgba(219, 39, 119, 0.35)', sparks: ['🔥', '🎧', '✦', '🚀'], confetti: ['🔥', '🎧', '🚀', '✨'] },
  { key: 'saturdaybeats', label: 'Saturday Beats', emoji: '🎉', colors: ['#4c1d95', '#7c3aed', '#c084fc'], accent: '#e9d5ff', glow: 'rgba(124, 58, 237, 0.35)', sparks: ['🎉', '🔊', '✦', '🪩'], confetti: ['🎉', '🔊', '🪩', '✨'] },
];

/**
 * ALL DAYS — festival pehle, warna us din (weekday) ka music theme.
 * Auto mode + "Har Din Theme" ON hone par har din website themed rehti hai.
 */
export function getFestivalOrDailyTheme(date: Date): FestivalTheme {
  const festival = getFestivalForDate(date);
  if (festival) return festival;
  const dow = date.getDay(); // 0 = Sunday
  return DAILY_THEMES[dow] || DAILY_THEMES[4];
}

export interface FestivalConfig {
  enabled: boolean;
  name: string;
  emoji: string;
  /** har save par badalta hai — announcement ek activation par ek hi baar dikhta hai */
  activationKey: string;
}

const DEFAULT_CONFIG: FestivalConfig = { enabled: false, name: '', emoji: '🎉', activationKey: '' };

const FestivalContext = createContext<FestivalConfig>(DEFAULT_CONFIG);

export const useFestival = (): FestivalConfig => useContext(FestivalContext);

/** Poori website ke festival colour/gradients — body par lagte hain */
function applyFestivalVars(enabled: boolean, name: string): void {
  const theme = findFestival(name);
  const body = document.body;
  body.classList.toggle('festival-active', enabled && !!name);
  if (enabled && name) {
    body.dataset.festival = theme.key;
  } else {
    delete body.dataset.festival;
  }
  const [c1, c2, c3] = theme.colors;
  const s1 = hexToRgba(c1, 0.1);
  const s2 = hexToRgba(c2, 0.1);
  const s3 = hexToRgba(c3, 0.08);
  const m1 = hexToRgba(c1, 0.38);
  const m2 = hexToRgba(c2, 0.3);
  const m3 = hexToRgba(c3, 0.26);
  const r = document.documentElement.style;
  // plain colours
  r.setProperty('--fest-1', c1);
  r.setProperty('--fest-2', c2);
  r.setProperty('--fest-3', c3);
  r.setProperty('--fest-accent', theme.accent);
  r.setProperty('--fest-glow', theme.glow);
  r.setProperty('--fest-2-mid', m2);
  // poore gradients ek hi variable me (stylesheet compiler gradients ke andar var() pasand nahi karta)
  r.setProperty('--fest-bg-overlay',
    `radial-gradient(1000px 430px at 14% -6%, ${s1}, transparent 62%), ` +
    `radial-gradient(900px 400px at 87% 2%, ${s2}, transparent 60%), ` +
    `radial-gradient(760px 340px at 50% 108%, ${s3}, transparent 60%)`);
  r.setProperty('--fest-banner-bg',
    `linear-gradient(90deg, ${c1}, ${c2}, ${c3}, ${c2}, ${c1})`);
  r.setProperty('--fest-banner-shadow', `0 2px 22px ${theme.glow}`);
  r.setProperty('--fest-shimmer-bg',
    `linear-gradient(90deg, ${theme.accent}, #ffffff, ${theme.accent})`);
  r.setProperty('--fest-hero-bg',
    `linear-gradient(135deg, ${m1}, ${m2} 45%, ${m3})`);
  r.setProperty('--fest-hero-border', hexToRgba(theme.accent, 0.25));
  r.setProperty('--fest-hero-glow-bg',
    `conic-gradient(from 0deg, ${s3}, transparent 30%, ${s1} 55%, transparent 80%, ${s3})`);
  r.setProperty('--fest-scrollbar-bg', `linear-gradient(180deg, ${c1}, ${c2})`);
}

export function FestivalProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<FestivalConfig>(DEFAULT_CONFIG);

  const load = () => {
    db.query('site_settings', {})
      .then((rows) => {
        const list = (rows || []) as Array<{ config_key?: string; config_value?: string | null; _updated_at?: number }>;
        const get = (k: string) => {
          const row = list.find((r) => r.config_key === k);
          return (row?.config_value ?? '').trim();
        };
        const enabledSaved = get('festival_enabled') === 'true';
        const mode = get('festival_mode') === 'auto' ? 'auto' : 'manual';
        let name = get('festival_name');
        let enabled = enabledSaved && !!name;
        // AUTO (calendar) mode — aaj jo festival hai wahi theme lagta hai.
        // Festival din badalne par theme apne aap badal jaata hai.
        if (enabledSaved && mode === 'auto') {
          // "Har Din Theme" ON hai to bina-festival wale dino par weekday music theme lagta hai
          const dailyOn = get('festival_daily') === 'true';
          const today = dailyOn ? getFestivalOrDailyTheme(new Date()) : getFestivalForDate(new Date());
          if (today) {
            name = today.label;
            enabled = true;
          } else {
            name = '';
            enabled = false;
          }
        }
        const nameRow = list.find((r) => r.config_key === 'festival_name');
        // CUSTOM festival theme — site_settings se localStorage sync
        const customRaw = get('festival_custom');
        if (customRaw) {
          try {
            localStorage.setItem(CUSTOM_FESTIVAL_KEY, customRaw);
          } catch {
            /* private mode — koi baat nahi */
          }
        } else {
          try {
            localStorage.removeItem(CUSTOM_FESTIVAL_KEY);
          } catch {
            /* ignore */
          }
        }
        setConfig({
          enabled,
          name,
          emoji: findFestival(name).emoji,
          activationKey: String(nameRow?._updated_at ?? '') + '|' + mode + '|' + name,
        });
      })
      .catch(() => {
        /* settings na mile to theme off rahega */
      });
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handler = () => load();
    window.addEventListener('festival-settings-changed', handler);
    return () => window.removeEventListener('festival-settings-changed', handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // AUTO mode: har ghante dobara check — festival din khatam hone par
  // ya naya festival shuru hone par theme apne aap badal jaata hai
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, 60 * 60 * 1000);
    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    applyFestivalVars(config.enabled, config.name);
  }, [config]);

  return <FestivalContext.Provider value={config}>{children}</FestivalContext.Provider>;
}

/** Har page ke top par stylish animated festival banner — festival ke rangon me */
export function FestivalBanner() {
  const f = useFestival();
  if (!f.enabled || !f.name) return null;
  const theme = findFestival(f.name);

  const sparks = [
    { left: '4%', delay: '0s', dur: '3s' },
    { left: '12%', delay: '1.1s', dur: '2.6s' },
    { left: '22%', delay: '0.5s', dur: '3.4s' },
    { left: '31%', delay: '2s', dur: '2.8s' },
    { left: '41%', delay: '0.8s', dur: '3.2s' },
    { left: '52%', delay: '1.6s', dur: '2.5s' },
    { left: '61%', delay: '0.3s', dur: '3.6s' },
    { left: '70%', delay: '2.2s', dur: '2.9s' },
    { left: '79%', delay: '1s', dur: '3.1s' },
    { left: '88%', delay: '0.6s', dur: '2.7s' },
    { left: '95%', delay: '1.8s', dur: '3.3s' },
  ].map((s, i) => ({ ...s, ch: theme.sparks[i % theme.sparks.length] }));

  return (
    <div data-testid="festival-banner" className="festival-banner" role="status">
      {sparks.map((s, i) => (
        <span key={i} className="festival-fall" style={{ left: s.left, animationDelay: s.delay, animationDuration: s.dur }}>
          {s.ch}
        </span>
      ))}
      <span className="festival-spark festival-s1">{theme.emoji}</span>
      <span className="festival-name-text festival-title">{f.name}</span>
      <span className="festival-spark festival-s2">{theme.emoji}</span>
    </div>
  );
}

/** Home page ke liye stylish celebration hero section — festival ke rangon me
 *  (medallion + rings + CTA buttons + wishes marquee + rising lanterns) */
export function FestivalHero() {
  const f = useFestival();
  const { t } = useLang();
  // ⏳ NAYA: agle festival ka live countdown (din/ghante/minute)
  const [nowTs, setNowTs] = useState(Date.now());
  useEffect(() => {
    const iv = window.setInterval(() => setNowTs(Date.now()), 30000);
    return () => window.clearInterval(iv);
  }, []);
  const nextFest = useMemo(() => {
    const now = new Date(nowTs);
    let best: { theme: FestivalTheme; at: number } | null = null;
    for (const th of FESTIVALS) {
      if (!th.date || th.key === findFestival(f.name || '').key) continue;
      const at = new Date(now.getFullYear(), th.date.m - 1, th.date.d, 0, 0, 0).getTime();
      const target = at < now.getTime() ? new Date(now.getFullYear() + 1, th.date.m - 1, th.date.d).getTime() : at;
      if (!best || target < best.at) best = { theme: th, at: target };
    }
    return best;
  }, [nowTs, f.name]);
  const cdD = nextFest ? Math.max(0, Math.floor((nextFest.at - nowTs) / 86400000)) : 0;
  const cdH = nextFest ? Math.max(0, Math.floor(((nextFest.at - nowTs) % 86400000) / 3600000)) : 0;
  const cdM = nextFest ? Math.max(0, Math.floor(((nextFest.at - nowTs) % 3600000) / 60000)) : 0;
  if (!f.enabled || !f.name) return null;
  const theme = findFestival(f.name);
  const [c1, c2, c3] = theme.colors;

  const confetti = [
    { left: '6%', delay: '0s', dur: '4.2s' },
    { left: '14%', delay: '1.4s', dur: '5s' },
    { left: '23%', delay: '0.7s', dur: '4.6s' },
    { left: '33%', delay: '2.1s', dur: '5.4s' },
    { left: '42%', delay: '0.4s', dur: '4.1s' },
    { left: '51%', delay: '1.8s', dur: '4.9s' },
    { left: '60%', delay: '0.9s', dur: '5.2s' },
    { left: '69%', delay: '2.5s', dur: '4.4s' },
    { left: '78%', delay: '0.2s', dur: '5.1s' },
    { left: '87%', delay: '1.2s', dur: '4.7s' },
    { left: '94%', delay: '2s', dur: '4.3s' },
  ].map((c, i) => ({ ...c, ch: theme.confetti[i % theme.confetti.length] }));

  const lanterns = [
    { left: '8%', delay: '0s', dur: '9s', size: 10 },
    { left: '22%', delay: '2.5s', dur: '11s', size: 14 },
    { left: '46%', delay: '5s', dur: '10s', size: 8 },
    { left: '64%', delay: '1.2s', dur: '12s', size: 13 },
    { left: '82%', delay: '3.8s', dur: '9.5s', size: 9 },
    { left: '92%', delay: '6s', dur: '11.5s', size: 12 },
  ];

  const wishes = [
    `Shubh ${f.name} ${theme.emoji}`,
    'Royal Banjara Studio',
    'Music • Royalty • Distribution',
    t('Festival.celebrate'),
  ];

  const twinkles = [
    { left: '7%', delay: '0s', dur: '4.4s' },
    { left: '17%', delay: '1.7s', dur: '3.9s' },
    { left: '29%', delay: '0.9s', dur: '4.8s' },
    { left: '38%', delay: '2.4s', dur: '3.6s' },
    { left: '51%', delay: '1.3s', dur: '4.2s' },
    { left: '63%', delay: '0.4s', dur: '5s' },
    { left: '74%', delay: '2.8s', dur: '3.8s' },
    { left: '85%', delay: '1.9s', dur: '4.6s' },
    { left: '94%', delay: '0.6s', dur: '4.1s' },
  ];

  const ribbonChips = [
    `${theme.emoji} ${t('Festival.live')}`,
    '🎵 70% ' + t('Festival.share'),
    '🌍 ' + t('Hero.stat-platforms'),
    `✦ ${theme.label}`,
  ];

  return (
    <section data-testid="festival-hero" className="festival-hero">
      <div className="festival-hero-aurora" aria-hidden="true" />
      <div className="festival-hero-glow" aria-hidden="true" />
      <div className="festival-twinkles" aria-hidden="true">
        {twinkles.map((t, i) => (
          <span key={i} className="festival-twinkle" style={{ left: t.left, animationDelay: t.delay, animationDuration: t.dur }}>
            {theme.sparks[i % theme.sparks.length]}
          </span>
        ))}
      </div>
      <div className="festival-lanterns" aria-hidden="true">
        {lanterns.map((l, i) => (
          <span
            key={i}
            className="festival-lantern"
            style={{
              left: l.left,
              animationDelay: l.delay,
              animationDuration: l.dur,
              width: l.size * 2,
              height: l.size * 2,
              background: `radial-gradient(circle, ${hexToRgba(theme.accent, 0.5)}, transparent 70%)`,
              boxShadow: `0 0 ${l.size * 2}px ${hexToRgba(c2, 0.55)}`,
            }}
          />
        ))}
      </div>
      <div className="festival-confetti" aria-hidden="true">
        {confetti.map((c, i) => (
          <i key={i} style={{ left: c.left, animationDelay: c.delay, animationDuration: c.dur }}>{c.ch}</i>
        ))}
      </div>

      <span data-testid="festival-hero-badge" className="festival-hero-badge">
        <span className="festival-hero-badge-dot" />
        Live Celebration Theme
      </span>

      <p className="festival-hero-kicker">✦ Royal Banjara Studio ✦</p>

      <div className="festival-hero-medallion-wrap">
        <span className="festival-hero-ring r1" />
        <span className="festival-hero-ring r2" />
        <span
          className="festival-hero-medallion"
          data-testid="festival-hero-medallion"
          style={{ background: `linear-gradient(135deg, ${c1}, ${c2} 55%, ${c3})`, boxShadow: `0 18px 46px ${theme.glow}` }}
        >
          {theme.emoji}
        </span>
      </div>

      <h1 className="festival-hero-title festival-name-text">
        {theme.emoji} Happy {f.name} {theme.emoji}
      </h1>

      <p className="festival-hero-sub">
        {t('Festival.wish')} — <span className="festival-hero-highlight">{f.name}</span>! {t('Festival.celebrate')}
      </p>

      {/* ⏳ NAYA: agle festival ka live countdown */}
      {nextFest && (
        <div data-testid="festival-countdown" className="festival-countdown">
          <span className="festival-countdown-label">⏳ Next: {nextFest.theme.emoji} {nextFest.theme.label} in</span>
          <div className="festival-countdown-cells">
            <span className="festival-countdown-cell"><b>{cdD}</b><i>din</i></span>
            <span className="festival-countdot">:</span>
            <span className="festival-countdown-cell"><b>{String(cdH).padStart(2, '0')}</b><i>ghante</i></span>
            <span className="festival-countdot">:</span>
            <span className="festival-countdown-cell"><b>{String(cdM).padStart(2, '0')}</b><i>min</i></span>
          </div>
        </div>
      )}

      <div className="festival-hero-cta-row">
        <Link
          to="/register"
          data-testid="festival-hero-cta"
          className="festival-hero-cta"
          style={{ background: `linear-gradient(135deg, ${c1}, ${c2})`, boxShadow: `0 10px 30px ${theme.glow}` }}
        >
          🎤 {t('Festival.cta')}
        </Link>
        <Link to="/features" data-testid="festival-hero-cta-2" className="festival-hero-cta festival-hero-cta-ghost">
          ✨ {t('Festival.cta2')}
        </Link>
      </div>

      <div data-testid="festival-hero-marquee" className="festival-hero-marquee">
        <div className="festival-marquee-track">
          {[0, 1].map((dup) => (
            <span key={dup} className="festival-marquee-seg">
              {wishes.map((w, i) => (
                <span key={i} className="festival-marquee-item">{w} <span className="festival-marquee-star">✦</span></span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <div className="festival-ribbon" data-testid="festival-hero-ribbon">
        {ribbonChips.map((c, i) => (
          <span key={i} className="festival-ribbon-item">{c}</span>
        ))}
      </div>

      <div className="festival-hero-stats">
        <div className="festival-hero-stat"><b>70%</b><span>{t('Festival.share')}</span></div>
        <div className="festival-hero-stat"><b>185+</b><span>Festivals</span></div>
        <div className="festival-hero-stat"><b>24×7</b><span>{t('Festival.support')}</span></div>
      </div>
    </section>
  );
}

/** Festival ON hote hi stylish full-screen announcement — ek activation par ek baar dikhta hai */
export function FestivalAnnouncement() {
  const f = useFestival();
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!f.enabled || !f.name) {
      setShow(false);
      return;
    }
    const theme = findFestival(f.name);
    const key = `fest-announce-${theme.key}-${f.activationKey || 'on'}`;
    let seen = false;
    try {
      seen = localStorage.getItem(key) === '1';
    } catch {
      seen = false;
    }
    if (seen) {
      setShow(false);
      return;
    }
    try {
      localStorage.setItem(key, '1');
    } catch {
      /* private mode — koi baat nahi */
    }
    setShow(true);
    const timer = setTimeout(() => setShow(false), 8000);
    return () => clearTimeout(timer);
  }, [f.enabled, f.name, f.activationKey]);

  if (!show || !f.enabled || !f.name) return null;
  const theme = findFestival(f.name);
  const [c1, c2, c3] = theme.colors;
  const burst = Array.from({ length: 26 }, (_, i) => ({
    left: ((i * 37) % 100) + '%',
    delay: (i % 13) * 0.35 + 's',
    dur: 2.6 + (i % 5) * 0.5 + 's',
    size: 16 + (i % 4) * 7 + 'px',
    ch: theme.confetti[i % theme.confetti.length],
  }));

  return (
    <div
      data-testid="festival-announcement"
      className="festival-announce-backdrop"
      role="dialog"
      aria-label={`${f.name} announcement`}
      onClick={() => setShow(false)}
    >
      {burst.map((b, i) => (
        <span key={i} className="festival-burst-piece" style={{ left: b.left, animationDelay: b.delay, animationDuration: b.dur, fontSize: b.size }}>
          {b.ch}
        </span>
      ))}
      <div
        className="festival-announce-card"
        style={{ background: `linear-gradient(140deg, ${c1}, ${c2} 55%, ${c3})` }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          data-testid="festival-announcement-close"
          aria-label="Close announcement"
          className="festival-announce-close"
          onClick={() => setShow(false)}
        >
          ✕
        </button>
        <p className="festival-announce-kicker">✦ Royal Banjara Studio ✦</p>
        <span className="festival-announce-emoji" role="img" aria-label={theme.label}>{theme.emoji}</span>
        <h2 className="festival-announce-title festival-name-text">Happy {f.name}</h2>
        <p className="festival-announce-sub">
          {f.name} ki aap sabko dher saari shubhkamnayein! 🎶 Music ke saath celebrate karein.
        </p>
        <button type="button" className="festival-announce-cta" onClick={() => setShow(false)}>
          🎉 Celebrate!
        </button>
      </div>
    </div>
  );
}
