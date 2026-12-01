import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppView } from '../types/scheduling';
import { PostPulseMark } from './BrandIllustrations';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'home', label: 'Beranda' },
  { id: 'input', label: 'Input Data' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'schedule', label: 'Jadwal' },
  { id: 'flowchart', label: 'Alur Algoritma' },
];

export function Navbar({ activeView, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleSelect = (view: AppView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Title */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22B89A] rounded-lg py-1"
        >
          <PostPulseMark className="w-8 h-8 shrink-0" />
          <span className="font-display text-xl font-extrabold tracking-tight text-[#0B1B34]">
            Post<span className="text-[#22B89A]">Pulse</span>
          </span>
        </button>

        {/* Zone 2: Concise Navigation Links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Navigasi Utama">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22B89A] rounded ${
                  isActive
                    ? 'text-[#0B1B34] font-semibold'
                    : 'text-slate-600 hover:text-[#0B1B34]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-[2.5px] bg-[#22B89A] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSelect(activeView === 'input' ? 'dashboard' : 'input')}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#22B89A] hover:bg-[#1aa388] active:scale-[0.99] rounded-xl transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B1B34]"
          >
            Mulai Jadwalkan
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#0B1B34] hover:bg-slate-100 transition-colors"
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#E6F8F4] text-[#0B1B34] font-semibold'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[#0B1B34]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => handleSelect('input')}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#22B89A] hover:bg-[#1aa388] rounded-xl transition-colors"
            >
              Mulai Jadwalkan
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
