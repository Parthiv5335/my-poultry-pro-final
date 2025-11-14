
import React, { useState, useEffect } from 'react';
import { getFeedPurchases } from '../services/db';
import { getCurrentUser } from '../services/localAuth';
import type { FeedPurchase } from '../types';

export default function FeedPurchasesList() {
    const [purchases, setPurchases] = useState<FeedPurchase[]>([]);

    useEffect(() => {
        const fetchPurchases = async () => {
            const user = await getCurrentUser();
            if (user) {
                const allPurchases = await getFeedPurchases(user.phone);
                setPurchases(allPurchases.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
            }
        };
        fetchPurchases();
    }, []);

    return (
        <div className="bg-brand-surface p-6 rounded-xl shadow-subtle">
            <h2 className="text-2xl font-bold text-brand-text mb-4">Feed Purchase History</h2>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                {purchases.length > 0 ? purchases.map(p => (
                    <div key={p.id} className="p-3 bg-gray-50 rounded-lg text-sm">
                        <div className="flex justify-between font-semibold">
                            <span>{new Date(p.date).toLocaleDateString()}</span>
                            <span className="text-brand-text capitalize">{p.feedType}</span>
                        </div>
                        <div className="mt-1 text-muted-text">
                            {p.bags} bags {p.pricePerBag ? `@ ₹${p.pricePerBag}/bag` : ''}
                        </div>
                    </div>
                )) : <p className="text-muted-text">No feed purchases found.</p>}
            </div>
        </div>
    );
}