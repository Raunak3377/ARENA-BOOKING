import { 
  collection, 
  doc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc,
  query, 
  where 
} from 'firebase/firestore';
import { db } from './firebase';
import { Sport, Booking, BlockedSlot } from './types';

// Constants for collections
const SPORTS_COLLECTION = 'sports';
const BOOKINGS_COLLECTION = 'bookings';
const BLOCKED_SLOTS_COLLECTION = 'blocked_slots';

// Standard fallback sports
const DEFAULT_SPORTS: Sport[] = [
  {
    id: 'football',
    name: 'Football Turf',
    price: 1200,
    duration: 60,
    image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'cricket',
    name: 'Cricket Net',
    price: 900,
    duration: 60,
    image: 'https://images.unsplash.com/photo-1531415080290-bc98545ab2ef?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'badminton',
    name: 'Badminton Court',
    price: 300,
    duration: 60,
    image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 'volleyball',
    name: 'Volleyball Arena',
    price: 700,
    duration: 60,
    image: 'https://images.unsplash.com/photo-1592656094267-764a45160876?auto=format&fit=crop&q=80&w=800'
  }
];

// Helper to format date
const getOffsetDateString = (offsetDays: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().split('T')[0];
};

export const dbService = {
  // Get all sports
  async getSports(): Promise<Sport[]> {
    try {
      const querySnapshot = await getDocs(collection(db, SPORTS_COLLECTION));
      const sports: Sport[] = [];
      querySnapshot.forEach((doc) => {
        sports.push({ id: doc.id, ...doc.data() } as Sport);
      });

      // Seed default sports if empty
      if (sports.length === 0) {
        for (const sport of DEFAULT_SPORTS) {
          await setDoc(doc(db, SPORTS_COLLECTION, sport.id), {
            name: sport.name,
            price: sport.price,
            duration: sport.duration,
            image: sport.image
          });
          sports.push(sport);
        }
      }
      return sports;
    } catch (error) {
      console.error('Error fetching sports:', error);
      return DEFAULT_SPORTS; // Fallback
    }
  },

  // Save (add or edit) sport
  async saveSport(sport: Sport): Promise<void> {
    await setDoc(doc(db, SPORTS_COLLECTION, sport.id), {
      name: sport.name,
      price: sport.price,
      duration: sport.duration,
      image: sport.image
    });
  },

  // Delete sport
  async deleteSport(id: string): Promise<void> {
    await deleteDoc(doc(db, SPORTS_COLLECTION, id));
  },

  // Get all bookings
  async getBookings(): Promise<Booking[]> {
    try {
      const querySnapshot = await getDocs(collection(db, BOOKINGS_COLLECTION));
      const bookings: Booking[] = [];
      querySnapshot.forEach((doc) => {
        bookings.push({ id: doc.id, ...doc.data() } as Booking);
      });

      // Seed dummy bookings if empty to make the platform feel alive immediately
      if (bookings.length === 0) {
        const todayStr = getOffsetDateString(0);
        const tomorrowStr = getOffsetDateString(1);
        const dayAfterStr = getOffsetDateString(2);

        const dummyBookings: Booking[] = [
          {
            id: 'b1',
            customer_name: 'Rahul Sharma',
            phone: '+919876543210',
            email: 'rahul@example.com',
            sport: 'Football Turf',
            date: todayStr,
            slot: '07:00',
            amount: 1200,
            payment_status: 'Success',
            booking_status: 'Confirmed',
            created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
            special_request: 'Need extra football bibs and water bottles.'
          },
          {
            id: 'b2',
            customer_name: 'Anjali Gupta',
            phone: '+919988776655',
            email: 'anjali@example.com',
            sport: 'Badminton Court',
            date: todayStr,
            slot: '18:00',
            amount: 300,
            payment_status: 'Success',
            booking_status: 'Confirmed',
            created_at: new Date(Date.now() - 3600000 * 4).toISOString()
          },
          {
            id: 'b3',
            customer_name: 'Vikram Singh',
            phone: '+919123456789',
            email: 'vikram@example.com',
            sport: 'Cricket Net',
            date: tomorrowStr,
            slot: '09:00',
            amount: 900,
            payment_status: 'Success',
            booking_status: 'Confirmed',
            created_at: new Date(Date.now() - 3600000 * 8).toISOString()
          },
          {
            id: 'b4',
            customer_name: 'Rohan Mehta',
            phone: '+919812736450',
            email: 'rohan@example.com',
            sport: 'Football Turf',
            date: tomorrowStr,
            slot: '19:00',
            amount: 1200,
            payment_status: 'Pending',
            booking_status: 'Pending',
            created_at: new Date(Date.now() - 3600000 * 12).toISOString()
          },
          {
            id: 'b5',
            customer_name: 'Priya Patel',
            phone: '+919543210987',
            email: 'priya@example.com',
            sport: 'Volleyball Arena',
            date: dayAfterStr,
            slot: '16:00',
            amount: 700,
            payment_status: 'Success',
            booking_status: 'Confirmed',
            created_at: new Date(Date.now() - 3600000 * 24).toISOString()
          },
          {
            id: 'b6',
            customer_name: 'Abhishek Kumar',
            phone: '+918822334455',
            email: 'abhi@example.com',
            sport: 'Badminton Court',
            date: todayStr,
            slot: '10:00',
            amount: 300,
            payment_status: 'Success',
            booking_status: 'Cancelled',
            created_at: new Date(Date.now() - 3600000 * 20).toISOString(),
            special_request: 'Cancelled due to office meeting.'
          }
        ];

        for (const booking of dummyBookings) {
          await setDoc(doc(db, BOOKINGS_COLLECTION, booking.id), booking);
          bookings.push(booking);
        }
      }

      // Sort by created_at desc as default
      return bookings.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } catch (error) {
      console.error('Error fetching bookings:', error);
      return [];
    }
  },

  // Save/Create booking
  async createBooking(booking: Booking): Promise<void> {
    await setDoc(doc(db, BOOKINGS_COLLECTION, booking.id), booking);
  },

  // Update booking status or payment status
  async updateBooking(id: string, updates: Partial<Booking>): Promise<void> {
    await updateDoc(doc(db, BOOKINGS_COLLECTION, id), updates);
  },

  // Get blocked slots for a specific sport and date
  async getBlockedSlots(sportId: string, date: string): Promise<BlockedSlot[]> {
    try {
      const q = query(
        collection(db, BLOCKED_SLOTS_COLLECTION),
        where('sportId', '==', sportId),
        where('date', '==', date)
      );
      const querySnapshot = await getDocs(q);
      const blocked: BlockedSlot[] = [];
      querySnapshot.forEach((doc) => {
        blocked.push({ id: doc.id, ...doc.data() } as BlockedSlot);
      });
      return blocked;
    } catch (error) {
      console.error('Error fetching blocked slots:', error);
      return [];
    }
  },

  // Block a slot
  async blockSlot(sportId: string, date: string, slot: string, reason?: string): Promise<void> {
    const id = `${sportId}_${date}_${slot.replace(':', '')}`;
    const blockedSlot: BlockedSlot = {
      id,
      sportId,
      date,
      slot,
      reason
    };
    await setDoc(doc(db, BLOCKED_SLOTS_COLLECTION, id), blockedSlot);
  },

  // Unblock a slot
  async unblockSlot(sportId: string, date: string, slot: string): Promise<void> {
    const id = `${sportId}_${date}_${slot.replace(':', '')}`;
    await deleteDoc(doc(db, BLOCKED_SLOTS_COLLECTION, id));
  }
};
