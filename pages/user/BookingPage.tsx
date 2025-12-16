import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { createBooking, processPayment } from '../../services/mockApi';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';

const luggageTypes = {
    small: { name: 'Small', weightDesc: 'Up to 15 kg', price: 150, weight: 15 },
    medium: { name: 'Medium', weightDesc: 'Up to 25 kg', price: 250, weight: 25 },
    large: { name: 'Large', weightDesc: 'Up to 35 kg', price: 350, weight: 35 },
    extraLarge: { name: 'Extra Large', weightDesc: 'Over 35 kg', price: 450, weight: 45 },
};
type LuggageType = keyof typeof luggageTypes;

interface LuggageItemProps {
    type: LuggageType;
    details: { name: string; weightDesc: string };
    quantity: number;
    onQuantityChange: (type: LuggageType, newQuantity: number) => void;
}

const LuggageItem: React.FC<LuggageItemProps> = ({ type, details, quantity, onQuantityChange }) => {
    const isChecked = quantity > 0;

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onQuantityChange(type, e.target.checked ? 1 : 0);
    };
    
    const handleDecrement = () => {
        if (quantity > 0) {
            onQuantityChange(type, quantity - 1);
        }
    };

    const handleIncrement = () => {
        // A user must first check the box to enable incrementing
        if (isChecked) {
            onQuantityChange(type, quantity + 1);
        }
    };

    return (
        <div className="bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-4 transition-all duration-300 has-[:checked]:border-cyan-500 has-[:checked]:bg-cyan-500/10">
            <div className="flex items-start gap-4">
                <input
                    type="checkbox"
                    id={`luggage_${type}`}
                    checked={isChecked}
                    onChange={handleCheckboxChange}
                    className="h-5 w-5 rounded border-slate-400 dark:border-slate-500 bg-slate-200 dark:bg-slate-900 text-cyan-600 focus:ring-cyan-500 shrink-0 mt-1 cursor-pointer"
                />
                <label htmlFor={`luggage_${type}`} className="flex-grow cursor-pointer">
                    <p className="font-semibold text-slate-800 dark:text-slate-100">{details.name}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{details.weightDesc}</p>
                </label>
            </div>
            <div className="flex items-center justify-center gap-6 mt-3">
                <button
                    type="button"
                    onClick={handleDecrement}
                    disabled={quantity === 0}
                    className="text-cyan-500 dark:text-cyan-400 text-3xl font-light disabled:text-slate-400 dark:disabled:text-slate-600 disabled:cursor-not-allowed transition"
                    aria-label={`Decrease quantity of ${details.name} luggage`}
                >
                    &ndash;
                </button>
                <span className="text-xl font-bold w-8 text-center select-none">{quantity}</span>
                <button
                    type="button"
                    onClick={handleIncrement}
                    disabled={!isChecked}
                    className="text-cyan-500 dark:text-cyan-400 text-3xl font-light disabled:text-slate-400 dark:disabled:text-slate-600 disabled:cursor-not-allowed transition"
                    aria-label={`Increase quantity of ${details.name} luggage`}
                >
                    +
                </button>
            </div>
        </div>
    );
};

const BookingPage: React.FC = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [pickupAddress, setPickupAddress] = useState('');
    const [dropAddress, setDropAddress] = useState('');
    const [luggage, setLuggage] = useState({
        small: 0,
        medium: 0,
        large: 0,
        extraLarge: 0,
    });
    const [price, setPrice] = useState(0);
    const [bookingState, setBookingState] = useState<'form' | 'processing' | 'confirmed'>('form');
    // FIX: Add a separate loading state for the submit button to provide immediate feedback on click.
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const handleQuantityChange = (type: LuggageType, newQuantity: number) => {
        setLuggage(prev => ({ ...prev, [type]: Math.max(0, newQuantity) }));
    };

    useEffect(() => {
        const basePrice = 500;
        const luggageCost = (Object.keys(luggageTypes) as LuggageType[]).reduce((total, key) => {
            return total + luggage[key] * luggageTypes[key].price;
        }, 0);

        const finalPrice = luggageCost > 0 ? basePrice + luggageCost : 0;
        setPrice(finalPrice);
    }, [luggage]);


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        const totalWeight = (Object.keys(luggageTypes) as LuggageType[]).reduce((total, key) => {
            return total + luggage[key] * luggageTypes[key].weight;
        }, 0);

        if (totalWeight === 0) {
            alert("Please select at least one piece of luggage.");
            return;
        }
        
        setIsSubmitting(true);

        try {
            const newBooking = await createBooking({
                userId: user.id,
                pickupAddress,
                dropAddress,
                luggageWeight: totalWeight,
                price
            });

            setBookingState('processing');

            const paymentSuccess = await processPayment(newBooking.id);

            if (paymentSuccess) {
                setBookingState('confirmed');
                setTimeout(() => {
                    navigate(`/user/track/${newBooking.id}`);
                }, 2500);
            } else {
                throw new Error("Payment failed");
            }
        } catch (error) {
            console.error("Booking failed", error);
            setBookingState('form');
            setIsSubmitting(false);
        }
    };

    const renderContent = () => {
        switch (bookingState) {
            case 'processing':
                return (
                    <div className="text-center py-16">
                        <svg className="animate-spin h-10 w-10 text-cyan-500 dark:text-cyan-400 mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <h3 className="mt-4 text-xl font-semibold">Processing Payment...</h3>
                        <p className="text-slate-500 dark:text-slate-400">Please wait while we securely confirm your booking.</p>
                    </div>
                );
            case 'confirmed':
                 return (
                    <div className="text-center py-16">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-green-500 dark:text-green-400 mx-auto" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                        <h3 className="mt-4 text-2xl font-bold text-green-600 dark:text-green-300">Booking Confirmed!</h3>
                        <p className="text-slate-600 dark:text-slate-300">Your payment was successful. Redirecting you to the tracking page...</p>
                    </div>
                );
            case 'form':
            default:
                return (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="relative">
                            <label htmlFor="pickup" className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Pickup Address</label>
                             <div className="absolute inset-y-0 left-0 top-6 flex items-center pl-3 pointer-events-none">
                               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400 dark:text-slate-400" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg>
                            </div>
                            <input id="pickup" type="text" value={pickupAddress} onChange={e => setPickupAddress(e.target.value)} required placeholder="e.g., 123 Main St, Anytown" className="w-full pl-10 pr-3 py-2 bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-md text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500" />
                        </div>
                        <div className="relative">
                            <label htmlFor="dropoff" className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Drop-off Address</label>
                            <div className="absolute inset-y-0 left-0 top-6 flex items-center pl-3 pointer-events-none">
                                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400 dark:text-slate-400" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
                            </div>
                            <input id="dropoff" type="text" value={dropAddress} onChange={e => setDropAddress(e.target.value)} required placeholder="e.g., 789 Oak Ave, Anytown" className="w-full pl-10 pr-3 py-2 bg-slate-100 dark:bg-slate-700/50 border border-slate-300 dark:border-slate-600 rounded-md text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-cyan-500" />
                        </div>
                        
                        <div>
                            <h3 className="text-lg font-medium text-slate-800 dark:text-slate-200 mb-2">Luggage Details</h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {(Object.keys(luggageTypes) as LuggageType[]).map((key) => (
                                    <LuggageItem
                                        key={key}
                                        type={key}
                                        details={luggageTypes[key]}
                                        quantity={luggage[key]}
                                        onQuantityChange={handleQuantityChange}
                                    />
                                ))}
                            </div>
                        </div>
                        
                        <div className="pt-4 border-t border-slate-200 dark:border-slate-700/50 flex justify-between items-center">
                            <p className="text-lg font-semibold">Estimated Price:</p>
                            <p className="text-2xl font-bold text-cyan-600 dark:text-cyan-400">₹{price.toFixed(2)}</p>
                        </div>
                        {/* FIX: Use the `isSubmitting` state to control the button's loading indicator, fixing the type error and logical bug. */}
                        <Button type="submit" isLoading={isSubmitting} className="w-full py-3 text-base font-bold">
                            Confirm & Book Now
                        </Button>
                    </form>
                );
        }
    }

    return (
        <div className="max-w-2xl mx-auto">
            <Card title={bookingState === 'form' ? "Create New Booking" : "Booking Status"}>
                {renderContent()}
            </Card>
        </div>
    );
};

export default BookingPage;