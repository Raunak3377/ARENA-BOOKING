import React, { useState } from 'react';
import { Menu, X, Calendar, LayoutDashboard, Home, Award } from 'lucide-react';

interface NavbarProps {
  currentPage: 'home' | 'booking' | 'confirmation' | 'admin';
  setCurrentPage: (page: 'home' | 'booking' | 'confirmation' | 'admin') => void;
}

export default function Navbar({ currentPage, setCurrentPage }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'booking', label: 'Book Arena', icon: Calendar },
    { id: 'admin', label: 'Admin Panel', icon: LayoutDashboard },
  ] as const;

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          {/* Logo & Brand */}
          <div 
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => {
              setCurrentPage('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <div className="w-10 h-10 bg-[#16A34A] rounded-xl flex items-center justify-center text-white transition-transform group-hover:scale-105 shadow-md shadow-green-100 shrink-0">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            </div>
            <div>
              <span className="font-extrabold text-xl text-[#111827] tracking-tight block uppercase">
                APEX ARENA
              </span>
              <span className="text-[10px] font-bold tracking-widest text-[#16A34A] uppercase block -mt-1 font-mono">
                Premium Sports Venue
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6 text-sm font-semibold uppercase tracking-widest">
            {navItems.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-item-${item.id}`}
                  onClick={() => {
                    setCurrentPage(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`py-2 border-b-2 transition-all duration-200 text-xs font-bold cursor-pointer ${
                    isActive
                      ? 'border-[#16A34A] text-[#16A34A]'
                      : 'border-transparent text-slate-500 hover:text-[#16A34A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            
            <button
              id="cta-nav-book"
              onClick={() => {
                setCurrentPage('booking');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-6 py-2 bg-[#111827] text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-slate-800 transition-colors active:scale-95 cursor-pointer"
            >
              BOOK NOW
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center md:hidden">
            <button
              id="mobile-menu-toggle"
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 animate-fadeIn">
          <div className="px-4 pt-2 pb-6 space-y-2">
            {navItems.map((item) => {
              const isActive = currentPage === item.id;
              return (
                <button
                  key={item.id}
                  id={`mobile-nav-item-${item.id}`}
                  onClick={() => {
                    setCurrentPage(item.id);
                    setIsOpen(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
                    isActive
                      ? 'bg-slate-50 text-[#16A34A]'
                      : 'text-slate-500 hover:text-[#16A34A] hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <div className="pt-3">
              <button
                id="mobile-cta-nav-book"
                onClick={() => {
                  setCurrentPage('booking');
                  setIsOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="w-full bg-[#111827] text-white text-center text-xs font-bold uppercase tracking-widest py-3 rounded-full hover:bg-slate-800 transition-colors"
              >
                Book Now
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
