import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Calendar, Clock, User, Phone, DollarSign, ArrowLeft, RefreshCw, Send, Sparkles } from 'lucide-react';
import { Booking } from '../types';

interface ConfirmationViewProps {
  booking: Booking | null;
  onGoHome: () => void;
  onBookAnother: () => void;
}

export default function ConfirmationView({ booking, onGoHome, onBookAnother }: ConfirmationViewProps) {
  if (!booking) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#F8FAFC]">
        <div className="text-center bg-white p-8 rounded-3xl border border-slate-200 shadow-xl max-w-sm">
          <p className="text-sm text-slate-500">No recent booking found.</p>
          <button
            onClick={onGoHome}
            className="mt-6 bg-[#16A34A] text-white px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-green-700 cursor-pointer"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  // Format Date nicely
  const formattedDate = new Date(booking.date).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const handleOpenWhatsApp = () => {
    // Hello, I would like to book {{sport}} on {{date}} at {{time}}. My Name is {{name}}.
    const templateMsg = `Hello, I would like to book ${booking.sport} on ${booking.date} at ${booking.slot}. My Name is ${booking.customer_name}. (Booking ID: ${booking.id})`;
    const whatsappNum = '+919876543210';
    const encodedMsg = encodeURIComponent(templateMsg);
    window.open(`https://wa.me/${whatsappNum}?text=${encodedMsg}`, '_blank');
  };

  return (
    <div id="confirmation-view" className="min-h-screen py-16 px-4 bg-[#F8FAFC] flex items-center justify-center">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden relative"
      >
        {/* Confetti-like accent line */}
        <div className="h-2 w-full bg-gradient-to-r from-[#16A34A] to-[#FACC15]" />
        
        <div className="p-8 sm:p-10 text-center">
          {/* Centered Big Success Check */}
          <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center text-[#16A34A] mx-auto mb-6 shadow-sm">
            <CheckCircle2 className="w-10 h-10 animate-pulse" />
          </div>

          <h1 className="text-2xl font-black text-[#111827] tracking-tight uppercase">Booking Confirmed!</h1>
          <p className="text-xs text-slate-500 mt-2">
            Your court is officially reserved. We have sent a confirmation copy to your email address.
          </p>

          {/* Ticket Body */}
          <div className="bg-[#F8FAFC] rounded-2xl p-6 border border-slate-200 text-left mt-8 space-y-4">
            
            {/* Ticket Header (Booking ID & Sport Name) */}
            <div className="flex justify-between items-center pb-4 border-b border-slate-200">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono block">Booking Reference</span>
                <span className="text-sm font-extrabold text-[#16A34A] font-mono" id="confirm-booking-id">#{booking.id}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono block">Sport Arena</span>
                <span className="text-sm font-bold text-[#111827]">{booking.sport}</span>
              </div>
            </div>

            {/* Date and Time info */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono block mb-1">Date</span>
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                  {new Date(booking.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono block mb-1">Time Slot</span>
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                  {booking.slot}
                </span>
              </div>
            </div>

            {/* Personal credentials */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono block mb-1">Player Name</span>
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                  {booking.customer_name}
                </span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono block mb-1">Total Fee Paid</span>
                <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-[#16A34A] shrink-0" />
                  ₹{booking.amount}
                </span>
              </div>
            </div>

            {/* Booking Payment/Status badges */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono block">Payment Status</span>
                <span className={`inline-block text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase mt-1 font-mono ${
                  booking.payment_status === 'Success'
                    ? 'bg-green-100 text-[#16A34A]'
                    : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {booking.payment_status}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono block">Status</span>
                <span className="inline-block text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase mt-1 bg-green-100 text-[#16A34A] font-mono">
                  {booking.booking_status}
                </span>
              </div>
            </div>

          </div>

          {/* Buttons: Go Home, Book Another, Open WhatsApp */}
          <div className="mt-8 space-y-3">
            <button
              id="confirm-btn-whatsapp"
              onClick={handleOpenWhatsApp}
              className="w-full bg-[#16A34A] hover:bg-green-700 text-white font-bold text-xs uppercase tracking-wider py-3.5 rounded-2xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" /> Open WhatsApp
            </button>
            
            <div className="grid grid-cols-2 gap-3">
              <button
                id="confirm-btn-book-another"
                onClick={onBookAnother}
                className="w-full border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-[10px] uppercase tracking-wider py-3 rounded-2xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Book Another
              </button>
              <button
                id="confirm-btn-go-home"
                onClick={onGoHome}
                className="w-full border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-[10px] uppercase tracking-wider py-3 rounded-2xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Go Home
              </button>
            </div>
          </div>

          <div className="mt-8 flex items-center justify-center gap-1.5 text-[10px] text-slate-400 font-mono">
            <Sparkles className="w-3.5 h-3.5 text-[#16A34A] animate-pulse" /> Verified Venue Reservation Engine
          </div>
        </div>

      </motion.div>
    </div>
  );
}
