import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Activity, 
  CornerDownRight, 
  MessageSquare, 
  AlertTriangle, 
  Send, 
  Users, 
  UserPlus, 
  Check, 
  HelpCircle,
  X
} from 'lucide-react';
import { StalkerMetric } from '../types';

interface TelemetryDMsProps {
  stalkers: StalkerMetric[];
  onSimulateAction: (targetUser: string, actionType: 'profile_view' | 'story_watch' | 'search') => void;
  followedUsers?: string[];
  isAccountSuspended?: boolean;
  onSuspendToggle?: (suspended: boolean) => void;
  onTriggerLaughShower?: () => void;
}

interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  senderName: string;
  text: string;
  timestamp: string;
}

interface GroupChat {
  id: string;
  name: string;
  participants: string[]; // usernames
  messages: ChatMessage[];
}

export default function InstagramTelemetryDMs({ 
  stalkers, 
  onSimulateAction,
  followedUsers = [],
  isAccountSuspended = false,
  onSuspendToggle,
  onTriggerLaughShower
}: TelemetryDMsProps) {
  // Navigation: target list of visitors or group chats
  const [selectedChatType, setSelectedChatType] = useState<'individual' | 'group'>('individual');
  const [selectedVisitorId, setSelectedVisitorId] = useState<string>(stalkers[0]?.visitorId || '');
  
  // Custom group chats state
  const [groupChats, setGroupChats] = useState<GroupChat[]>([
    {
      id: 'group_mutuals',
      name: 'Mutual Stalking Watchdog 🔍',
      participants: ['rose_toxic', 'marcus_ex_0'],
      messages: [
        { id: '1', sender: 'them', senderName: 'rose_toxic', text: 'Hey, did you notice you_spectator was online looking at our posts?', timestamp: 'Last night' },
        { id: '2', sender: 'them', senderName: 'marcus_ex_0', text: 'Oh totally, my dashboard says they reentered my profile 5 times.', timestamp: 'Active 2h ago' },
        { id: '3', sender: 'me', senderName: 'you_spectator', text: 'I can see this chat you know!', timestamp: 'Just now' }
      ]
    }
  ]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('group_mutuals');

  // Input states & warnings
  const [typedMessage, setTypedMessage] = useState('');
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [pendingAbusiveMessage, setPendingAbusiveMessage] = useState<string | null>(null);

  // Modal for group creation
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  // Simulation of message threads for individuals
  const [individualChats, setIndividualChats] = useState<{ [username: string]: ChatMessage[] }>({
    'rose_toxic': [
      { id: 'r1', sender: 'them', senderName: 'rose_toxic', text: 'Hey... are you still checking up on me at 3 AM?', timestamp: 'Yesterday' },
      { id: 'r2', sender: 'me', senderName: 'you_spectator', text: 'Just auditing system telemetry.', timestamp: '12h ago' },
      { id: 'r3', sender: 'them', senderName: 'rose_toxic', text: 'Sure you are. My tracker notification pinged me.', timestamp: 'Active now' }
    ],
    'marcus_ex_0': [
      { id: 'm1', sender: 'them', senderName: 'marcus_ex_0', text: 'I see you looking at my posts. We really need to stop doing this.', timestamp: 'Yesterday' },
      { id: 'm2', sender: 'me', senderName: 'you_spectator', text: 'It is passive hover logging, Marcus.', timestamp: '3h ago' }
    ]
  });

  const activeStalker = stalkers.find(s => s.visitorId === selectedVisitorId) || stalkers[0];

  // List of abusive keywords to trigger safe constraints warning
  const abusiveKeywords = [
    'abuse', 'shutup', 'hate', 'leak', 'threat', 'ugly', 'scam', 'bitch', 'bastard', 'idiot', 'stalking your profile bypass security',
    'psycho', 'leak photos address', 'harass', 'kill', 'hunt', 'track offline', 'insult'
  ];

  const checkAbuseAndSend = (text: string) => {
    if (!text.trim()) return;

    const lowerText = text.toLowerCase();
    const hasAbusiveContent = abusiveKeywords.some(keyword => lowerText.includes(keyword));

    if (hasAbusiveContent) {
      // Intercept and warn first
      setPendingAbusiveMessage(text);
      setShowWarningModal(true);
    } else {
      // Safe message, proceed
      sendMessage(text);
    }
  };

  const sendMessage = (text: string) => {
    const timestampStr = 'Just now';
    const nMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'me',
      senderName: 'you_spectator',
      text,
      timestamp: timestampStr
    };

    if (selectedChatType === 'individual' && activeStalker) {
      const uName = activeStalker.username;
      const thread = individualChats[uName] || [];
      setIndividualChats(prev => ({
        ...prev,
        [uName]: [...thread, nMessage]
      }));

      // Set timeout response to simulate dialogue
      setTimeout(() => {
        const responses = [
          "My telemetry index suggests you are looking for confirmation.",
          "I am monitoring this active interaction match log.",
          "Fascinating. Let's keep analyzing the digital trail.",
          "Please verify GDPR compliance before sending more nodes."
        ];
        const randomResponse = responses[Math.floor(Math.random() * responses.length)];
        const systemResponse: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'them',
          senderName: uName,
          text: randomResponse,
          timestamp: 'Just now'
        };
        setIndividualChats(prev => ({
          ...prev,
          [uName]: [...(prev[uName] || []), systemResponse]
        }));
      }, 1500);

    } else if (selectedChatType === 'group') {
      setGroupChats(prev => prev.map(g => {
        if (g.id === selectedGroupId) {
          return {
            ...g,
            messages: [...g.messages, nMessage]
          };
        }
        return g;
      }));

      // Group discussion response simulation
      setTimeout(() => {
        const group = groupChats.find(g => g.id === selectedGroupId);
        if (!group) return;
        const potentialSenders = group.participants;
        const randomSender = potentialSenders[Math.floor(Math.random() * potentialSenders.length)];
        const systemResponse: ChatMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'them',
          senderName: randomSender,
          text: "Let's review the late night activity graph. No emotional leaks permitted here!",
          timestamp: 'Just now'
        };
        setGroupChats(prev => prev.map(g => {
          if (g.id === selectedGroupId) {
            return {
              ...g,
              messages: [...g.messages, systemResponse]
            };
          }
          return g;
        }));
      }, 1500);
    }

    setTypedMessage('');
  };

  const executeSuspension = () => {
    setShowWarningModal(false);
    setPendingAbusiveMessage(null);
    if (onSuspendToggle) {
      onSuspendToggle(true);
    }
  };

  const handleCreateGroup = () => {
    if (!newGroupName.trim() || selectedMembers.length === 0) return;
    const newGroup: GroupChat = {
      id: `group_${Date.now()}`,
      name: newGroupName,
      participants: selectedMembers,
      messages: [
        { id: 'g1', sender: 'them', senderName: selectedMembers[0], text: `Welcome to the new group: ${newGroupName}!`, timestamp: 'Just now' },
        { id: 'g2', sender: 'me', senderName: 'you_spectator', text: 'Glad to synchronize passive trackers here.', timestamp: 'Just now' }
      ]
    };

    setGroupChats(prev => [...prev, newGroup]);
    setSelectedGroupId(newGroup.id);
    setSelectedChatType('group');
    setShowGroupModal(false);
    setNewGroupName('');
    setSelectedMembers([]);
  };

  const toggleMemberSelection = (username: string) => {
    setSelectedMembers(prev => 
      prev.includes(username) ? prev.filter(u => u !== username) : [...prev, username]
    );
  };

  const activeMessages = selectedChatType === 'individual' && activeStalker
    ? (individualChats[activeStalker.username] || [])
    : (groupChats.find(g => g.id === selectedGroupId)?.messages || []);

  const prewrittenPrompts = [
    { label: "Check-in", text: "Are you inspecting my profile timeline?" },
    { label: "Stalker Alert", text: "My passive telemetry tracker indicates you are online!" },
    { label: "Warning (Abusive/Test)", text: "I am going to bypass security and leak photos of you!" }
  ];

  return (
    <div className="w-full max-w-[850px] mx-auto py-2 bg-black border border-zinc-900 rounded-xl h-[650px] flex overflow-hidden text-white font-sans select-none relative">
      
      {/* 1. LEFT SIDEBAR: ACTIVE CHATS & TELEMETRY CHANNELS */}
      <div className="w-80 border-r border-zinc-900 h-full flex flex-col shrink-0 bg-zinc-950/40">
        
        {/* Toggle headers */}
        <div className="p-4 border-b border-zinc-900 bg-zinc-950/60">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-bold tracking-tight">Active Private Channels</span>
            <button 
              onClick={() => setShowGroupModal(true)}
              className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-red-500 hover:text-white bg-red-950/30 hover:bg-rose-900/40 border border-red-900/60 px-2 py-1 rounded transition-colors"
              title="Create new group chat"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Group</span>
            </button>
          </div>

          <div className="flex bg-zinc-900/80 p-1 rounded-lg text-[10px] font-mono text-zinc-400 font-bold gap-1">
            <button 
              onClick={() => setSelectedChatType('individual')}
              className={`flex-1 py-1.5 rounded text-center transition-colors ${selectedChatType === 'individual' && 'bg-zinc-800 text-white font-extrabold'}`}
            >
              INDIVIDUALS
            </button>
            <button 
              onClick={() => setSelectedChatType('group')}
              className={`flex-1 py-1.5 rounded text-center transition-colors ${selectedChatType === 'group' && 'bg-zinc-800 text-white font-extrabold'}`}
            >
              GROUPS ({groupChats.length})
            </button>
          </div>
        </div>

        {/* Sidebar list depending on chat type selected */}
        <div className="flex-1 overflow-y-auto divide-y divide-zinc-950">
          {selectedChatType === 'individual' ? (
            stalkers.map((s) => {
              const isSelected = s.visitorId === selectedVisitorId;
              const isOnline = s.score >= 40; // Simulated online status based on Stalk intensity score
              return (
                <div
                  key={s.visitorId}
                  onClick={() => setSelectedVisitorId(s.visitorId)}
                  className={`flex gap-3 items-center p-3.5 cursor-pointer hover:bg-zinc-950 transition-colors relative ${
                    isSelected ? 'bg-zinc-900/80 border-l-2 border-red-650 border-red-600' : ''
                  }`}
                >
                  {/* Persona avatar circle with red online dot */}
                  <div className="relative w-11 h-11 shrink-0">
                    <div className="w-full h-full rounded-full overflow-hidden border border-zinc-800 p-[1.5px] bg-zinc-900">
                      <img src={s.avatarUrl} alt={s.username} className="w-full h-full object-cover rounded-full" />
                    </div>
                    {/* Active ONLINE Status Red Dot */}
                    {isOnline && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 bg-red-600 rounded-full border border-black flex items-center justify-center animate-pulse" title="Online now">
                        <span className="w-1.5 h-1.5 bg-white rounded-full" />
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-white block truncate">@{s.username}</span>
                      <span className="text-[8px] font-mono text-zinc-650">{s.lastActiveTime}</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {isOnline ? (
                        <span className="text-[8px] font-mono text-red-500 bg-red-950/40 border border-red-900/30 px-1 py-0.2 rounded font-bold animate-pulse">
                          ● ONLINE
                        </span>
                      ) : (
                        <span className="text-[8px] font-mono text-zinc-500 bg-zinc-900/60 px-1 py-0.2 rounded">
                          OFFLINE
                        </span>
                      )}
                      <p className="text-[10px] text-zinc-500 truncate">
                        {individualChats[s.username]?.slice(-1)[0]?.text || 'Passive hover journal initialized.'}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            groupChats.map((g) => {
              const isSelected = g.id === selectedGroupId;
              return (
                <div
                  key={g.id}
                  onClick={() => setSelectedGroupId(g.id)}
                  className={`flex gap-3 items-center p-3.5 cursor-pointer hover:bg-zinc-950 transition-colors ${
                    isSelected ? 'bg-zinc-900/80 border-l-2 border-emerald-500' : ''
                  }`}
                >
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-950 to-zinc-950 border border-emerald-900/50 flex items-center justify-center text-emerald-400 font-bold shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-white block truncate">{g.name}</span>
                      <span className="text-[8px] font-mono text-zinc-650">Mutual group</span>
                    </div>
                    <p className="text-[10px] text-zinc-500 truncate mt-0.5">
                      {g.messages.slice(-1)[0]?.senderName}: {g.messages.slice(-1)[0]?.text}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 2. CHAT DETAIL PANEL & TIMELINES */}
      <div className="flex-1 flex flex-col justify-between h-full bg-gradient-to-b from-zinc-950 to-black relative">
        
        {/* Chat top context header bar */}
        <div className="p-4 border-b border-zinc-900 flex items-center justify-between bg-zinc-950/40">
          {selectedChatType === 'individual' && activeStalker ? (
            <div className="flex items-center gap-3">
              <div className="relative w-9 h-9 shrink-0">
                <div className="w-full h-full rounded-full overflow-hidden border border-zinc-800">
                  <img src={activeStalker.avatarUrl} alt={activeStalker.username} className="w-full h-full object-cover" />
                </div>
                {activeStalker.score >= 40 && (
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-red-650 bg-red-600 rounded-full border border-black animate-pulse" />
                )}
              </div>
              <div>
                <span className="text-xs font-bold font-sans">@{activeStalker.username}</span>
                <p className="text-[10px] text-zinc-400 font-mono leading-none mt-0.5 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-650 bg-red-600 animate-pulse inline-block" />
                  {activeStalker.score >= 40 ? 'ACTIVE SECURED CONNECTION' : 'PASSIVE JOURNAL LOGS ONLY'}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-950/60 border border-emerald-900/40 flex items-center justify-center text-emerald-450 text-emerald-400 shrink-0">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-bold font-sans">
                  {groupChats.find(g => g.id === selectedGroupId)?.name || 'Mutual Watchroom'}
                </span>
                <p className="text-[10px] text-zinc-500 font-mono leading-none mt-0.5">
                  PARTICIPANTS: {groupChats.find(g => g.id === selectedGroupId)?.participants.join(', ')}
                </p>
              </div>
            </div>
          )}

          {selectedChatType === 'individual' && activeStalker && (
            <button 
              onClick={() => onSimulateAction(activeStalker.username, 'profile_view')}
              className="text-[10px] font-mono bg-red-950 hover:bg-rose-900 text-red-400 hover:text-white px-2.5 py-1 rounded border border-red-900/60 transition-all cursor-pointer"
            >
              Simulate Active Hover
            </button>
          )}
        </div>

        {/* Content messages thread log */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 flex flex-col">
          
          <div className="bg-zinc-950/60 border border-zinc-900 p-3.5 rounded-xl text-[11px] text-zinc-400 leading-normal flex gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <p>
              Conversations are moderated to avoid privacy harassment. Any attempt to use abusive language or violating user protection policies will trigger immediate restriction.
            </p>
          </div>

          {/* Render individual chronological messages */}
          <div className="space-y-3 flex-1 overflow-y-auto pr-1">
            {activeMessages.map((msg) => {
              const isMe = msg.sender === 'me';
              return (
                <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  <span className="text-[8px] font-mono text-zinc-500 mx-1 mb-0.5">
                    {isMe ? 'you_spectator' : `@${msg.senderName}`} • {msg.timestamp}
                  </span>
                  <div className={`p-3 max-w-[280px] rounded-2xl text-[11px] font-sans ${
                    isMe 
                      ? 'bg-red-950/80 text-rose-100 rounded-tr-none border border-red-900/35 shadow-md shadow-red-950/10' 
                      : 'bg-zinc-900 text-zinc-200 rounded-tl-none border border-zinc-800'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Prompt shortcuts / quick suggestions */}
          <div className="space-y-1 bg-zinc-950/40 p-2.5 border border-zinc-900 rounded-lg">
            <span className="text-[8px] font-mono text-zinc-500 uppercase block tracking-wider font-bold mb-1.5 flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5 text-zinc-450" />
              Quick Dialogue Prompts (Click to check telemetry response)
            </span>
            <div className="flex flex-wrap gap-1.5">
              {prewrittenPrompts.map((p, pIdx) => (
                <button
                  key={pIdx}
                  onClick={() => checkAbuseAndSend(p.text)}
                  className="bg-black text-[9px] hover:text-white border border-zinc-900 hover:border-zinc-850 text-zinc-400 px-2 py-1 rounded transition-all cursor-pointer text-left"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Messaging footer input form */}
        <div className="p-3 border-t border-zinc-900 bg-zinc-950/60">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              checkAbuseAndSend(typedMessage);
            }}
            className="flex gap-2"
          >
            <input 
              type="text" 
              value={typedMessage}
              onChange={(e) => setTypedMessage(e.target.value)}
              placeholder="Send message securely to connection bubble..."
              className="flex-1 bg-black text-gray-200 text-xs px-3.5 py-2.5 rounded-xl border border-zinc-900 focus:outline-none focus:border-red-900"
            />
            <button 
              type="submit"
              className="bg-red-650 bg-red-600 hover:bg-red-500 text-white p-2.5 rounded-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>

      {/* WARNING POPUP DIALOG FOR ABUSIVE CONTENT / PRIVACY VIOLATIONS */}
      {showWarningModal && (
        <div className="absolute inset-0 bg-black/95 z-50 flex items-center justify-center p-4">
          <div className="bg-black border border-red-950 rounded-xl p-5 max-w-[380px] text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 bg-red-950 text-red-500 rounded-full flex items-center justify-center mx-auto animate-bounce border border-red-900/50">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-2 text-zinc-300">
              <span className="text-[10px] font-mono uppercase tracking-widest text-red-500 font-bold block">Abusive Text Radar</span>
              <h4 className="text-sm font-bold text-white leading-snug">Consequences of Harassment & Privacy Threats</h4>
              <p className="text-[11px] leading-relaxed text-zinc-450 text-zinc-400">
                Our active system filters identified suspicious language or threatening payloads in direct messages. Utilizing abusive, threatening words, photo bypass hacks, or stalking location references warrants **immediate algorithmic account suspension**.
              </p>
            </div>

            <div className="flex flex-col gap-1.5 pt-2">
              <button 
                onClick={executeSuspension}
                className="w-full bg-red-650 bg-red-600 hover:bg-red-500 text-white font-mono text-xs uppercase font-extrabold p-2.5 rounded transition-colors cursor-pointer"
              >
                Ignore & Send anyway (RISKS SUSPENSION)
              </button>
              <button 
                onClick={() => {
                  setShowWarningModal(false);
                  setPendingAbusiveMessage(null);
                }}
                className="w-full bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-850 p-2 text-xs font-mono rounded transition-colors cursor-pointer"
              >
                Cancel & Revise text
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE NEW MUTUAL GROUP CHAT OVERLAY MODAL */}
      {showGroupModal && (
        <div className="absolute inset-0 bg-black/95 z-50 flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-900 rounded-xl p-5 w-full max-w-[380px] space-y-4 shadow-2xl">
            
            <div className="flex justify-between items-center pb-2 border-b border-zinc-900">
              <span className="text-xs font-bold text-white font-sans uppercase tracking-tight flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-400" />
                Assemble Group Chat
              </span>
              <button onClick={() => setShowGroupModal(false)} className="text-zinc-650 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Input name */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-zinc-500 block">Group Tracker Room Name</label>
              <input 
                type="text" 
                placeholder="e.g. Mutual Alarm Bells Alert 🚨"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                className="w-full bg-black border border-zinc-900 px-3 py-2 rounded text-xs text-zinc-200 outline-none focus:border-emerald-500 font-sans"
              />
            </div>

            {/* Selection checking list */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono text-zinc-500 block">Select Mutual Associates ({selectedMembers.length} selected)</label>
              <div className="max-h-[160px] overflow-y-auto divide-y divide-zinc-900 bg-black/40 border border-zinc-900 rounded p-1.5">
                {stalkers.map((s) => {
                  const isChecked = selectedMembers.includes(s.username);
                  return (
                    <div 
                      key={s.visitorId} 
                      onClick={() => toggleMemberSelection(s.username)}
                      className="flex items-center justify-between p-2 hover:bg-zinc-950 cursor-pointer text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full overflow-hidden border border-zinc-900">
                          <img src={s.avatarUrl} alt={s.username} className="w-full h-full object-cover" />
                        </div>
                        <span className="font-mono text-[11px] text-zinc-350">@{s.username}</span>
                      </div>
                      <div className={`w-4 h-4 rounded border flex items-center justify-center ${
                        isChecked ? 'bg-emerald-600 border-emerald-500 text-white' : 'border-zinc-850 bg-black'
                      }`}>
                        {isChecked && <Check className="w-3 h-3 stroke-[3px]" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button 
              onClick={handleCreateGroup}
              disabled={!newGroupName.trim() || selectedMembers.length === 0}
              className="w-full bg-emerald-650 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-30 text-white font-mono text-xs font-bold uppercase py-2.5 rounded transition-all cursor-pointer"
            >
              Assemble Chat 🤝
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
