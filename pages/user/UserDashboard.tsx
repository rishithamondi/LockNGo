





import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { fetchUserBookings, cancelBooking } from '../../services/mockApi';
import { Booking, BookingStatus } from '../../types';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import BookingStatusTimeline from '../../components/BookingStatusTimeline';

const getStatusColor = (status: BookingStatus) => {
    switch (status) {
        case BookingStatus.CREATED: return 'text-yellow-600 dark:text-yellow-300 border-yellow-500/50';
        case BookingStatus.ASSIGNED: return 'text-blue-600 dark:text-blue-300 border-blue-500/50';
        case BookingStatus.IN_TRANSIT: return 'text-cyan-600 dark:text-cyan-300 border-cyan-500/50';
        case BookingStatus.DELIVERED: return 'text-green-600 dark:text-green-300 border-green-500/50';
        case BookingStatus.CANCELLED: return 'text-red-600 dark:text-red-300 border-red-500/50';
        default: return 'text-slate-600 dark:text-slate-300 border-slate-500/50';
    }
}

const StatCard: React.FC<{ title: string, value: string | number, icon: JSX.Element }> = ({ title, value, icon }) => (
    <Card>
        <div className="flex flex-col items-center text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-cyan-100 dark:bg-cyan-950 text-cyan-600 dark:text-cyan-400">
                {icon}
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{value}</p>
        </div>
    </Card>
);

const BookingCard: React.FC<{ booking: Booking; onCancel: () => void; isCancelling: boolean; }> = ({ booking, onCancel, isCancelling }) => {
    const canCancel = booking.status === BookingStatus.CREATED || booking.status === BookingStatus.ASSIGNED;
    
    return (
        <Card>
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Booking ID</p>
                    <p className="font-mono font-semibold text-slate-800 dark:text-slate-200">{booking.bookingCode}</p>
                </div>
                <span className={`px-3 py-1 text-xs font-semibold rounded-full border ${getStatusColor(booking.status)}`}>{booking.status}</span>
            </div>
            <div className="my-4 border-t border-slate-200 dark:border-slate-700/50"></div>
            <div className="space-y-2 text-sm">
                <p><span className="font-semibold text-slate-500 dark:text-slate-400">From:</span> {booking.pickupAddress}</p>
                <p><span className="font-semibold text-slate-500 dark:text-slate-400">To:</span> {booking.dropAddress}</p>
            </div>
            <div className="my-4">
                 <BookingStatusTimeline currentStatus={booking.status} />
            </div>
            <div className="flex justify-between items-center mt-4">
                <p className="text-sm text-slate-500 dark:text-slate-400">Date: {new Date(booking.createdAt).toLocaleDateString()}</p>
                <div className="flex items-center gap-2">
                    {canCancel && (
                        <Button onClick={onCancel} variant="danger" className="py-1 px-3 text-xs" isLoading={isCancelling} disabled={isCancelling}>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                            Cancel
                        </Button>
                    )}
                    <Link to={`/user/track/${booking.id}`}>
                        <Button variant="secondary" className="py-1 px-3">
                            Track & Details
                        </Button>
                    </Link>
                </div>
            </div>
        </Card>
    );
};

const UserDashboard: React.FC = () => {
    const { user } = useAuth();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);
    const [cancellingId, setCancellingId] = useState<string | null>(null);

    const loadBookings = useCallback(async () => {
        if (user) {
            try {
                const userBookings = await fetchUserBookings(user.id);
                setBookings(userBookings);
            } catch (error) {
                console.error("Failed to load user data", error);
            }
        }
    }, [user]);

    useEffect(() => {
        const initialLoad = async () => {
            setLoading(true);
            await loadBookings();
            setLoading(false);
        }
        initialLoad();
    }, [loadBookings]);
    
    const handleCancelBooking = async (bookingId: string) => {
        if (window.confirm('Are you sure you want to cancel this booking?')) {
            setCancellingId(bookingId);
            try {
                await cancelBooking(bookingId);
                await loadBookings(); // Re-fetch data to update UI
            } catch (error: any) {
                console.error("Failed to cancel booking:", error);
                alert(`Could not cancel booking: ${error.message || 'An unknown error occurred.'}`);
            } finally {
                setCancellingId(null);
            }
        }
    };

    const stats = useMemo(() => {
        const active = bookings.filter(b => b.status !== BookingStatus.DELIVERED && b.status !== BookingStatus.CANCELLED).length;
        const completed = bookings.filter(b => b.status === BookingStatus.DELIVERED).length;
        return { active, completed };
    }, [bookings]);

    if (loading) return <div className="text-center">Loading dashboard...</div>;

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold">Welcome, {user?.name}!</h1>
                    <p className="text-slate-600 dark:text-slate-400 mt-1">Here's an overview of your luggage deliveries.</p>
                </div>
                <Link to="/user/booking">
                    <Button className="w-full sm:w-auto">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>
                        New Booking
                    </Button>
                </Link>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <StatCard title="Total Bookings" value={bookings.length} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>} />
                 <StatCard title="Active Deliveries" value={stats.active} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>} />
                 <StatCard title="Completed Trips" value={stats.completed} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
            </div>

            <div>
                <h2 className="text-2xl font-semibold mb-4">My Bookings</h2>
                {bookings.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {bookings.map(b => <BookingCard key={b.id} booking={b} onCancel={() => handleCancelBooking(b.id)} isCancelling={cancellingId === b.id} />)}
                    </div>
                ) : (
                    <Card className="text-center py-12">
                        <p className="text-slate-500 dark:text-slate-400">You haven't made any bookings yet.</p>
                        <Link to="/user/booking" className="mt-4 inline-block">
                             <Button>Make Your First Booking</Button>
                        </Link>
                    </Card>
                )}
            </div>
        </div>
    );
};

export default UserDashboard;