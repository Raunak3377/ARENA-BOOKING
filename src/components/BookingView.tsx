import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Calendar as CalendarIcon, Clock, User, Phone, Mail, FileText, CheckCircle2, 
  CreditCard, ExternalLink, ArrowRight, ArrowLeft, Loader2, Sparkles, AlertTriangle
} from 'lucide-react';
import { Sport, Booking } from '../types';
import { dbService } from '../dbService';

interface BookingViewProps {
  sports: Sport[];
  initialSportName?: string | null;
  onBookingSuccess: (booking: Booking) => void;
  setCurrentPage: (page: 'home' | 'booking' | 'confirmation' | 'admin') => void;
}

export default function BookingView({ 
  sports, 
  initialSportName, 
  onBookingSuccess,
  setCurrentPage
}: BookingViewProps) {
  // Stepper state
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [fetchingSlots, setFetchingSlots] = useState(false);

  // Form selections state
  const [selectedSport, setSelectedSport] = useState<Sport | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [customerDetails, setCustomerDetails] = useState({
    name: '',
    phone: '',
    email: '',
    specialRequest: ''
  });

  // Dynamic slot status states loaded from DB
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<{ [slot: string]: string }>({}); // slot -> reason

  // Standard predefined slots
  const ALL_SLOTS = [
    "06:00", "07:00", "08:00", "09:00", "10:00", "11:00", "12:00", 
    "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", 
    "20:00", "21:00", "22:00"
  ];

  // Set initial sport if passed from Home
  useEffect(() => {
    if (initialSportName && sports.length > 0) {
      const matched = sports.find(s => s.name === initialSportName);
      if (matched) {
        setSelectedSport(matched);
        setStep(2); // Jump straight to date selection
      }
    } else if (sports.length > 0 && !selectedSport) {
      setSelectedSport(sports[0]);
    }
  }, [initialSportName, sports]);

  // Set default date to today
  useEffect(() => {
    if (!selectedDate) {
      const today = new Date().toISOString().split('T')[0];
      setSelectedDate(today);
    }
  }, [selectedDate]);

  // Load slot statuses from Firestore whenever Sport or Date changes
  useEffect(() => {
    if (selectedSport && selectedDate) {
      loadSlotStatuses();
    }
  }, [selectedSport, selectedDate]);

  const loadSlotStatuses = async () => {
    if (!selectedSport || !selectedDate) return;
    setFetchingSlots(true);
    try {
      // 1. Fetch bookings
      const bookings = await dbService.getBookings();
      // Filter active (confirmed or pending, not cancelled) bookings for this sport and date
      const activeBookings = bookings.filter(b => 
        b.sport === selectedSport.name && 
        b.date === selectedDate &&
        b.booking_status !== 'Cancelled'
      );
      setBookedSlots(activeBookings.map(b => b.slot));

      // 2. Fetch blocked slots
      const blocked = await dbService.getBlockedSlots(selectedSport.id, selectedDate);
      const blockedMap: { [slot: string]: string } = {};
      blocked.forEach(b => {
        blockedMap[b.slot] = b.reason || 'Blocked by Admin';
      });
      setBlockedSlots(blockedMap);
    } catch (err) {
      console.error("Error loading slot statuses:", err);
    } finally {
      setFetchingSlots(false);
    }
  };

  // Generate date array for the next 30 days
  const getNext30Days = () => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 30; i++) {
      const futureDate = new Date(today);
      futureDate.setDate(today.getDate() + i);
      
      const yyyy = futureDate.getFullYear();
      const mm = String(futureDate.getMonth() + 1).padStart(2, '0');
      const dd = String(futureDate.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}-${mm}-${dd}`;
      
      const dayName = futureDate.toLocaleDateString('en-US', { weekday: 'short' });
      const dayNum = futureDate.getDate();
      const monthName = futureDate.toLocaleDateString('en-US', { month: 'short' });

      dates.push({
        dateStr,
        dayName,
        dayNum,
        monthName,
        isToday: i === 0
      });
    }
    return dates;
  };

  const nextStep = () => {
    if (step === 1 && !selectedSport) return;
    if (step === 2 && !selectedDate) return;
    if (step === 3 && !selectedSlot) return;
    if (step === 4) {
      if (!customerDetails.name.trim() || !customerDetails.phone.trim() || !customerDetails.email.trim()) {
        alert('Please fill out all required fields.');
        return;
      }
    }
    setStep(step + 1);
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  const generateBookingId = () => {
    const prefix = selectedSport ? selectedSport.id.substring(0, 2).toUpperCase() : 'AP';
    const rand = Math.floor(100000 + Math.random() * 900000);
    return `${prefix}-${rand}`;
  };

  const handleCreateBooking = async (payOnline: boolean) => {
    if (!selectedSport) return;
    setLoading(true);

    const bookingId = generateBookingId();
    const amount = selectedSport.price;

    const newBooking: Booking = {
      id: bookingId,
      customer_name: customerDetails.name,
      phone: customerDetails.phone,
      email: customerDetails.email,
      sport: selectedSport.name,
      date: selectedDate,
      slot: selectedSlot,
      amount: amount,
      payment_status: payOnline ? 'Success' : 'Pending',
      booking_status: 'Confirmed',
      created_at: new Date().toISOString(),
      special_request: customerDetails.specialRequest || undefined
    };

    try {
      await dbService.createBooking(newBooking);
      setLoading(false);
      onBookingSuccess(newBooking);
    } catch (err) {
      console.error("Booking creation failed:", err);
      alert("Something went wrong while booking. Please try again.");
      setLoading(false);
    }
  };

  const handleWhatsAppBooking = async () => {
    if (!selectedSport) return;
    
    // Create WhatsApp link based on requested template:
    // Hello, I would like to book {{sport}} on {{date}} at {{time}}. My Name is {{name}}.
    const templateMsg = `Hello, I would like to book ${selectedSport.name} on ${selectedDate} at ${selectedSlot}. My Name is ${customerDetails.name}.`;
    const whatsappNum = '+919876543210'; // Fallback / mock venue number
    const encodedMsg = encodeURIComponent(templateMsg);
    const whatsappUrl = `https://wa.me/${whatsappNum}?text=${encodedMsg}`;

    // First save the booking to our database as Pending status
    await handleCreateBooking(false);

    // Then launch WhatsApp
    window.open(whatsappUrl, '_blank');
  };

  // Helper to format slot output nicely (e.g. 10:00 AM - 11:00 AM)
  const formatSlotTimeRange = (startTime: string) => {
    const [hrs, mins] = startTime.split(':').map(Number);
    const endHrs = hrs + 1;
    const formatAmPm = (h: number) => {
      const ampm = h >= 12 ? 'PM' : 'AM';
      const displayH = h % 12 || 12;
      return `${displayH}:${mins.toString().padStart(2, '0')} ${ampm}`;
    };
    return `${formatAmPm(hrs)} - ${formatAmPm(endHrs)}`;
  };

  const dateList = getNext30Days();

  // Progress steps
  const stepsInfo = [
    { num: 1, label: 'Sport' },
    { num: 2, label: 'Date' },
    { num: 3, label: 'Time' },
    { num: 4, label: 'Details' },
    { num: 5, label: 'Review' },
    { num: 6, label: 'Payment' }
  ];

  return (
    <div id="booking-flow" className="min-h-screen py-12 px-4 sm:px-6 lg:px-8 bg-[#F8FAFC] flex items-center justify-center">
      <div className="max-w-4xl w-full bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden flex flex-col md:flex-row animate-fadeIn">
        
        {/* Left Side: Summary Card & Dynamic Info */}
        <div className="md:w-1/3 bg-[#111827] text-white p-8 flex flex-col justify-between border-r border-slate-800">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/15 border border-green-500/20 text-[#16A34A] text-xs font-mono mb-6">
              <Sparkles className="w-3.5 h-3.5" /> Instant Booking
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-white mb-2">Reserve Venue</h2>
            <p className="text-xs text-slate-400 leading-relaxed mb-8">
              Complete the quick checkout process to reserve your arena slot under 30 seconds.
            </p>

            {/* Selected Booking summary items */}
            <div className="space-y-6">
              {selectedSport && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-[#16A34A] font-bold text-xs font-mono shrink-0">
                    S
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-mono">Sport</span>
                    <span className="text-sm font-semibold text-white">{selectedSport.name}</span>
                  </div>
                </div>
              )}

              {selectedDate && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-[#16A34A] font-bold text-xs font-mono shrink-0">
                    D
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-mono">Date</span>
                    <span className="text-sm font-semibold text-white">
                      {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              )}

              {selectedSlot && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-[#16A34A] font-bold text-xs font-mono shrink-0">
                    T
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest block font-mono">Time Slot</span>
                    <span className="text-sm font-semibold text-white">{formatSlotTimeRange(selectedSlot)}</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {selectedSport && (
            <div className="mt-8 pt-6 border-t border-slate-800">
              <div className="flex justify-between items-baseline mb-1">
                <span className="text-xs text-slate-400">Total Price:</span>
                <span className="text-2xl font-black text-[#16A34A]">₹{selectedSport.price}</span>
              </div>
              <p className="text-[10px] text-slate-500 font-mono">Includes floodlights and lockers.</p>
            </div>
          )}
        </div>

        {/* Right Side: Step Contents */}
        <div className="flex-1 p-8 sm:p-10 flex flex-col justify-between">
          
          {/* Multi-step progress bar */}
          <div className="mb-10">
            <div className="flex justify-between items-center mb-4">
              <span className="text-xs font-bold text-[#16A34A] uppercase tracking-widest font-mono">
                Step {step} of 6
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono">
                {stepsInfo[step - 1].label}
              </span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden flex gap-0.5">
              {stepsInfo.map((s) => (
                <div 
                  key={s.num}
                  className={`h-full flex-1 transition-all duration-300 rounded-full ${
                    step >= s.num ? 'bg-[#16A34A]' : 'bg-slate-100'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Steps Switchboard */}
          <div className="flex-grow mb-8 min-h-[300px]">
            {/* Step 1: Choose Sport */}
            {step === 1 && (
              <motion.div 
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4 animate-fadeIn"
              >
                <div className="mb-4">
                  <h3 className="text-lg font-bold text-gray-900">Select Sport Arena</h3>
                  <p className="text-xs text-gray-500">Pick the discipline you want to reserve slots for.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {sports.map((sport) => {
                    const isSelected = selectedSport?.id === sport.id;
                    return (
                      <button
                        key={sport.id}
                        id={`step1-sport-option-${sport.id}`}
                        onClick={() => setSelectedSport(sport)}
                        className={`p-4 rounded-2xl border text-left flex items-center gap-4 transition-all cursor-pointer ${
                          isSelected 
                            ? 'border-[#16A34A] bg-green-50/30 shadow-sm' 
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <img 
                          src={sport.image} 
                          alt={sport.name} 
                          referrerPolicy="no-referrer"
                          className="w-14 h-14 rounded-xl object-cover" 
                        />
                        <div>
                          <span className="text-sm font-bold text-[#111827] block">{sport.name}</span>
                          <span className="text-xs text-[#16A34A] font-bold block mt-0.5">₹{sport.price} / hour</span>
                          <span className="text-[10px] text-slate-400 block mt-0.5">{sport.duration} min duration</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Step 2: Select Date */}
            {step === 2 && (
              <motion.div 
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-lg font-bold text-gray-900">Select Date</h3>
                  <p className="text-xs text-gray-500">Bookings are open up to 30 days in advance.</p>
                </div>
                
                <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 max-h-[240px] overflow-y-auto pr-1">
                  {dateList.map((item) => {
                    const isSelected = selectedDate === item.dateStr;
                    return (
                      <button
                        key={item.dateStr}
                        id={`step2-date-option-${item.dateStr}`}
                        onClick={() => setSelectedDate(item.dateStr)}
                        className={`py-3 px-1.5 rounded-xl border flex flex-col items-center justify-center transition-all cursor-pointer ${
                          isSelected 
                            ? 'bg-[#16A34A] border-[#16A34A] text-white shadow-md' 
                            : 'border-slate-200 hover:border-slate-300 bg-white text-slate-700'
                        }`}
                      >
                        <span className={`text-[9px] font-extrabold uppercase tracking-widest ${isSelected ? 'text-green-100' : 'text-slate-400'}`}>
                          {item.dayName}
                        </span>
                        <span className="text-base font-extrabold mt-0.5">
                          {item.dayNum}
                        </span>
                        <span className={`text-[9px] font-semibold ${isSelected ? 'text-green-100' : 'text-slate-400'}`}>
                          {item.monthName}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Step 3: Select Time Slot */}
            {step === 3 && (
              <motion.div 
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Available Time Slots</h3>
                    <p className="text-xs text-gray-500">Pick a session. Prices vary according to prime evening sessions.</p>
                  </div>
                  {fetchingSlots && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#16A34A]" />
                      Checking live slots...
                    </div>
                  )}
                </div>

                {/* Status legend */}
                <div className="flex gap-4 text-[10px] font-bold text-slate-500 border-b border-slate-100 pb-3 font-mono uppercase tracking-wider">
                  <div className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-white border border-slate-300 block" /> Available
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-100 border border-red-200 block" /> Booked
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-200 border border-slate-300 block" /> Blocked
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[220px] overflow-y-auto pr-1">
                  {ALL_SLOTS.map((slot) => {
                    const isBooked = bookedSlots.includes(slot);
                    const isBlocked = !!blockedSlots[slot];
                    const isSelected = selectedSlot === slot;

                    let status: 'Available' | 'Booked' | 'Blocked' = 'Available';
                    if (isBooked) status = 'Booked';
                    else if (isBlocked) status = 'Blocked';

                    return (
                      <button
                        key={slot}
                        id={`step3-slot-option-${slot.replace(':', '')}`}
                        disabled={status !== 'Available'}
                        onClick={() => setSelectedSlot(slot)}
                        className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#16A34A] border-[#16A34A] text-white shadow-md'
                            : status === 'Booked'
                            ? 'bg-red-50 border-red-100 text-red-400 cursor-not-allowed opacity-70'
                            : status === 'Blocked'
                            ? 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
                            : 'border-slate-200 hover:border-slate-300 bg-white text-slate-800'
                        }`}
                      >
                        <span className="text-sm font-extrabold block">
                          {slot}
                        </span>
                        <span className={`text-[9px] block font-mono mt-0.5 uppercase ${
                          isSelected ? 'text-green-100' : 'text-slate-400'
                        }`}>
                          {status === 'Blocked' ? blockedSlots[slot] || 'Blocked' : status}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Step 4: Personal Details */}
            {step === 4 && (
              <motion.div 
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-lg font-bold text-[#111827]">Your Contact Details</h3>
                  <p className="text-xs text-slate-500">Provide real contact credentials for verification & confirmation receipts.</p>
                </div>

                <div className="space-y-4">
                  <div className="relative">
                    <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-1 font-mono">Full Name *</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        required
                        id="form-customer-name"
                        value={customerDetails.name}
                        onChange={(e) => setCustomerDetails({ ...customerDetails, name: e.target.value })}
                        placeholder="John Doe"
                        className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#111827] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A] transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="relative">
                      <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-1 font-mono">Phone Number *</label>
                      <div className="relative">
                        <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="tel"
                          required
                          id="form-customer-phone"
                          value={customerDetails.phone}
                          onChange={(e) => setCustomerDetails({ ...customerDetails, phone: e.target.value })}
                          placeholder="+91 9876543210"
                          className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#111827] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A] transition-all"
                        />
                      </div>
                    </div>

                    <div className="relative">
                      <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-1 font-mono">Email Address *</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="email"
                          required
                          id="form-customer-email"
                          value={customerDetails.email}
                          onChange={(e) => setCustomerDetails({ ...customerDetails, email: e.target.value })}
                          placeholder="johndoe@example.com"
                          className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#111827] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A] transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="relative">
                    <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-1 font-mono">Special Request (Optional)</label>
                    <div className="relative">
                      <FileText className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                      <textarea
                        id="form-customer-request"
                        value={customerDetails.specialRequest}
                        onChange={(e) => setCustomerDetails({ ...customerDetails, specialRequest: e.target.value })}
                        placeholder="E.g., Need bibs, football water bottles, coaching assistance, tournament organization..."
                        rows={3}
                        className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#111827] focus:outline-none focus:border-[#16A34A] focus:ring-1 focus:ring-[#16A34A] transition-all"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 5: Booking Summary */}
            {step === 5 && (
              <motion.div 
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-lg font-bold text-[#111827]">Review Booking Details</h3>
                  <p className="text-xs text-slate-500">Please review all data carefully before making the reservation.</p>
                </div>

                <div className="bg-[#F8FAFC] rounded-2xl p-6 border border-slate-200 space-y-4 text-sm">
                  <div className="grid grid-cols-2 gap-y-3">
                    <span className="text-slate-400 font-medium">Selected Sport:</span>
                    <span className="font-bold text-[#111827] text-right">{selectedSport?.name}</span>

                    <span className="text-slate-400 font-medium">Date:</span>
                    <span className="font-bold text-[#111827] text-right">
                      {selectedDate && new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>

                    <span className="text-slate-400 font-medium">Time Slot:</span>
                    <span className="font-bold text-[#111827] text-right">{selectedSlot && formatSlotTimeRange(selectedSlot)}</span>

                    <span className="text-slate-400 font-medium">Full Name:</span>
                    <span className="font-bold text-[#111827] text-right">{customerDetails.name}</span>

                    <span className="text-slate-400 font-medium">Phone / Email:</span>
                    <span className="font-bold text-[#111827] text-right">{customerDetails.phone} / {customerDetails.email}</span>
                  </div>

                  {customerDetails.specialRequest && (
                    <div className="pt-3 border-t border-slate-200">
                      <span className="text-[10px] font-bold text-slate-400 block uppercase font-mono mb-1">Special Request Note</span>
                      <p className="text-xs text-slate-600 bg-white border border-slate-200 p-3 rounded-xl">{customerDetails.specialRequest}</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Step 6: Dummy Payment */}
            {step === 6 && (
              <motion.div 
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <div>
                  <h3 className="text-lg font-bold text-[#111827]">Secure Checkout</h3>
                  <p className="text-xs text-slate-500">Select payment method. Live payment integrations are coming soon.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Pay Online Option */}
                  <div className="border border-slate-200 bg-[#F8FAFC] rounded-2xl p-6 flex flex-col justify-between">
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-[#16A34A] mb-4">
                        <CreditCard className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-[#111827]">Pay Online (Mock)</h4>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        Complete your reservation instantly using our secure mock gateway. Success popup will load.
                      </p>
                    </div>
                    <button
                      id="payment-pay-online-btn"
                      disabled={loading}
                      onClick={() => handleCreateBooking(true)}
                      className="w-full bg-[#16A34A] hover:bg-green-700 text-white font-bold text-xs uppercase tracking-wider py-3 rounded-xl transition-all mt-6 flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                    >
                      {loading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>Pay Online <ArrowRight className="w-3.5 h-3.5" /></>
                      )}
                    </button>
                  </div>

                  {/* Book via WhatsApp Option */}
                  <div className="border border-slate-200 bg-[#F8FAFC] rounded-2xl p-6 flex flex-col justify-between">
                    <div>
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-[#16A34A] mb-4">
                        <Phone className="w-5 h-5" />
                      </div>
                      <h4 className="font-bold text-[#111827]">Book via WhatsApp</h4>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        Book direct via WhatsApp! This generates a pre-filled booking order message for the owner.
                      </p>
                    </div>
                    <button
                      id="payment-pay-whatsapp-btn"
                      disabled={loading}
                      onClick={handleWhatsAppBooking}
                      className="w-full bg-[#16A34A] hover:bg-green-700 text-white font-bold text-xs uppercase tracking-wider py-3 rounded-xl transition-all mt-6 flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                    >
                      {loading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>WhatsApp Book <ExternalLink className="w-3.5 h-3.5" /></>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex gap-2 items-center text-xs text-slate-500 bg-[#F8FAFC] p-3 rounded-xl border border-slate-200 font-mono mt-4">
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] shrink-0" />
                  <span>Success message: Booking Successful! Payment Integration Coming Soon.</span>
                </div>
              </motion.div>
            )}
          </div>

          {/* Stepper Navigation Buttons */}
          <div className="flex justify-between items-center border-t border-slate-200 pt-6">
            {step > 1 && step < 6 ? (
              <button
                id="booking-prev-step-btn"
                onClick={prevStep}
                className="flex items-center gap-1 text-sm font-bold uppercase tracking-wider text-slate-500 hover:text-[#111827] hover:bg-slate-50 px-4 py-2.5 rounded-xl transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
            ) : (
              <div />
            )}

            {step < 6 ? (
              <button
                id="booking-next-step-btn"
                onClick={nextStep}
                disabled={
                  (step === 1 && !selectedSport) ||
                  (step === 2 && !selectedDate) ||
                  (step === 3 && !selectedSlot) ||
                  (step === 4 && (!customerDetails.name.trim() || !customerDetails.phone.trim() || !customerDetails.email.trim()))
                }
                className="flex items-center gap-1.5 bg-[#16A34A] hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-xl transition-all shadow-sm hover:scale-[1.02] active:scale-95 cursor-pointer"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div />
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
