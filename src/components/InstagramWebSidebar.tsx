import React from 'react';
import { 
  Home, Search, Compass, Tv, MessageCircle, BarChart2, 
  Settings, PlusSquare, User, Menu, RefreshCw, LogOut, Radio 
} from 'lucide-react';
import ExsLogo from './ExsLogo';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  syncCount: number;
  onSync: () => void;
  username: string;
}

export default function InstagramWebSidebar({ 
  activeTab, 
  setActiveTab, 
  onLogout, 
  syncCount, 
  onSync,
  username
}: SidebarProps) {
  
interface MenuItem {
    id: string;
    label: string;
    icon: any;
    alert?: boolean;
  }

  const menuItems: MenuItem[] = [
    { id: 'feed', label: 'Home', icon: Home },
    { id: 'search', label: 'Search', icon: Search },
    { id: 'explore', label: 'Explore Signals', icon: Compass },
    { id: 'reels', label: 'Reels', icon: Tv },
    { id: 'messages', label: 'Intel Reports', icon: MessageCircle, alert: true },
    { id: 'insights', label: 'Professional Panel', icon: BarChart2 },
    { id: 'live', label: 'Transmit Live 📡', icon: Radio },
    { id: 'settings', label: 'Audit settings', icon: Settings },
    { id: 'create', label: 'Create Post', icon: PlusSquare },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  return (
    <>
      {/* DESKTOP SIDEBAR: visible on large screens */}
      <aside className="hidden md:flex flex-col justify-between w-64 xl:w-60 h-screen sticky top-0 bg-black border-r border-zinc-900 px-3 py-6 shrink-0 select-none text-white">
        <div className="space-y-8">
          
          {/* Cursive Logo with Custom Graphics */}
          <div className="px-4 py-2 cursor-pointer active:opacity-80 flex flex-col items-start" onClick={() => setActiveTab('feed')}>
            <div className="-ml-3 -my-2">
              <ExsLogo size="medium" />
            </div>
            <span className="text-[8px] font-mono text-rose-500 block tracking-widest mt-1">
              EMOTIONAL DAEMON 2.8
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5">
            {menuItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-left text-sm transition-all group cursor-pointer ${
                    isActive 
                      ? 'bg-zinc-900 text-white font-bold' 
                      : 'text-zinc-300 hover:bg-zinc-950 hover:text-white'
                  }`}
                >
                  <div className="relative flex items-center justify-center">
                    <Icon className={`w-6 h-6 transition-transform group-hover:scale-105 ${isActive ? 'text-red-500 fill-current/10' : 'text-zinc-300'}`} />
                    {item.alert && (
                      <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-600 rounded-full border border-black animate-ping" />
                    )}
                  </div>
                  <span className="font-sans text-[15px]">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer actions inside sidebar */}
        <div className="space-y-4 px-2 pt-4 border-t border-zinc-900/40">
          
          {/* Synchronize grid button */}
          <button
            onClick={onSync}
            className="w-full flex items-center gap-3.5 px-4 py-3 rounded-lg text-xs font-mono text-zinc-400 hover:text-white transition-colors cursor-pointer hover:bg-zinc-900/30"
          >
            <RefreshCw className="w-4 h-4 text-rose-500 animate-spin" />
            <span>Sync Matrix Logs ({syncCount})</span>
          </button>

          {/* Log out profile trigger */}
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3.5 px-4 py-3 rounded-lg text-xs font-mono text-zinc-500 hover:text-red-400 transition-colors cursor-pointer hover:bg-zinc-900/20"
          >
            <LogOut className="w-4 h-4" />
            <span>Erasure & Reset</span>
          </button>

          {/* Active user status tag */}
          <div className="flex items-center gap-2 px-3.5 py-1 text-[10px] font-mono text-zinc-650 bg-zinc-950 rounded-md border border-zinc-900">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-600 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
            </span>
            <span className="text-zinc-500 truncate uppercase">GRID ENCRYPTED</span>
          </div>

        </div>
      </aside>

      {/* MOBILE BOTTOM NAV BAR: visible on screens below md */}
      <div className="md:hidden fixed bottom-0 inset-x-0 h-14 bg-black border-t border-zinc-900 z-50 flex items-center justify-around text-zinc-400 select-none">
        {/* 1. Home Feed */}
        <button
          onClick={() => setActiveTab('feed')}
          className={`flex flex-col items-center justify-center p-2 relative cursor-pointer ${activeTab === 'feed' ? 'text-red-500' : 'hover:text-white'}`}
        >
          <Home className="w-6 h-6" />
        </button>

        {/* 2. Search Target */}
        <button
          onClick={() => setActiveTab('search')}
          className={`flex flex-col items-center justify-center p-2 relative cursor-pointer ${activeTab === 'search' ? 'text-red-500' : 'hover:text-white'}`}
        >
          <Search className="w-6 h-6" />
        </button>

        {/* 3. Create Post (ACTIVE) */}
        <button
          onClick={() => setActiveTab('create')}
          className="flex flex-col items-center justify-center p-2 relative cursor-pointer text-zinc-400 hover:text-white"
        >
          <PlusSquare className="w-6 h-6 text-rose-500" />
        </button>

        {/* 4. Live Broadcast */}
        <button
          onClick={() => setActiveTab('live')}
          className={`flex flex-col items-center justify-center p-2 relative cursor-pointer ${activeTab === 'live' ? 'text-red-500' : 'hover:text-white'}`}
        >
          <Radio className="w-6 h-6" />
        </button>

        {/* 5. Profile */}
        <button
          onClick={() => setActiveTab('profile')}
          className={`p-2 relative flex items-center justify-center cursor-pointer ${activeTab === 'profile' ? 'text-red-500' : 'hover:text-white'}`}
        >
          <User className="w-6 h-6" />
        </button>
      </div>

      {/* MOBILE TOP HEADER */}
      <header className="md:hidden fixed top-0 inset-x-0 h-14 bg-black border-b border-zinc-900 px-4 flex items-center justify-between z-50">
        <div className="flex items-center -ml-3 select-none cursor-pointer" onClick={() => setActiveTab('feed')}>
          <ExsLogo size="small" />
        </div>
        
        {/* Quick Sync & Insights Trigger on Mobile Header */}
        <div className="flex items-center gap-4">
          <button onClick={onSync} className="p-1 text-red-500 cursor-pointer">
            <RefreshCw className="w-5 h-5" />
          </button>
          <button onClick={() => setActiveTab('messages')} className="p-1 relative text-white cursor-pointer">
            <MessageCircle className="w-5 h-5" />
            <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          </button>
        </div>
      </header>
    </>
  );
}
