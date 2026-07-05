import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Lock, LayoutDashboard, Calendar, Settings, Users, ArrowRight, TrendingUp, 
  Check, X, RefreshCw, Plus, Trash, ShieldAlert, Download, Search, Edit2, Info, Sparkles, Loader2
} from 'lucide-react';
import { Sport, Booking, BlockedSlot } from '../types';
import { dbService } from '../dbService';

interface AdminDashboardViewProps {
  sports: Sport[];
  onRefreshSports: () => Promise<void>;
}

export default function AdminDashboardView({ sports, onRefreshSports }: AdminDashboardViewProps) {
  // Login State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState('');
  const [loginError, setLoginError] = useState('');

  // Tab State
  const [activeTab, setActiveTab] = useState<'overview' | 'slots' | 'sports' | 'customers'>('overview');

  // Firestore Data State
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    todayCount: 0,
    upcomingCount: 0,
    totalRevenue: 0,
    cancelledCount: 0
  });

  // Slot Blocker specific states
  const [blockSportId, setBlockSportId] = useState('');
  const [blockDate, setBlockDate] = useState('');
  const [blockedSlotsForDate, setBlockedSlotsForDate] = useState<{ [slot: string]: string }>({});
  const [blockReason, setBlockReason] = useState('');
  const [selectedSlotToBlock, setSelectedSlotToBlock] = useState('');

  // Sports Editor specific states
  const [editingSportId, setEditingSportId] = useState<string | null>(null);
  const [sportForm, setSportForm] = useState({
    id: '',
    name: '',
    price: 0,
    duration: 60,
    image: ''
  });
  const [showAddSport, setShowAddSport] = useState(false);

  // Search filter
  const [searchTerm, setSearchTerm] = useState('');

  // Standard pre-defined slots
  const ALL_SLOTS = [
    "06:00", "07:00", "08:00", "09:00", "10:00", "11:00", "12:00", 
    "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00", 
    "20:00", "21:00", "22:00"
  ];

  // Check login on load
  useEffect(() => {
    const isAuth = sessionStorage.getItem('admin_authenticated') === 'true';
    if (isAuth) {
      setIsAuthenticated(true);
    }
  }, []);

  // Set default states for slots tab
  useEffect(() => {
    if (sports.length > 0 && !blockSportId) {
      setBlockSportId(sports[0].id);
    }
    if (!blockDate) {
      setBlockDate(new Date().toISOString().split('T')[0]);
    }
  }, [sports]);

  // Load bookings and calculate stats
  useEffect(() => {
    if (isAuthenticated) {
      loadBookings();
    }
  }, [isAuthenticated]);

  // Load blocked slots whenever blockSportId or blockDate changes
  useEffect(() => {
    if (isAuthenticated && blockSportId && blockDate) {
      loadBlockedSlots();
    }
  }, [isAuthenticated, blockSportId, blockDate]);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const data = await dbService.getBookings();
      setBookings(data);
      calculateStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadBlockedSlots = async () => {
    try {
      const data = await dbService.getBlockedSlots(blockSportId, blockDate);
      const mapped: { [slot: string]: string } = {};
      data.forEach((b) => {
        mapped[b.slot] = b.reason || 'Blocked';
      });
      setBlockedSlotsForDate(mapped);
    } catch (err) {
      console.error(err);
    }
  };

  const calculateStats = (bookingsData: Booking[]) => {
    const todayStr = new Date().toISOString().split('T')[0];
    
    let todayCount = 0;
    let upcomingCount = 0;
    let totalRevenue = 0;
    let cancelledCount = 0;

    bookingsData.forEach((b) => {
      if (b.booking_status === 'Cancelled') {
        cancelledCount++;
      } else {
        // Confirmed or Pending
        if (b.date === todayStr) {
          todayCount++;
        } else if (b.date > todayStr) {
          upcomingCount++;
        }
        
        if (b.payment_status === 'Success') {
          totalRevenue += b.amount;
        }
      }
    });

    setStats({ todayCount, upcomingCount, totalRevenue, cancelledCount });
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // PIN logic
    if (pin === '1234' || pin === 'admin123') {
      sessionStorage.setItem('admin_authenticated', 'true');
      setIsAuthenticated(true);
      setLoginError('');
    } else {
      setLoginError('Invalid Administrator PIN. Please try again.');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('admin_authenticated');
    setIsAuthenticated(false);
    setPin('');
  };

  // Modify booking status
  const handleUpdateStatus = async (bookingId: string, status: 'Confirmed' | 'Cancelled', payStatus?: 'Success' | 'Pending') => {
    try {
      const updates: Partial<Booking> = { booking_status: status };
      if (payStatus) {
        updates.payment_status = payStatus;
      }
      await dbService.updateBooking(bookingId, updates);
      await loadBookings();
    } catch (err) {
      console.error("Failed to update booking:", err);
    }
  };

  // Block selected slot
  const handleBlockSlot = async () => {
    if (!selectedSlotToBlock) return;
    try {
      await dbService.blockSlot(blockSportId, blockDate, selectedSlotToBlock, blockReason || 'Maintenance Work');
      setBlockReason('');
      setSelectedSlotToBlock('');
      await loadBlockedSlots();
    } catch (err) {
      console.error(err);
    }
  };

  // Unblock selected slot
  const handleUnblockSlot = async (slot: string) => {
    try {
      await dbService.unblockSlot(blockSportId, blockDate, slot);
      await loadBlockedSlots();
    } catch (err) {
      console.error(err);
    }
  };

  // Save (Create/Update) Sport
  const handleSaveSport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sportForm.id || !sportForm.name) return;
    
    try {
      await dbService.saveSport(sportForm);
      await onRefreshSports();
      setShowAddSport(false);
      setEditingSportId(null);
      setSportForm({ id: '', name: '', price: 0, duration: 60, image: '' });
    } catch (err) {
      console.error(err);
    }
  };

  // Trigger editing sport
  const startEditSport = (sport: Sport) => {
    setEditingSportId(sport.id);
    setSportForm(sport);
    setShowAddSport(true);
  };

  // Delete Sport
  const handleDeleteSport = async (id: string) => {
    if (confirm("Are you sure you want to delete this sport? Doing so will remove it from the platform.")) {
      try {
        await dbService.deleteSport(id);
        await onRefreshSports();
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Export Bookings to CSV
  const handleExportCSV = () => {
    if (bookings.length === 0) return;
    
    const headers = ['Booking ID', 'Customer Name', 'Phone', 'Email', 'Sport', 'Date', 'Time Slot', 'Amount Paid', 'Payment Status', 'Booking Status', 'Created At'];
    const csvRows = [headers.join(',')];

    bookings.forEach((b) => {
      const row = [
        `"${b.id}"`,
        `"${b.customer_name.replace(/"/g, '""')}"`,
        `"${b.phone}"`,
        `"${b.email}"`,
        `"${b.sport}"`,
        `"${b.date}"`,
        `"${b.slot}"`,
        b.amount,
        `"${b.payment_status}"`,
        `"${b.booking_status}"`,
        `"${b.created_at}"`
      ];
      csvRows.push(row.join(','));
    });

    const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `bookings_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculate unique customers and their total spend
  const getCustomerDatabase = () => {
    const customersMap: { [email: string]: { name: string; phone: string; email: string; totalSpend: number; bookingsCount: number } } = {};
    
    bookings.forEach((b) => {
      const emailKey = b.email.toLowerCase().trim();
      if (!customersMap[emailKey]) {
        customersMap[emailKey] = {
          name: b.customer_name,
          phone: b.phone,
          email: b.email,
          totalSpend: 0,
          bookingsCount: 0
        };
      }
      
      customersMap[emailKey].bookingsCount++;
      if (b.payment_status === 'Success' && b.booking_status !== 'Cancelled') {
        customersMap[emailKey].totalSpend += b.amount;
      }
    });

    return Object.values(customersMap).sort((a, b) => b.totalSpend - a.totalSpend);
  };

  const filteredBookings = bookings.filter((b) => {
    const matchSearch = 
      b.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.sport.toLowerCase().includes(searchTerm.toLowerCase());
    return matchSearch;
  });

  const customers = getCustomerDatabase();

  // ----------------------------------------------------
  // UN-AUTHENTICATED LOGIN SCREEN
  // ----------------------------------------------------
  if (!isAuthenticated) {
    return (
      <div id="admin-login-screen" className="min-h-screen py-16 px-4 bg-gray-50 flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white rounded-3xl border border-gray-100 shadow-xl overflow-hidden"
        >
          <div className="h-2 w-full bg-green-600" />
          <div className="p-8 sm:p-10">
            <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600 mx-auto mb-6">
              <Lock className="w-6 h-6 animate-pulse" />
            </div>
            
            <h1 className="text-xl font-black text-center text-gray-900 tracking-tight">Admin Authentication</h1>
            <p className="text-xs text-center text-gray-400 mt-1">Provide credentials to access revenue and slot configurations.</p>
            
            <form onSubmit={handleLogin} className="mt-8 space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 tracking-wider block mb-1.5 font-mono">Administrator PIN / Password</label>
                <input
                  type="password"
                  id="admin-password-input"
                  required
                  placeholder="Enter administrator PIN"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl py-2.5 px-4 text-sm text-gray-900 text-center font-mono focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 transition-all tracking-widest"
                />
              </div>

              {loginError && (
                <p className="text-xs text-red-600 font-semibold text-center">{loginError}</p>
              )}

              <button
                type="submit"
                id="admin-login-submit"
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold text-sm py-3 rounded-xl transition-all shadow-sm hover:scale-[1.01] active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
              >
                Unlock Workspace <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-gray-50 flex items-start gap-2 bg-green-50/50 p-4 rounded-xl border border-green-100">
              <Info className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
              <div className="text-[11px] text-green-800 leading-relaxed font-medium">
                <span className="font-extrabold">Demo Testing Credentials:</span> Use standard demo code <span className="font-bold underline text-green-900">1234</span> or <span className="font-bold underline text-green-900">admin123</span> to bypass and unlock.
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // ----------------------------------------------------
  // AUTHENTICATED ADMIN CONTROL HUB
  // ----------------------------------------------------
  return (
    <div id="admin-workspace" className="min-h-screen bg-[#F8FAFC]">
      {/* Admin Title Banner */}
      <div className="bg-gray-900 text-white py-6 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-600 flex items-center justify-center text-white">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight flex items-center gap-1.5">
                Apex Control Center
                <span className="text-[9px] font-bold bg-green-500/10 border border-green-500/20 text-green-400 uppercase tracking-widest px-2 py-0.5 rounded-md font-mono">
                  Owner Admin
                </span>
              </h1>
              <p className="text-[10px] text-gray-400">Manage real-time bookings, court tariffs, and holiday blocks.</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={loadBookings}
              className="border border-gray-800 hover:border-gray-700 bg-gray-950 text-gray-300 hover:text-white p-2.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Synchronize DB
            </button>
            <button
              id="admin-logout-btn"
              onClick={handleLogout}
              className="bg-red-950 hover:bg-red-900 text-red-200 hover:text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all"
            >
              Logout Session
            </button>
          </div>
        </div>
      </div>

      {/* Admin Tabs Panel */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <div className="flex border-b border-gray-200 overflow-x-auto gap-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 px-4 font-bold text-xs tracking-wider uppercase border-b-2 font-mono whitespace-nowrap transition-all ${
              activeTab === 'overview' 
                ? 'border-green-600 text-green-600' 
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            Overview & Bookings
          </button>
          <button
            onClick={() => setActiveTab('slots')}
            className={`py-3 px-4 font-bold text-xs tracking-wider uppercase border-b-2 font-mono whitespace-nowrap transition-all ${
              activeTab === 'slots' 
                ? 'border-green-600 text-green-600' 
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            Blocked Slots & Holidays
          </button>
          <button
            onClick={() => setActiveTab('sports')}
            className={`py-3 px-4 font-bold text-xs tracking-wider uppercase border-b-2 font-mono whitespace-nowrap transition-all ${
              activeTab === 'sports' 
                ? 'border-green-600 text-green-600' 
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            Sports & Tariff Rules
          </button>
          <button
            onClick={() => setActiveTab('customers')}
            className={`py-3 px-4 font-bold text-xs tracking-wider uppercase border-b-2 font-mono whitespace-nowrap transition-all ${
              activeTab === 'customers' 
                ? 'border-green-600 text-green-600' 
                : 'border-transparent text-gray-500 hover:text-gray-900'
            }`}
          >
            Players Directory
          </button>
        </div>

        {/* Dynamic Tab Contents */}
        <div className="py-8">
          
          {/* ==================================================== */}
          {/* OVERVIEW TAB */}
          {/* ==================================================== */}
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-fadeIn">
              
              {/* Stat Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* Stat Card 1: Today's Bookings */}
                <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[10px] text-gray-400 font-bold uppercase font-mono tracking-widest">Today's Bookings</span>
                    <span className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center text-green-600 text-xs font-bold">1D</span>
                  </div>
                  <span className="text-3xl font-black text-gray-900 block">{stats.todayCount}</span>
                  <p className="text-[10px] text-gray-400 mt-1">Confirmed for today's slots</p>
                </div>

                {/* Stat Card 2: Upcoming Bookings */}
                <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[10px] text-gray-400 font-bold uppercase font-mono tracking-widest">Upcoming</span>
                    <span className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center text-green-600 text-xs font-bold">30D</span>
                  </div>
                  <span className="text-3xl font-black text-gray-900 block">{stats.upcomingCount}</span>
                  <p className="text-[10px] text-gray-400 mt-1">Active scheduled bookings</p>
                </div>

                {/* Stat Card 3: Total Revenue */}
                <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[10px] text-gray-400 font-bold uppercase font-mono tracking-widest">Revenue</span>
                    <TrendingUp className="w-4 h-4 text-green-600" />
                  </div>
                  <span className="text-3xl font-black text-green-600 block">₹{stats.totalRevenue}</span>
                  <p className="text-[10px] text-gray-400 mt-1">From fully paid success slots</p>
                </div>

                {/* Stat Card 4: Cancelled Bookings */}
                <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[10px] text-gray-400 font-bold uppercase font-mono tracking-widest">Cancelled</span>
                    <span className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center text-red-600 text-xs font-bold">ERR</span>
                  </div>
                  <span className="text-3xl font-black text-red-600 block">{stats.cancelledCount}</span>
                  <p className="text-[10px] text-gray-400 mt-1">Voided session bookings</p>
                </div>

              </div>

              {/* Bookings Table Controller */}
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-50 flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div>
                    <h2 className="text-base font-bold text-gray-900">Live Booking Logs</h2>
                    <p className="text-xs text-gray-400">View customer data details, mark payments, and handle statuses.</p>
                  </div>
                  
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    {/* Search Field */}
                    <div className="relative flex-1 sm:flex-none">
                      <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search reference, player..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-gray-50 border border-gray-200 text-xs py-2 pl-9 pr-4 rounded-xl w-full sm:w-56 focus:outline-none focus:bg-white"
                      />
                    </div>
                    
                    <button
                      onClick={handleExportCSV}
                      className="bg-green-600 hover:bg-green-700 text-white font-bold text-xs py-2 px-4 rounded-xl transition-all flex items-center gap-1 shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" /> Export CSV
                    </button>
                  </div>
                </div>

                {loading ? (
                  <div className="py-24 text-center">
                    <Loader2 className="w-8 h-8 text-green-600 animate-spin mx-auto mb-2" />
                    <p className="text-xs text-gray-400 font-medium">Synchronizing live entries...</p>
                  </div>
                ) : filteredBookings.length === 0 ? (
                  <div className="py-24 text-center text-gray-400">
                    <LayoutDashboard className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                    <p className="text-xs font-semibold">No bookings found matching query.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50/60 border-b border-gray-100 text-[10px] font-bold uppercase text-gray-400 tracking-wider font-mono">
                          <th className="py-4 px-6">Reference ID</th>
                          <th className="py-4 px-6">Customer / Contact</th>
                          <th className="py-4 px-6">Sport</th>
                          <th className="py-4 px-6">Date & Slot</th>
                          <th className="py-4 px-6">Total Fee</th>
                          <th className="py-4 px-6">Payment</th>
                          <th className="py-4 px-6">Status</th>
                          <th className="py-4 px-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50 text-xs text-gray-700">
                        {filteredBookings.map((b) => (
                          <tr key={b.id} className="hover:bg-gray-50/40 transition-all">
                            <td className="py-4 px-6 font-bold font-mono text-gray-900">
                              #{b.id}
                            </td>
                            <td className="py-4 px-6">
                              <span className="font-bold text-gray-900 block">{b.customer_name}</span>
                              <span className="text-[10px] text-gray-400 block mt-0.5">{b.phone}</span>
                              <span className="text-[10px] text-gray-400 block">{b.email}</span>
                            </td>
                            <td className="py-4 px-6 font-medium text-gray-900">
                              {b.sport}
                            </td>
                            <td className="py-4 px-6">
                              <span className="font-bold block text-gray-900">{b.date}</span>
                              <span className="text-[10px] text-green-600 font-bold block mt-0.5 font-mono">{b.slot}</span>
                            </td>
                            <td className="py-4 px-6 font-bold text-gray-900">
                              ₹{b.amount}
                            </td>
                            <td className="py-4 px-6">
                              <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full font-mono uppercase ${
                                b.payment_status === 'Success' 
                                  ? 'bg-green-100 text-green-700' 
                                  : 'bg-yellow-100 text-yellow-700'
                              }`}>
                                {b.payment_status}
                              </span>
                            </td>
                            <td className="py-4 px-6">
                              <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                                b.booking_status === 'Confirmed' 
                                  ? 'bg-green-100 text-green-700' 
                                  : b.booking_status === 'Cancelled'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-yellow-100 text-yellow-700'
                              }`}>
                                {b.booking_status}
                              </span>
                            </td>
                            <td className="py-4 px-6 text-right space-x-1 whitespace-nowrap">
                              {b.booking_status !== 'Confirmed' && b.booking_status !== 'Cancelled' && (
                                <button
                                  id={`action-confirm-${b.id}`}
                                  onClick={() => handleUpdateStatus(b.id, 'Confirmed', 'Success')}
                                  className="bg-green-50 hover:bg-green-100 text-green-700 p-1.5 rounded-lg transition-all"
                                  title="Approve Booking"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                              )}
                              {b.payment_status === 'Pending' && b.booking_status !== 'Cancelled' && (
                                <button
                                  id={`action-pay-${b.id}`}
                                  onClick={() => handleUpdateStatus(b.id, 'Confirmed', 'Success')}
                                  className="bg-green-600 hover:bg-green-700 text-white font-semibold text-[10px] px-2.5 py-1.5 rounded-lg transition-all"
                                >
                                  Mark Paid
                                </button>
                              )}
                              {b.booking_status !== 'Cancelled' ? (
                                <button
                                  id={`action-cancel-${b.id}`}
                                  onClick={() => handleUpdateStatus(b.id, 'Cancelled')}
                                  className="bg-red-50 hover:bg-red-100 text-red-600 p-1.5 rounded-lg transition-all"
                                  title="Cancel Booking"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              ) : (
                                <span className="text-[10px] text-gray-400 font-mono italic">Voided</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* BLOCKED SLOTS TAB */}
          {/* ==================================================== */}
          {activeTab === 'slots' && (
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-6 animate-fadeIn">
              <div>
                <h2 className="text-base font-bold text-gray-900">Blocked Slots & Holiday Management</h2>
                <p className="text-xs text-gray-400 mt-0.5">Block certain sports slots due to rain, tournament booking, or maintenance work.</p>
              </div>

              {/* Selection inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-b border-gray-50 pb-6">
                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 tracking-wider block mb-1.5 font-mono">Select Arena Sport</label>
                  <select
                    id="block-sport-select"
                    value={blockSportId}
                    onChange={(e) => setBlockSportId(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2.5 px-3 text-xs text-gray-800 font-medium focus:outline-none focus:bg-white"
                  >
                    {sports.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase text-gray-400 tracking-wider block mb-1.5 font-mono">Select Booking Date</label>
                  <input
                    type="date"
                    id="block-date-input"
                    value={blockDate}
                    onChange={(e) => setBlockDate(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-3 text-xs text-gray-800 font-medium focus:outline-none focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Visual grid of slots on date */}
                <div className="md:col-span-2 space-y-4">
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest font-mono">Arena slots on this day</h3>
                  
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {ALL_SLOTS.map((slot) => {
                      const isBlocked = !!blockedSlotsForDate[slot];
                      return (
                        <div 
                          key={slot}
                          className={`p-4 rounded-xl border text-center relative flex flex-col justify-between h-24 ${
                            isBlocked 
                              ? 'bg-red-50/50 border-red-100 text-red-800' 
                              : 'bg-white border-gray-100 text-gray-800'
                          }`}
                        >
                          <div>
                            <span className="text-sm font-extrabold block">{slot}</span>
                            <span className="text-[9px] font-bold font-mono tracking-wide block uppercase mt-0.5">
                              {isBlocked ? 'Blocked' : 'Available'}
                            </span>
                          </div>
                          
                          {isBlocked ? (
                            <div className="mt-2 flex flex-col items-center">
                              <span className="text-[9px] text-red-500 italic truncate max-w-full block mb-1" title={blockedSlotsForDate[slot]}>
                                {blockedSlotsForDate[slot]}
                              </span>
                              <button
                                id={`unblock-slot-btn-${slot.replace(':', '')}`}
                                onClick={() => handleUnblockSlot(slot)}
                                className="bg-red-600 hover:bg-red-700 text-white text-[9px] px-2 py-1 rounded-md transition-all font-bold"
                              >
                                Unblock
                              </button>
                            </div>
                          ) : (
                            <button
                              id={`select-block-slot-btn-${slot.replace(':', '')}`}
                              onClick={() => {
                                setSelectedSlotToBlock(slot);
                                setBlockReason('');
                              }}
                              className="mt-2 text-green-600 hover:bg-green-50 text-[10px] px-2 py-1 rounded-md transition-all font-bold border border-green-200"
                            >
                              Configure Block
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Block configuration tool */}
                <div className="bg-gray-50 border border-gray-100 rounded-2xl p-6 h-fit space-y-4">
                  <h3 className="text-sm font-bold text-gray-900">Configure Block</h3>
                  
                  {selectedSlotToBlock ? (
                    <div className="space-y-4">
                      <p className="text-xs text-gray-500">
                        You are blocking <span className="font-bold text-gray-900">{selectedSlotToBlock}</span> on <span className="font-bold text-gray-900">{blockDate}</span>.
                      </p>

                      <div>
                        <label className="text-[10px] font-bold uppercase text-gray-400 tracking-wider block mb-1 font-mono">Reason for Blocking</label>
                        <input
                          type="text"
                          required
                          id="block-reason-input"
                          placeholder="E.g., Rain, Field Maintenance, Tournament"
                          value={blockReason}
                          onChange={(e) => setBlockReason(e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded-xl py-2 px-3 text-xs text-gray-900 focus:outline-none"
                        />
                      </div>

                      <div className="flex gap-2">
                        <button
                          id="submit-block-slot-btn"
                          onClick={handleBlockSlot}
                          className="flex-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-2 rounded-xl transition-all"
                        >
                          Confirm Block
                        </button>
                        <button
                          onClick={() => setSelectedSlotToBlock('')}
                          className="bg-white border border-gray-200 text-gray-600 text-xs font-bold py-2 px-3 rounded-xl hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-400">
                      <ShieldAlert className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                      <p className="text-xs font-semibold">Select an available slot on the left to block.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* SPORTS MANAGEMENT TAB */}
          {/* ==================================================== */}
          {activeTab === 'sports' && (
            <div className="space-y-8 animate-fadeIn">
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-base font-bold text-gray-900">Manage Sports & Base Pricing</h2>
                    <p className="text-xs text-gray-400 mt-0.5">Add new fields/courts or adjust pricing and session lengths.</p>
                  </div>
                  {!showAddSport && (
                    <button
                      id="admin-add-sport-tab-btn"
                      onClick={() => {
                        setEditingSportId(null);
                        setSportForm({ id: '', name: '', price: 0, duration: 60, image: '' });
                        setShowAddSport(true);
                      }}
                      className="bg-green-600 hover:bg-green-700 text-white font-bold text-xs py-2 px-4 rounded-xl transition-all flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Sport Court
                    </button>
                  )}
                </div>

                {showAddSport && (
                  <form onSubmit={handleSaveSport} className="bg-gray-50 rounded-2xl p-6 border border-gray-100 space-y-4">
                    <h3 className="text-sm font-bold text-gray-900">
                      {editingSportId ? 'Edit Sport court Details' : 'Add New Sport Court'}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="text-[10px] font-bold uppercase text-gray-400 tracking-wider block mb-1 font-mono">Sport Unique ID *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. tennis"
                          disabled={!!editingSportId}
                          value={sportForm.id}
                          onChange={(e) => setSportForm({ ...sportForm, id: e.target.value.toLowerCase().replace(/\s+/g, '') })}
                          className="w-full bg-white border border-gray-200 rounded-xl py-2 px-3 text-xs text-gray-900 focus:outline-none disabled:bg-gray-100"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-[10px] font-bold uppercase text-gray-400 tracking-wider block mb-1 font-mono">Sport / Arena Display Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Clay Tennis Court"
                          value={sportForm.name}
                          onChange={(e) => setSportForm({ ...sportForm, name: e.target.value })}
                          className="w-full bg-white border border-gray-200 rounded-xl py-2 px-3 text-xs text-gray-900 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="text-[10px] font-bold uppercase text-gray-400 tracking-wider block mb-1 font-mono">Hourly Price (₹) *</label>
                        <input
                          type="number"
                          required
                          placeholder="e.g. 800"
                          value={sportForm.price || ''}
                          onChange={(e) => setSportForm({ ...sportForm, price: Number(e.target.value) })}
                          className="w-full bg-white border border-gray-200 rounded-xl py-2 px-3 text-xs text-gray-900 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase text-gray-400 tracking-wider block mb-1 font-mono">Slot Duration (Mins) *</label>
                        <input
                          type="number"
                          required
                          placeholder="60"
                          value={sportForm.duration || ''}
                          onChange={(e) => setSportForm({ ...sportForm, duration: Number(e.target.value) })}
                          className="w-full bg-white border border-gray-200 rounded-xl py-2 px-3 text-xs text-gray-900 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase text-gray-400 tracking-wider block mb-1 font-mono">Cover Image URL</label>
                        <input
                          type="text"
                          placeholder="Unsplash / direct url"
                          value={sportForm.image}
                          onChange={(e) => setSportForm({ ...sportForm, image: e.target.value })}
                          className="w-full bg-white border border-gray-200 rounded-xl py-2 px-3 text-xs text-gray-900 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="submit"
                        id="save-sport-form-btn"
                        className="bg-green-600 hover:bg-green-700 text-white text-xs font-bold py-2.5 px-6 rounded-xl transition-all"
                      >
                        Save Court Details
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddSport(false);
                          setEditingSportId(null);
                        }}
                        className="bg-white border border-gray-200 text-gray-600 text-xs font-bold py-2.5 px-6 rounded-xl hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {/* Sports listing table */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {sports.map((sport) => (
                    <div 
                      key={sport.id}
                      className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm flex items-center p-4 gap-4"
                    >
                      <img 
                        src={sport.image || 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&q=80&w=200'} 
                        alt={sport.name} 
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-xl object-cover shrink-0" 
                      />
                      <div className="flex-grow">
                        <span className="text-sm font-bold text-gray-900 block">{sport.name}</span>
                        <span className="text-xs text-green-600 font-bold block mt-0.5">₹{sport.price} / hour</span>
                        <span className="text-[10px] text-gray-400 block mt-0.5">Duration: {sport.duration} mins</span>
                      </div>
                      
                      <div className="flex flex-col gap-1 shrink-0">
                        <button
                          id={`edit-sport-btn-${sport.id}`}
                          onClick={() => startEditSport(sport)}
                          className="bg-gray-50 hover:bg-gray-100 text-gray-600 p-1.5 rounded-lg transition-all"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          id={`delete-sport-btn-${sport.id}`}
                          onClick={() => handleDeleteSport(sport.id)}
                          className="bg-red-50 hover:bg-red-100 text-red-600 p-1.5 rounded-lg transition-all"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==================================================== */}
          {/* CUSTOMERS DIRECTORY TAB */}
          {/* ==================================================== */}
          {activeTab === 'customers' && (
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-6 animate-fadeIn">
              <div>
                <h2 className="text-base font-bold text-gray-900">Players Directory</h2>
                <p className="text-xs text-gray-400 mt-0.5">Complete ledger of player details and their cumulative bookings spend.</p>
              </div>

              {customers.length === 0 ? (
                <div className="py-16 text-center text-gray-400">
                  <Users className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-xs font-semibold">No registered customers found in bookings database.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50/60 border-b border-gray-100 text-[10px] font-bold uppercase text-gray-400 tracking-wider font-mono">
                        <th className="py-4 px-6">Player Name</th>
                        <th className="py-4 px-6">Phone Number</th>
                        <th className="py-4 px-6">Email Address</th>
                        <th className="py-4 px-6 text-center">Sessions Booked</th>
                        <th className="py-4 px-6 text-right">Total Invested</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 text-xs text-gray-700">
                      {customers.map((c, idx) => (
                        <tr key={idx} className="hover:bg-gray-50/40 transition-all">
                          <td className="py-4 px-6 font-bold text-gray-900">{c.name}</td>
                          <td className="py-4 px-6 font-mono text-gray-500">{c.phone}</td>
                          <td className="py-4 px-6 text-gray-600">{c.email}</td>
                          <td className="py-4 px-6 text-center font-bold font-mono text-gray-900">{c.bookingsCount}</td>
                          <td className="py-4 px-6 text-right font-extrabold text-green-600 font-mono">₹{c.totalSpend}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
