import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Star, Clock, Shield, Coffee, Car, Music, Droplet, Users, ShoppingBag, 
  MapPin, Phone, Mail, ChevronRight, Award, Flame, Sun, Sparkles
} from 'lucide-react';
import { Sport } from '../types';

interface HomeViewProps {
  sports: Sport[];
  onSelectSport: (sportName: string) => void;
  setCurrentPage: (page: 'home' | 'booking' | 'confirmation' | 'admin') => void;
}

export default function HomeView({ sports, onSelectSport, setCurrentPage }: HomeViewProps) {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  const stats = [
    { value: '500+', label: 'Happy Players', sub: 'Every week' },
    { value: '4.9', label: 'Google Rating', sub: 'From 120+ reviews', showStars: true },
    { value: 'Open Daily', label: '6 AM - 11 PM', sub: 'Including Holidays' },
  ];

  const galleryImages = [
    { url: 'https://images.unsplash.com/photo-1540747737956-378724044453?auto=format&fit=crop&q=80&w=600', span: 'col-span-2 row-span-2' },
    { url: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=600', span: 'col-span-1 row-span-1' },
    { url: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&q=80&w=600', span: 'col-span-1 row-span-2' },
    { url: 'https://images.unsplash.com/photo-1531415080290-bc98545ab2ef?auto=format&fit=crop&q=80&w=600', span: 'col-span-1 row-span-1' },
    { url: 'https://images.unsplash.com/photo-1592656094267-764a45160876?auto=format&fit=crop&q=80&w=600', span: 'col-span-2 row-span-1' },
    { url: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&q=80&w=600', span: 'col-span-1 row-span-1' },
    { url: 'https://images.unsplash.com/photo-1544698310-74ea9d1c8258?auto=format&fit=crop&q=80&w=600', span: 'col-span-1 row-span-1' },
    { url: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&q=80&w=600', span: 'col-span-1 row-span-1' },
  ];

  const pricingTiers = [
    { title: 'Morning Slots', time: '6 AM - 10 AM', price: '₹700', desc: 'Perfect for cool morning matches and starting your day with energy.', popular: false },
    { title: 'Prime Daytime', time: '10 AM - 5 PM', price: '₹900', desc: 'Standard daytime slot. Ideal for coaching, training, and tournaments.', popular: false },
    { title: 'Sunset Floodlight', time: '5 PM - 11 PM', price: '₹1,200', desc: 'Premium floodlit slots. Ultimate professional atmosphere under lights.', popular: true },
  ];

  const facilities = [
    { name: 'Spacious Parking', desc: 'Dedicated free parking for 50+ vehicles.', icon: Car },
    { name: 'Changing Rooms', desc: 'Clean, separate locker rooms for men and women.', icon: Users },
    { name: 'Modern Washrooms', desc: 'Sanitized, high-hygiene restrooms on site.', icon: Shield },
    { name: 'Pro Flood Lights', desc: 'Championship-grade non-glare LED illumination.', icon: Sun },
    { name: 'Apex Cafe', desc: 'Premium snack bar serving fresh juice and protein shakes.', icon: Coffee },
    { name: 'Pure Water', desc: 'RO filtered cold drinking water stations.', icon: Droplet },
    { name: 'Gear Rental', desc: 'High-quality bats, balls, bibs and rackets available.', icon: ShoppingBag },
    { name: 'Surround Music', desc: 'High-fidelity Bluetooth sound system.', icon: Music },
  ];

  const testimonials = [
    { name: 'Amit Verma', role: 'Captain, FC Rovers', rating: 5, comment: 'Hands down the best football turf in town! The high-density synthetic grass is extremely easy on the knees, and the floodlights are outstanding. Booking is a breeze!' },
    { name: 'Shreya Patel', role: 'Badminton Club Lead', rating: 5, comment: 'The indoor court quality is stellar. Non-slip synthetic mats and very clean locker facilities. 10/10 would recommend!' },
    { name: 'Rohan Deshmukh', role: 'Weekend Warrior', rating: 5, comment: 'We play box cricket every Sunday morning. The RO drinking water, clean changing rooms, and friendly staff make our game mornings incredibly relaxing.' },
  ];

  return (
    <div id="home-view" className="bg-[#F8FAFC]">
      {/* 1. Hero & Selection Split Section */}
      <section className="relative bg-[#F8FAFC] py-12 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column: Hero Content */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <span className="inline-block self-start px-4 py-1.5 mb-6 text-xs font-bold bg-[#FACC15] text-[#111827] rounded-full uppercase tracking-tighter">
                Premium Sports Venue
              </span>
              <h1 className="text-5xl sm:text-7xl font-extrabold leading-[1] tracking-tight mb-6 text-[#111827] uppercase">
                BOOK YOUR <br/><span className="text-[#16A34A]">TURF</span> IN SECONDS
              </h1>
              <p className="text-base sm:text-lg text-slate-500 max-w-lg mb-8 leading-relaxed">
                Experience world-class sports facilities for Football, Cricket, Badminton & more. 
                Professional floodlights, FIFA-grade turf, and premium amenities.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  id="hero-cta-book-now"
                  onClick={() => setCurrentPage('booking')}
                  className="px-10 py-5 bg-[#16A34A] hover:bg-green-700 text-white rounded-2xl font-bold text-lg shadow-lg shadow-green-200 transition-all active:scale-95 cursor-pointer"
                >
                  Book My Slot
                </button>
                <a
                  href="#pricing-section"
                  className="px-10 py-5 bg-white border-2 border-slate-200 text-[#111827] hover:bg-slate-50 rounded-2xl font-bold text-lg text-center transition-all"
                >
                  View Pricing
                </a>
              </div>
              
              {/* Statistics Bar */}
              <div className="grid grid-cols-3 gap-6 mt-12 border-t border-slate-200 pt-8 text-left">
                <div>
                  <p className="text-3xl font-black text-[#111827]">500+</p>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Active Players</p>
                </div>
                <div>
                  <p className="text-3xl font-black text-[#111827]">4.9/5</p>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">User Rating</p>
                </div>
                <div>
                  <p className="text-3xl font-black text-[#111827]">Open</p>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">6 AM - 11 PM</p>
                </div>
              </div>
            </div>

            {/* Right Column: Sport Selection Grid matching Geometric Balance */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Football, Cricket, Badminton from sports list */}
              {sports.slice(0, 3).map((sport, index) => {
                const isDark = index === 0;
                return (
                  <div 
                    key={sport.id}
                    className={`group relative overflow-hidden rounded-3xl flex flex-col justify-end p-6 min-h-[220px] transition-all hover:shadow-md ${
                      isDark 
                        ? 'bg-[#111827] text-white border-b-4 border-[#16A34A]' 
                        : 'bg-white border border-slate-200 text-[#111827]'
                    }`}
                  >
                    <div className="absolute top-4 right-4">
                      <svg className={`w-8 h-8 ${isDark ? 'text-white/20' : 'text-slate-300'}`} fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"></path>
                      </svg>
                    </div>
                    <h3 className="font-bold text-xl uppercase tracking-wide mb-1">{sport.name}</h3>
                    <p className={`font-mono text-sm ${isDark ? 'text-green-400' : 'text-slate-500'}`}>{sport.price} / HR</p>
                    <button
                      onClick={() => onSelectSport(sport.name)}
                      className={`mt-4 py-2 px-4 text-center rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        isDark 
                          ? 'bg-white/10 text-white hover:bg-[#16A34A]' 
                          : 'bg-slate-100 text-[#111827] hover:bg-[#16A34A] hover:text-white'
                      }`}
                    >
                      SELECT SPORT
                    </button>
                  </div>
                );
              })}

              {/* Pricing Overview Widget */}
              <div className="rounded-3xl bg-[#FACC15] p-6 flex flex-col justify-between text-[#111827] min-h-[220px] shadow-sm">
                <div>
                  <p className="font-black text-2xl uppercase tracking-tight">PEAK HOURS</p>
                  <p className="text-xs font-bold text-[#111827]/70 uppercase tracking-widest mt-1">Special Evening Rates Apply</p>
                </div>
                <div className="flex items-end justify-between mt-6">
                  <span className="text-xs font-extrabold uppercase tracking-widest">Starts at ₹300</span>
                  <div className="w-8 h-8 rounded-full bg-[#111827] text-white flex items-center justify-center">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3"></path>
                    </svg>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 3. Sports Listing Section */}
      <section className="py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-[#16A34A] font-extrabold text-xs uppercase tracking-widest font-mono">Arena Lineup</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111827] mt-2">Professional Grade Courts</h2>
          <p className="text-slate-500 mt-3 text-lg">Choose your discipline. Our courts are sanitized daily and built according to professional dimensions.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {sports.map((sport) => (
            <motion.div 
              key={sport.id}
              whileHover={{ y: -6 }}
              className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col h-full"
            >
              <div className="relative h-48 overflow-hidden bg-gray-100">
                <img 
                  src={sport.image} 
                  alt={sport.name} 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transform hover:scale-110 transition-transform duration-700" 
                />
                <div className="absolute top-4 left-4 bg-[#111827]/90 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-[#FACC15] fill-[#FACC15]" />
                  Premium Turf
                </div>
              </div>
              <div className="p-6 flex flex-col flex-grow">
                <h3 className="text-xl font-bold text-[#111827]">{sport.name}</h3>
                <div className="flex items-center gap-1 text-slate-500 text-xs mt-1.5 mb-5 font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Slots of {sport.duration} Minutes</span>
                </div>
                <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-mono">Standard Rate</span>
                    <span className="text-2xl font-black text-[#16A34A]">{sport.price}<span className="text-xs text-slate-400 font-normal"> /hr</span></span>
                  </div>
                  <button
                    id={`book-sport-btn-${sport.id}`}
                    onClick={() => onSelectSport(sport.name)}
                    className="bg-[#16A34A] hover:bg-green-700 text-white font-bold text-xs uppercase tracking-wider px-4 py-3 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                  >
                    Book Now
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. Pricing Tiers Section */}
      <section id="pricing-section" className="bg-[#111827] text-white py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-[#16A34A] font-extrabold text-xs uppercase tracking-widest font-mono">Transparent Tariffs</span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2">Dynamic Session Pricing</h2>
            <p className="text-slate-400 mt-3 text-lg">Simple pricing based on timing sessions. Choose a slot that matches your schedule.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricingTiers.map((tier, idx) => (
              <div 
                key={idx}
                className={`relative rounded-3xl p-8 flex flex-col justify-between border ${
                  tier.popular 
                    ? 'bg-[#111827] border-4 border-[#16A34A] shadow-2xl' 
                    : 'bg-slate-900 border-slate-800'
                }`}
              >
                {tier.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#FACC15] text-[#111827] text-[10px] font-extrabold px-4 py-1 rounded-full uppercase tracking-widest shadow-sm">
                    Most Popular
                  </span>
                )}
                <div>
                  <h3 className="text-xl font-bold uppercase tracking-wide">{tier.title}</h3>
                  <div className="inline-flex items-center gap-1.5 text-xs text-[#16A34A] mt-2 font-mono bg-green-500/10 px-2.5 py-1 rounded-md">
                    <Clock className="w-3.5 h-3.5" />
                    {tier.time}
                  </div>
                  <p className="text-sm text-slate-300 mt-4 leading-relaxed">{tier.desc}</p>
                </div>
                <div className="mt-8 pt-6 border-t border-slate-800 flex items-baseline gap-2">
                  <span className="text-4xl font-black text-white">{tier.price}</span>
                  <span className="text-xs text-slate-400 font-mono">starts at / hr</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Facilities Section */}
      <section id="facilities-section" className="py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 bg-[#F8FAFC]">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-[#16A34A] font-extrabold text-xs uppercase tracking-widest font-mono">Amenities</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111827] mt-2">Elite Level Facilities</h2>
          <p className="text-slate-500 mt-3 text-lg">We provide everything you need for a premium, hassle-free sports experience.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {facilities.map((fac, idx) => {
            const Icon = fac.icon;
            return (
              <div 
                key={idx}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-2xl bg-green-50 flex items-center justify-center text-[#16A34A] mb-5">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-[#111827]">{fac.name}</h3>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed">{fac.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Testimonials Section */}
      <section className="py-20 bg-white border-y border-slate-200 overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center relative">
          <span className="text-[#16A34A] font-extrabold text-xs uppercase tracking-widest font-mono block mb-2">Player Reviews</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111827] mb-10">What Players Are Saying</h2>
          
          <div className="min-h-[180px] flex items-center justify-center">
            <motion.div 
              key={activeTestimonial}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="bg-[#F8FAFC] rounded-3xl p-8 sm:p-12 shadow-sm border border-slate-200 max-w-2xl mx-auto text-left relative"
            >
              <div className="flex gap-1 text-[#FACC15] mb-4">
                {[...Array(testimonials[activeTestimonial].rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-[#FACC15] text-[#FACC15]" />
                ))}
              </div>
              <p className="text-slate-700 italic text-base sm:text-lg leading-relaxed">
                "{testimonials[activeTestimonial].comment}"
              </p>
              <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-4">
                <div>
                  <h4 className="font-bold text-[#111827]">{testimonials[activeTestimonial].name}</h4>
                  <p className="text-xs text-slate-500">{testimonials[activeTestimonial].role}</p>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="flex justify-center gap-2 mt-8">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                id={`testimonial-bullet-${idx}`}
                onClick={() => setActiveTestimonial(idx)}
                className={`w-3 h-3 rounded-full transition-all ${
                  activeTestimonial === idx ? 'bg-[#16A34A] w-8' : 'bg-slate-200 hover:bg-slate-300'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 7. Gallery Section */}
      <section className="py-20 sm:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-[#16A34A] font-extrabold text-xs uppercase tracking-widest font-mono">Our Arena</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111827] mt-2">Visual Showcase</h2>
          <p className="text-slate-500 mt-3 text-lg">Glance inside our ultra-modern multi-sport infrastructure.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[200px]">
          {galleryImages.map((img, idx) => (
            <div 
              key={idx} 
              className={`overflow-hidden rounded-2xl bg-slate-100 relative group cursor-pointer ${img.span}`}
            >
              <img 
                src={img.url} 
                alt="Arena" 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transform group-hover:scale-105 transition-all duration-500" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                <span className="text-white text-xs font-semibold tracking-wider uppercase flex items-center gap-1 font-mono">
                  Apex Arena <Sparkles className="w-3.5 h-3.5 text-[#FACC15] fill-[#FACC15]" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. GoogleMap Section */}
      <section className="py-12 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div>
              <span className="text-[#16A34A] font-extrabold text-xs uppercase tracking-widest font-mono">Find Us</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827] mt-1">Location & Directions</h2>
              <p className="text-slate-500 mt-4 leading-relaxed">
                Located in the prime sports hub zone, easily accessible with ample car & bike parking. Map directions linked below.
              </p>
              
              <div className="mt-8 space-y-4">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-[#111827]">Address</h4>
                    <p className="text-sm text-slate-500">Apex Sports Complex, Ring Road Sector 4, Bangalore, Karnataka - 560102</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-[#111827]">Phone</h4>
                    <p className="text-sm text-slate-500">+91 98765 43210</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-[#111827]">Email</h4>
                    <p className="text-sm text-slate-500">bookings@apexarena.com</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="lg:col-span-2 rounded-3xl overflow-hidden border border-slate-200 shadow-sm h-80 relative">
              {/* High-fidelity responsive interactive simulated vector map for gorgeous looks */}
              <iframe
                title="Apex Arena Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.925464161718!2d77.6220864!3d12.9715987!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae1670c0000001%3A0x8bae2160!2sBengaluru%2C%20Karnataka!5e0!3m2!1sen!2sin!4v1700000000000"
                className="w-full h-full border-0"
                allowFullScreen={false}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Footer Section */}
      <footer className="bg-[#111827] text-slate-400 pt-16 pb-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-[#16A34A] flex items-center justify-center text-white font-bold text-sm">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
              </div>
              <span className="font-extrabold text-white tracking-wider uppercase">APEX ARENA</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Premium multi-sport facility offering top-tier turf & courts for active sports enthusiasts. Book online in under 30 seconds.
            </p>
          </div>
          <div>
            <h4 className="text-white text-xs font-extrabold tracking-widest uppercase mb-4 font-mono">Our Sports</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#" className="hover:text-[#16A34A] transition-colors">Football Turf (7v7 & 5v5)</a></li>
              <li><a href="#" className="hover:text-[#16A34A] transition-colors">Professional Box Cricket</a></li>
              <li><a href="#" className="hover:text-[#16A34A] transition-colors">Indoor Badminton Courts</a></li>
              <li><a href="#" className="hover:text-[#16A34A] transition-colors">Outdoor Volleyball Pitches</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white text-xs font-extrabold tracking-widest uppercase mb-4 font-mono">Company</h4>
            <ul className="space-y-2 text-xs">
              <li><a href="#" className="hover:text-[#16A34A] transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-[#16A34A] transition-colors">Refund Policy</a></li>
              <li><a href="#" className="hover:text-[#16A34A] transition-colors">Terms of Service</a></li>
              <li><a href="#" className="hover:text-[#16A34A] transition-colors">Contact Support</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white text-xs font-extrabold tracking-widest uppercase mb-4 font-mono">Operational Hours</h4>
            <ul className="space-y-2 text-xs font-mono">
              <li>Monday - Sunday:</li>
              <li className="text-[#16A34A] font-extrabold">06:00 AM - 11:00 PM</li>
              <li className="text-slate-500 text-[10px]">Open on all public holidays</li>
            </ul>
          </div>
        </div>

        {/* Highlight footer bar from design */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 my-6 border-y border-slate-800 flex flex-wrap items-center justify-between gap-4 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">
          <div className="flex flex-wrap gap-6 sm:gap-8">
            <span>Parking Available</span>
            <span>Changing Rooms</span>
            <span>Cafe & Lounge</span>
            <span>Equipment Rental</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[#16A34A]">WhatsApp Support: +91 98765 43210</span>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© 2026 Apex Arena. All rights reserved. Built for single venue sports enthusiasts.</p>
          <div className="flex gap-4 mt-4 sm:mt-0">
            <span className="hover:text-slate-300 cursor-pointer">Privacy Policy</span>
            <span>•</span>
            <span className="hover:text-slate-300 cursor-pointer">Terms of Use</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
