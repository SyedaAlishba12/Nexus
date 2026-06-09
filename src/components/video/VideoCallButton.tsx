import React, { useState } from 'react';
import { Video } from 'lucide-react';
import { Button } from '../ui/Button';
import { VideoCall } from './VideoCall';

interface VideoCallButtonProps {
  variant?: 'icon' | 'button';
  participantName?: string;
  participantRole?: string;
  className?: string;
}

export const VideoCallButton: React.FC<VideoCallButtonProps> = ({
  variant = 'button',
  participantName,
  participantRole,
  className = ''
}) => {
  const [isCallOpen, setIsCallOpen] = useState(false);

  if (variant === 'icon') {
    return (
      <>
        <button
          onClick={() => setIsCallOpen(true)}
          className={`p-2 text-gray-600 hover:text-primary-600 hover:bg-gray-100 rounded-lg transition-colors ${className}`}
          title="Start video call"
        >
          <Video size={20} />
        </button>

        <VideoCall
          isOpen={isCallOpen}
          onClose={() => setIsCallOpen(false)}
          participantName={participantName}
          participantRole={participantRole}
        />
      </>
    );
  }

  return (
    <>
      <Button
        leftIcon={<Video size={18} />}
        onClick={() => setIsCallOpen(true)}
        className={className}
      >
        Start Call
      </Button>

      <VideoCall
        isOpen={isCallOpen}
        onClose={() => setIsCallOpen(false)}
        participantName={participantName}
        participantRole={participantRole}
      />
    </>
  );
};