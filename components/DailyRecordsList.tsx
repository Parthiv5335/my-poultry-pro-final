
import React, { useState, useEffect } from 'react';
import { getDailyRecords } from '../services/db';
import { getCurrentUser } from '../services/localAuth';
import type { DailyRecord } from '../types';

export default function DailyRecordsList() {
    const [records, setRecords] = useState<DailyRecord[]>([]);

    useEffect(() => {
        const fetchRecords = async () => {
            const user = await getCurrentUser();
            if (user) {
                const allRecords = await getDailyRecords(user.phone);
                setRecords(allRecords.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
            }
        };
        fetchRecords();
    }, []);

    return (
        <div className="bg-brand-surface p-6 rounded-xl shadow-subtle">
            <h2 className="text-2xl font-bold text-brand-text mb-4">All Daily Records</h2>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                {records.length > 0 ? records.map(r => (
                    <div key={r.id} className="p-3 bg-gray-50 rounded-lg text-sm">
                        <div className="flex justify-between font-semibold">
                            <span>{new Date(r.date).toLocaleDateString()}</span>
                            <span className="text-brand-text">Batch #{r.batchId}</span>
                        </div>
                        <div className="mt-1 text-muted-text">
                            Mortality: {r.mortality} | Feed: {r.feedBags} bags ({r.feedKg} kg)
                        </div>
                    </div>
                )) : <p className="text-muted-text">No daily records found.</p>}
            </div>
        </div>
    );
}