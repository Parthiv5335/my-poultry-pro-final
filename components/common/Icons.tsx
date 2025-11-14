import React, { useState, useEffect } from 'react';
import Lottie from 'lottie-react';

const iconProps = (isActive = false) => ({
    className: `w-6 h-6 transition-colors ${isActive ? 'text-brand-accent' : 'text-brand-text-soft'}`,
    strokeWidth: 2,
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
});

// Navigation Icons
export const NavHomeIcon = ({isActive}: {isActive:boolean}) => <svg {...iconProps(isActive)} viewBox="0 0 24 24"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
export const NavBatchesIcon = ({isActive}: {isActive:boolean}) => <svg {...iconProps(isActive)} viewBox="0 0 24 24"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>;
export const NavStatsIcon = ({isActive}: {isActive:boolean}) => <svg {...iconProps(isActive)} viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>;
export const NavProfileIcon = ({isActive}: {isActive:boolean}) => <svg {...iconProps(isActive)} viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>;
export const BackIcon = () => <svg {...iconProps(false)} className="w-6 h-6 text-brand-text-strong" strokeWidth={2.5} viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>;
export const CloseIcon = () => <svg {...iconProps(false)} className="w-5 h-5" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
export const SearchIcon = () => <svg {...iconProps(false)} className="w-5 h-5 text-brand-text-soft" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>;
// Fix: Add the missing PlusIcon export required by AddButton.tsx.
export const PlusIcon = () => <svg
    className="w-8 h-8"
    viewBox="0 0 24 24"
    strokeWidth="2.5"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
</svg>;

// Time of Day Lottie Wrapper
const LottieIcon: React.FC<{path: string, loop?: boolean}> = ({ path, loop = true }) => {
    const [anim, setAnim] = useState(null);
    useEffect(() => {
        fetch(path).then(res => res.json()).then(setAnim);
    }, [path]);
    if (!anim) return <div className="w-full h-full" />;
    return <Lottie animationData={anim} loop={loop} autoplay />;
}
export const TimeOfDayIllustration = () => {
    const [hour, setHour] = useState(new Date().getHours());
    
    // To see all states:
    // const [h, setH] = useState(0);
    // useEffect(() => {
    //     const i = setInterval(() => setH(p=>(p+1)%24), 1000);
    //     return () => clearInterval(i);
    // }, []);
    // const hour = h;

    if (hour >= 5 && hour < 10) return <LottieIcon path="/lottie/sunrise.json" loop={false} />;
    if (hour >= 10 && hour < 17) return <LottieIcon path="/lottie/sun_glow.json" />;
    if (hour >= 17 && hour < 20) return <LottieIcon path="/lottie/sunset.json" loop={false} />;
    return <LottieIcon path="/lottie/moon.json" />;
}

// Illustrated Metric Card Icons (SVGs)
export const LiveBirdIcon = () => <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M24 32c-6.627 0-12-5.373-12-12s5.373-12 12-12 12 5.373 12 12-5.373 12-12 12z" fill="#FFC107"/><path d="M30 16a2 2 0 11-4 0 2 2 0 014 0z" fill="#422006"/><path d="M28 22a4 4 0 01-8 0h8z" fill="#F44336" stroke="#422006" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M24 32c0 4.418 4.477 8 10 8s10-3.582 10-8" stroke="#422006" strokeWidth="2.5" strokeLinecap="round"/><path d="M24 32c0 4.418-4.477 8-10 8S4 36.418 4 32" stroke="#422006" strokeWidth="2.5" strokeLinecap="round"/></svg>;
export const MortalityIcon = () => <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M24 44a20 20 0 100-40 20 20 0 000 40z" fill="#FFF7ED"/><path d="M24 44a20 20 0 100-40 20 20 0 000 40z" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/><path d="M29.657 18.343a1.5 1.5 0 00-2.122 0L24 21.879l-3.536-3.536a1.5 1.5 0 00-2.122 2.122L21.879 24l-3.536 3.536a1.5 1.5 0 102.122 2.122L24 26.121l3.536 3.536a1.5 1.5 0 002.122-2.122L26.121 24l3.536-3.536a1.5 1.5 0 000-2.121z" fill="#DC2626"/></svg>;
export const FeedUsedIcon = () => <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M10 12h28l-4 32H14L10 12z" fill="#D2B48C" stroke="#A16207" strokeWidth="2.5"/><path d="M16 4v8M32 4v8" stroke="#A16207" strokeWidth="2.5" strokeLinecap="round"/><path d="M18 20l4 8 8-12" stroke="#A16207" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>;
export const FCRIcon = () => <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 40h32M14 10v24M24 18v16M34 26v8" stroke="#A16207" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/><path d="M14 10a4 4 0 100-8 4 4 0 000 8zM24 18a4 4 0 100-8 4 4 0 000 8zM34 26a4 4 0 100-8 4 4 0 000 8z" fill="#F97316"/></svg>;
export const FeedSiloIcon = () => <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-brand-icon"><rect x="5" y="6" width="14" height="16" rx="2" stroke="currentColor" stroke-width="2"/><path d="M5 8h14M9 12h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M9 4L12 1L15 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>;

// Illustrated Quick Action Icons
const actionIconProps = {
    className: "w-full h-full"
};
export const AddBatchIcon = () => <svg {...actionIconProps} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 6.5V4.25a2.25 2.25 0 00-2.25-2.25h-5.5A2.25 2.25 0 005 4.25v15.5A2.25 2.25 0 007.25 22H10" stroke="#B45309" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 15.25h4.5M18.25 13v4.5" stroke="white" stroke-width="1.5" stroke-linecap="round"/><path d="M18.25 21a2.75 2.75 0 100-5.5 2.75 2.75 0 000 5.5z" fill="#F97316"/><path d="M8 8.5h4" stroke="#D97706" stroke-width="1.5" stroke-linecap="round"/></svg>;
export const DailyEntryIcon = () => <svg {...actionIconProps} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="4" y="5" width="16" height="16" rx="2" stroke="#B45309" stroke-width="1.5"/><path d="M16 3v4M8 3v4M4 11h16" stroke="#B45309" stroke-width="1.5" stroke-linecap="round"/><path d="m9 16 2 2 4-4" stroke="#F97316" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>;
export const FeedPurchaseIcon = () => <svg {...actionIconProps} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7 10.652V18.5a1.5 1.5 0 001.5 1.5h7a1.5 1.5 0 001.5-1.5v-7.848a2 2 0 00-.696-1.555l-3.5-2.5a2 2 0 00-2.608 0l-3.5 2.5A2 2 0 007 10.652z" stroke="#B45309" stroke-width="1.5"/><path d="M12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" stroke="#D97706" stroke-width="1.5"/><path d="M12 12.5v4" stroke="#D97706" stroke-width="1.5" stroke-linecap="round"/></svg>;
export const SellBirdsIcon = () => <svg {...actionIconProps} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 11.5l8.42 8.42a2 2 0 002.83 0l6.46-6.46a6 6 0 00-8.49-8.49L3 14.5V11.5z" stroke="#B45309" stroke-width="1.5"/><path d="M17.5 3.5l3 3M21 11l-3 3" stroke="#B45309" stroke-width="1.5" stroke-linecap="round"/><path d="M8 11.5a1 1 0 100-2 1 1 0 000 2z" fill="#F97316"/></svg>;
