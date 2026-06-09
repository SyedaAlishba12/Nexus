import React, { useState, useRef, useEffect } from 'react';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Phone,
  Monitor,
  MonitorOff,
  Camera,
  Settings,
  Users,
  MessageSquare,
  X,
  Maximize2,
  Minimize2,
  MoreVertical,
  Grid3x3,
  Copy,
  Check,
  AlertCircle
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';

interface VideoCallProps {
  isOpen: boolean;
  onClose: () => void;
  participantName?: string;
  participantRole?: string;
}

export const VideoCall: React.FC<VideoCallProps> = ({
  isOpen,
  onClose,
  participantName = 'Guest User',
  participantRole = 'Participant'
}) => {
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [isAudioOn, setIsAudioOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showParticipants, setShowParticipants] = useState(false);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [layoutView, setLayoutView] = useState<'speaker' | 'grid'>('speaker');
  const [linkCopied, setLinkCopied] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const [isLoadingCamera, setIsLoadingCamera] = useState(true);
  
  const [chatMessages, setChatMessages] = useState<{ sender: string; message: string; time: string; isOwn: boolean }[]>([
    {
      sender: 'System',
      message: `${participantName} joined the call`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isOwn: false
    }
  ]);
  const [newMessage, setNewMessage] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  // Video refs
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Mock participants
  const participants = [
    { id: 1, name: 'You', role: 'Host', isAudioOn: isAudioOn, isVideoOn: isVideoOn, isPresenting: isScreenSharing },
    { id: 2, name: participantName, role: participantRole, isAudioOn: true, isVideoOn: false, isPresenting: false }
  ];

  // Initialize camera when component mounts
  useEffect(() => {
    if (isOpen && isVideoOn) {
      startCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen]);

  // Handle video toggle
  useEffect(() => {
    if (isOpen) {
      if (isVideoOn) {
        startCamera();
      } else {
        stopCamera();
      }
    }
  }, [isVideoOn, isOpen]);

  // Start camera
  const startCamera = async () => {
    try {
      setIsLoadingCamera(true);
      setCameraError(false);
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        },
        audio: true
      });

      streamRef.current = stream;

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
        localVideoRef.current.onloadedmetadata = () => {
          localVideoRef.current?.play();
          setIsLoadingCamera(false);
        };
      }

      // Mute/unmute audio track based on state
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = isAudioOn;
      }

    } catch (error) {
      console.error('Error accessing camera:', error);
      setCameraError(true);
      setIsLoadingCamera(false);
      setIsVideoOn(false);
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.stop();
      });
      streamRef.current = null;
    }

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
  };

  // Call timer
  useEffect(() => {
    if (!isOpen) return;

    const timer = setInterval(() => {
      setCallDuration((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen]);

  // Auto scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEndCall = () => {
    if (window.confirm('Are you sure you want to leave the call?')) {
      stopCamera();
      setCallDuration(0);
      onClose();
    }
  };

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;

    const newMsg = {
      sender: 'You',
      message: newMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isOwn: true
    };

    setChatMessages((prev) => [...prev, newMsg]);
    setNewMessage('');

    // Simulate response after 2 seconds
    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: participantName,
          message: 'Thanks for the message!',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isOwn: false
        }
      ]);
    }, 2000);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const toggleVideo = () => {
    setIsVideoOn(!isVideoOn);
  };

  const toggleAudio = () => {
    const newAudioState = !isAudioOn;
    setIsAudioOn(newAudioState);
    
    // Toggle audio track
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = newAudioState;
      }
    }
  };

  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true
        });
        
        setIsScreenSharing(true);
        
        // When user stops sharing via browser UI
        screenStream.getVideoTracks()[0].onended = () => {
          setIsScreenSharing(false);
        };
        
      } catch (error) {
        console.error('Error sharing screen:', error);
      }
    } else {
      setIsScreenSharing(false);
    }
  };

  const copyMeetingLink = () => {
    const mockLink = `https://nexus-meet.com/call/${Math.random().toString(36).substr(2, 9)}`;
    navigator.clipboard.writeText(mockLink);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-900 z-50 flex flex-col">
      {/* Header Bar */}
      <div className="bg-gray-800 px-4 md:px-6 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-white text-sm md:text-base font-medium">
              {formatDuration(callDuration)}
            </span>
          </div>
          
          <div className="hidden md:block h-6 w-px bg-gray-600"></div>
          
          <div className="text-white">
            <h3 className="text-sm md:text-base font-semibold">Meeting Room</h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={copyMeetingLink}
            className="hidden md:flex items-center gap-2 px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm"
            title="Copy meeting link"
          >
            {linkCopied ? (
              <>
                <Check size={16} />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy size={16} />
                <span>Copy Link</span>
              </>
            )}
          </button>

          <button
            onClick={() => setLayoutView(layoutView === 'speaker' ? 'grid' : 'speaker')}
            className="p-2 text-white hover:bg-gray-700 rounded-lg transition-colors"
            title={layoutView === 'speaker' ? 'Grid view' : 'Speaker view'}
          >
            <Grid3x3 size={20} />
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-2 text-white hover:bg-gray-700 rounded-lg transition-colors"
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
          </button>

          <button
            onClick={() => setShowMoreOptions(!showMoreOptions)}
            className="p-2 text-white hover:bg-gray-700 rounded-lg transition-colors"
          >
            <MoreVertical size={20} />
          </button>
        </div>
      </div>

      {/* Main Video Area */}
      <div className="flex-1 relative bg-black overflow-hidden">
        {/* Grid or Speaker View */}
        <div className={`w-full h-full p-2 md:p-4 ${layoutView === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4' : 'flex items-center justify-center'}`}>
          
          {/* Remote Participant */}
          <div className={`${layoutView === 'speaker' ? 'w-full h-full' : 'relative aspect-video'} bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg overflow-hidden flex items-center justify-center`}>
            <div className="text-center">
              <div className="w-24 h-24 md:w-32 md:h-32 bg-primary-600 rounded-full flex items-center justify-center mb-4 mx-auto">
                <span className="text-white text-3xl md:text-4xl font-bold">
                  {participantName.charAt(0).toUpperCase()}
                </span>
              </div>
              <p className="text-white text-lg md:text-xl font-semibold">{participantName}</p>
              <Badge variant="secondary" className="mt-2">
                <VideoOff size={14} className="inline mr-1" />
                Camera Off
              </Badge>
            </div>

            {/* Participant name overlay */}
            <div className="absolute bottom-3 left-3 bg-black bg-opacity-60 px-3 py-1 rounded-lg">
              <span className="text-white text-sm font-medium flex items-center gap-2">
                {participantName}
                {!participants[1].isAudioOn && <MicOff size={14} className="text-red-400" />}
              </span>
            </div>
          </div>

          {/* Local Video (in grid view) */}
          {layoutView === 'grid' && (
            <div className="relative aspect-video bg-gray-900 rounded-lg overflow-hidden">
              {isVideoOn && !cameraError ? (
                <>
                  <video
                    ref={localVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover transform scale-x-[-1]"
                  />
                  {isLoadingCamera && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                      <div className="text-center text-white">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-2"></div>
                        <p className="text-sm">Starting camera...</p>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
                  <div className="text-center text-white">
                    {cameraError ? (
                      <>
                        <AlertCircle size={48} className="mx-auto mb-2 text-red-400" />
                        <p className="text-sm">Camera access denied</p>
                        <button
                          onClick={startCamera}
                          className="mt-2 text-xs text-primary-400 hover:text-primary-300"
                        >
                          Try again
                        </button>
                      </>
                    ) : (
                      <>
                        <div className="w-20 h-20 md:w-24 md:h-24 bg-white bg-opacity-20 rounded-full flex items-center justify-center mb-2 mx-auto">
                          <span className="text-2xl md:text-3xl font-bold">Y</span>
                        </div>
                        <p className="text-sm">You</p>
                        <Badge variant="danger" className="mt-2">Camera Off</Badge>
                      </>
                    )}
                  </div>
                </div>
              )}

              <div className="absolute bottom-3 left-3 bg-black bg-opacity-60 px-3 py-1 rounded-lg">
                <span className="text-white text-sm font-medium flex items-center gap-2">
                  You (Host)
                  {!isAudioOn && <MicOff size={14} className="text-red-400" />}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Local Video PiP (in speaker view) */}
        {layoutView === 'speaker' && (
          <div className="absolute bottom-4 right-4 w-48 h-36 md:w-64 md:h-48 bg-gray-800 rounded-lg overflow-hidden shadow-2xl border-2 border-gray-700">
            {isVideoOn && !cameraError ? (
              <>
                <video
                  ref={localVideoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform scale-x-[-1]"
                />
                {isLoadingCamera && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                    <div className="text-center text-white">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="w-full h-full bg-gray-900 flex items-center justify-center">
                {cameraError ? (
                  <div className="text-center text-gray-400">
                    <AlertCircle size={32} className="mx-auto mb-2 text-red-400" />
                    <p className="text-xs">No camera</p>
                  </div>
                ) : (
                  <div className="text-center text-gray-400">
                    <VideoOff size={32} md:size={48} className="mx-auto mb-2" />
                    <p className="text-xs md:text-sm">Camera Off</p>
                  </div>
                )}
              </div>
            )}

            <div className="absolute bottom-2 left-2 right-2">
              <div className="bg-black bg-opacity-60 px-2 py-1 rounded text-center">
                <span className="text-white text-xs font-medium flex items-center justify-center gap-1">
                  You {!isAudioOn && <MicOff size={12} className="text-red-400" />}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Participants Panel */}
        {showParticipants && (
          <div className="absolute right-0 top-0 bottom-0 w-80 bg-white shadow-2xl flex flex-col z-20">
            <div className="bg-gray-800 px-4 py-3 flex justify-between items-center">
              <h3 className="text-white font-semibold flex items-center gap-2">
                <Users size={20} />
                Participants ({participants.length})
              </h3>
              <button
                onClick={() => setShowParticipants(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {participants.map((participant) => (
                <div key={participant.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
                      <span className="text-white font-semibold">
                        {participant.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{participant.name}</p>
                      <p className="text-xs text-gray-500">{participant.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {participant.isPresenting && (
                      <Monitor size={16} className="text-primary-600" />
                    )}
                    {!participant.isAudioOn && (
                      <MicOff size={16} className="text-red-500" />
                    )}
                    {!participant.isVideoOn && (
                      <VideoOff size={16} className="text-gray-400" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Chat Panel */}
        {showChat && (
          <div className="absolute right-0 top-0 bottom-0 w-80 md:w-96 bg-white shadow-2xl flex flex-col z-20">
            <div className="bg-gray-800 px-4 py-3 flex justify-between items-center">
              <h3 className="text-white font-semibold flex items-center gap-2">
                <MessageSquare size={20} />
                Chat
              </h3>
              <button
                onClick={() => setShowChat(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`${msg.isOwn ? 'text-right' : 'text-left'}`}>
                  <div className={`inline-block max-w-[80%] ${
                    msg.isOwn
                      ? 'bg-primary-600 text-white' 
                      : msg.sender === 'System'
                      ? 'bg-gray-200 text-gray-600 text-center'
                      : 'bg-white text-gray-900 shadow-sm'
                  } rounded-lg px-4 py-2`}>
                    {msg.sender !== 'System' && (
                      <p className="text-xs font-semibold mb-1 opacity-75">{msg.sender}</p>
                    )}
                    <p className="text-sm">{msg.message}</p>
                    <p className="text-xs opacity-60 mt-1">{msg.time}</p>
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            <div className="border-t bg-white p-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type a message..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <Button onClick={handleSendMessage} disabled={!newMessage.trim()}>
                  Send
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Settings Panel */}
        {showSettings && (
          <div className="absolute top-16 right-4 w-80 bg-white rounded-lg shadow-2xl p-4 z-30">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-gray-900">Settings</h3>
              <button
                onClick={() => setShowSettings(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Camera
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500">
                  <option>Default Camera</option>
                  <option>External Webcam</option>
                  <option>Virtual Camera</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Microphone
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500">
                  <option>Default Microphone</option>
                  <option>External Mic</option>
                  <option>Headset Microphone</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Speaker
                </label>
                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500">
                  <option>Default Speaker</option>
                  <option>Headphones</option>
                  <option>External Speaker</option>
                </select>
              </div>

              <div className="pt-4 border-t">
                <Button variant="outline" fullWidth onClick={startCamera}>
                  Test Camera
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* More Options Menu */}
        {showMoreOptions && (
          <div className="absolute top-16 right-4 w-64 bg-white rounded-lg shadow-2xl py-2 z-30">
            <button
              onClick={() => {
                alert('Recording started (mock)');
                setShowMoreOptions(false);
              }}
              className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-3"
            >
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              Start Recording
            </button>
            <button
              onClick={() => {
                copyMeetingLink();
                setShowMoreOptions(false);
              }}
              className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-3"
            >
              <Copy size={16} />
              Copy Meeting Link
            </button>
            <button
              onClick={() => {
                setShowSettings(true);
                setShowMoreOptions(false);
              }}
              className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-3"
            >
              <Settings size={16} />
              Settings
            </button>
            <div className="border-t my-2"></div>
            <button
              onClick={() => {
                alert('Reporting issue (mock)');
                setShowMoreOptions(false);
              }}
              className="w-full px-4 py-2 text-left hover:bg-gray-100 text-red-600 flex items-center gap-3"
            >
              Report an Issue
            </button>
          </div>
        )}
      </div>

      {/* Control Bar */}
      <div className="bg-gray-800 px-4 md:px-6 py-4">
        <div className="flex justify-between items-center max-w-4xl mx-auto">
          {/* Left Side - Meeting Info */}
          <div className="hidden md:flex items-center gap-2 text-white text-sm">
            <Users size={16} />
            <span>{participants.length} participants</span>
          </div>

          {/* Center - Main Controls */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Microphone */}
            <button
              onClick={toggleAudio}
              className={`p-3 md:p-4 rounded-full transition-all ${
                isAudioOn 
                  ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                  : 'bg-red-600 hover:bg-red-700 text-white'
              }`}
              title={isAudioOn ? 'Mute' : 'Unmute'}
            >
              {isAudioOn ? <Mic size={20} /> : <MicOff size={20} />}
            </button>

            {/* Camera */}
            <button
              onClick={toggleVideo}
              className={`p-3 md:p-4 rounded-full transition-all ${
                isVideoOn 
                  ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                  : 'bg-red-600 hover:bg-red-700 text-white'
              }`}
              title={isVideoOn ? 'Turn off camera' : 'Turn on camera'}
            >
              {isVideoOn ? <Video size={20} /> : <VideoOff size={20} />}
            </button>

            {/* Screen Share */}
            <button
              onClick={toggleScreenShare}
              className={`hidden md:block p-3 md:p-4 rounded-full transition-all ${
                isScreenSharing 
                  ? 'bg-primary-600 hover:bg-primary-700 text-white' 
                  : 'bg-gray-700 hover:bg-gray-600 text-white'
              }`}
              title={isScreenSharing ? 'Stop sharing' : 'Share screen'}
            >
              {isScreenSharing ? <MonitorOff size={20} /> : <Monitor size={20} />}
            </button>

            {/* Chat */}
            <button
              onClick={() => setShowChat(!showChat)}
              className={`p-3 md:p-4 rounded-full transition-all relative ${
                showChat 
                  ? 'bg-primary-600 hover:bg-primary-700 text-white' 
                  : 'bg-gray-700 hover:bg-gray-600 text-white'
              }`}
              title="Toggle chat"
            >
              <MessageSquare size={20} />
              {chatMessages.length > 1 && !showChat && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {chatMessages.length - 1}
                </span>
              )}
            </button>

            {/* Participants */}
            <button
              onClick={() => setShowParticipants(!showParticipants)}
              className={`hidden md:block p-3 md:p-4 rounded-full transition-all ${
                showParticipants 
                  ? 'bg-primary-600 hover:bg-primary-700 text-white' 
                  : 'bg-gray-700 hover:bg-gray-600 text-white'
              }`}
              title="Show participants"
            >
              <Users size={20} />
            </button>

            {/* End Call */}
            <button
              onClick={handleEndCall}
              className="p-3 md:p-4 rounded-full bg-red-600 hover:bg-red-700 text-white transition-all ml-2"
              title="Leave call"
            >
              <Phone size={20} className="rotate-135" />
            </button>
          </div>

          {/* Right Side - Settings */}
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 text-white hover:bg-gray-700 rounded-lg transition-colors"
              title="Settings"
            >
              <Settings size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};