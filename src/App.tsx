import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import HomeView from './components/HomeView';
import BookingView from './components/BookingView';
import ConfirmationView from './components/ConfirmationView';
import AdminDashboardView from './components/AdminDashboardView';
import { dbService } from './dbService';
import { Sport, Booking } from './types';
import { Loader2, Award } from 'lucide-react';

export default function App() {
  const [currentPage, setCurrentPage] = useState<'home' | 'booking' | 'confirmation' | 'admin'>('home');
  const [sports, setSports] = useState<Sport[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Selection states across views
  const [preSelectedSportName, setPreSelectedSportName] = useState<string | null>(null);
  const [latestBooking, setLatestBooking] = useState<Booking | null>(null);

  // Initialize and fetch sports on mount
  useEffect(() => {
    fetchInitialSports();
  }, []);

  const fetchInitialSports = async () => {
    try {
      const data = await dbService.getSports();
      setSports(data);
    } catch (err) {
      console.error("Failed to load sports data:", err);
    } finally {
      setLoading(false);
    }
  };

  // Listen to hash changes for simple routing support
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#/booking') {
        setCurrentPage('booking');
      } else if (hash === '#/admin') {
        setCurrentPage('admin');
      } else if (hash === '#/confirmation' && latestBooking) {
        setCurrentPage('confirmation');
      } else {
        setCurrentPage('home');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    // Call once on load
    handleHashChange();

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, [latestBooking]);

  // Sync state page changes back to URL hashes
  const handlePageChange = (page: 'home' | 'booking' | 'confirmation' | 'admin') => {
    setCurrentPage(page);
    if (page === 'home') {
      window.location.hash = '#/';
    } else {
      window.location.hash = `#/${page}`;
    }
  };

  // Direct CTA selection callback
  const handleSelectSportFromHome = (sportName: string) => {
    setPreSelectedSportName(sportName);
    handlePageChange('booking');
  };

  const handleBookingCompleted = (booking: Booking) => {
    setLatestBooking(booking);
    setPreSelectedSportName(null); // Clear pre-selection
    handlePageChange('confirmation');
  };

  const handleBookAnother = () => {
    setLatestBooking(null);
    setPreSelectedSportName(null);
    handlePageChange('booking');
  };

  const handleGoHome = () => {
    setLatestBooking(null);
    setPreSelectedSportName(null);
    handlePageChange('home');
  };

  // Render main layout based on state
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans selection:bg-green-100 selection:text-green-800">
      
      {/* 1. Global Sticky Navbar */}
      <Navbar currentPage={currentPage} setCurrentPage={handlePageChange} />

      {/* 2. Main Area with Loader fallback */}
      <main className="flex-grow">
        {loading ? (
          <div className="min-h-[70vh] flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-green-50 flex items-center justify-center text-green-600 mb-6 shadow-md shadow-green-100">
              <Award className="w-9 h-9 animate-bounce" />
            </div>
            <h2 className="text-lg font-bold text-gray-900 tracking-tight">Apex Arena Systems</h2>
            <p className="text-xs text-gray-400 mt-1 max-w-xs">Establishing connection to database and seeding initial court records...</p>
            <Loader2 className="w-6 h-6 text-green-600 animate-spin mt-6" />
          </div>
        ) : (
          <div className="animate-fadeIn">
            {currentPage === 'home' && (
              <HomeView 
                sports={sports} 
                onSelectSport={handleSelectSportFromHome} 
                setCurrentPage={handlePageChange} 
              />
            )}
            
            {currentPage === 'booking' && (
              <BookingView 
                sports={sports} 
                initialSportName={preSelectedSportName} 
                onBookingSuccess={handleBookingCompleted}
                setCurrentPage={handlePageChange}
              />
            )}
            
            {currentPage === 'confirmation' && (
              <ConfirmationView 
                booking={latestBooking} 
                onGoHome={handleGoHome} 
                onBookAnother={handleBookAnother} 
              />
            )}
            
            {currentPage === 'admin' && (
              <AdminDashboardView 
                sports={sports} 
                onRefreshSports={fetchInitialSports} 
              />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
