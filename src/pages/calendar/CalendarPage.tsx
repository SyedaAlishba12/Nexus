import React, { useState, useCallback } from 'react';
import { SlotInfo } from 'react-big-calendar';
import { Calendar, Plus, Clock, CheckCircle, Video, Users } from 'lucide-react';
import moment from 'moment';
import { Button } from '../../components/ui/Button';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { CalendarView, Meeting } from '../../components/calendar/CalendarView';
import { MeetingModal, MeetingRequestCard, MeetingRequest } from '../../components/calendar/MeetingScheduler';
import { useAuth } from '../../context/AuthContext';
import { VideoCallButton } from '../../components/video/VideoCallButton';
// Mock Data
const initialMeetings: Meeting[] = [
  {
    id: '1',
    title: 'Investment Discussion',
    start: new Date(2024, 0, 15, 10, 0),
    end: new Date(2024, 0, 15, 11, 0),
    type: 'meeting',
    status: 'confirmed',
    description: 'Discuss Series A funding',
    location: 'Video Call'
  },
  {
    id: '2',
    title: 'Available for Meetings',
    start: new Date(2024, 0, 16, 9, 0),
    end: new Date(2024, 0, 16, 12, 0),
    type: 'availability',
    status: 'confirmed'
  }
];

const initialRequests: MeetingRequest[] = [
  {
    id: 'req1',
    fromUserId: '3',
    fromUserName: 'Sarah Johnson',
    proposedTime: new Date(2024, 0, 20, 10, 0),
    duration: 60,
    message: 'Would like to discuss your AI startup and potential investment opportunities.',
    status: 'pending'
  },
  {
    id: 'req2',
    fromUserId: '1',
    fromUserName: 'John Doe',
    proposedTime: new Date(2024, 0, 22, 15, 0),
    duration: 30,
    message: 'Quick sync about investment terms and next steps.',
    status: 'pending'
  }
];

export const CalendarPage: React.FC = () => {
  const { user } = useAuth();
  const [meetings, setMeetings] = useState<Meeting[]>(initialMeetings);
  const [meetingRequests, setMeetingRequests] = useState<MeetingRequest[]>(initialRequests);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | undefined>();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();

  const handleSelectSlot = useCallback((slotInfo: SlotInfo) => {
    setSelectedDate(slotInfo.start);
    setSelectedMeeting(undefined);
    setIsModalOpen(true);
  }, []);

  const handleSelectEvent = useCallback((event: Meeting) => {
    setSelectedMeeting(event);
    setSelectedDate(undefined);
    setIsModalOpen(true);
  }, []);

  const handleSaveMeeting = useCallback((meetingData: Partial<Meeting>) => {
    if (selectedMeeting) {
      setMeetings(prev => prev.map(m => 
        m.id === selectedMeeting.id ? { ...m, ...meetingData } as Meeting : m
      ));
    } else {
      const newMeeting: Meeting = {
        id: `meeting-${Date.now()}`,
        title: meetingData.title || 'New Meeting',
        start: meetingData.start || new Date(),
        end: meetingData.end || new Date(),
        type: meetingData.type || 'meeting',
        status: 'confirmed',
        description: meetingData.description,
        location: meetingData.location
      };
      setMeetings(prev => [...prev, newMeeting]);
    }
  }, [selectedMeeting]);

  const handleAcceptRequest = useCallback((requestId: string) => {
    const request = meetingRequests.find(r => r.id === requestId);
    if (request) {
      const newMeeting: Meeting = {
        id: `meeting-${Date.now()}`,
        title: `Meeting with ${request.fromUserName}`,
        start: request.proposedTime,
        end: new Date(request.proposedTime.getTime() + request.duration * 60000),
        type: 'meeting',
        status: 'confirmed',
        description: request.message,
        location: 'Video Call'
      };
      
      setMeetings(prev => [...prev, newMeeting]);
      setMeetingRequests(prev => prev.map(r => 
        r.id === requestId ? { ...r, status: 'accepted' as const } : r
      ));
    }
  }, [meetingRequests]);

  const handleDeclineRequest = useCallback((requestId: string) => {
    setMeetingRequests(prev => prev.map(r => 
      r.id === requestId ? { ...r, status: 'declined' as const } : r
    ));
  }, []);

  const pendingRequests = meetingRequests.filter(r => r.status === 'pending');
  const upcomingMeetings = meetings
    .filter(m => m.start >= new Date() && m.status === 'confirmed' && m.type === 'meeting')
    .sort((a, b) => a.start.getTime() - b.start.getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Calendar & Scheduling</h1>
          <p className="text-gray-600">Manage your meetings and availability</p>
        </div>
        
        <Button leftIcon={<Plus size={18} />} onClick={() => {
          setSelectedMeeting(undefined);
          setSelectedDate(new Date());
          setIsModalOpen(true);
        }}>
          Add Event
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-primary-50 border border-primary-100">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 rounded-full mr-4">
                <Calendar size={20} className="text-primary-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-primary-700">Upcoming Meetings</p>
                <h3 className="text-2xl font-semibold text-primary-900">{upcomingMeetings.length}</h3>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-amber-50 border border-amber-100">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-amber-100 rounded-full mr-4">
                <Clock size={20} className="text-amber-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-amber-700">Pending Requests</p>
                <h3 className="text-2xl font-semibold text-amber-900">{pendingRequests.length}</h3>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-green-50 border border-green-100">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full mr-4">
                <CheckCircle size={20} className="text-green-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-green-700">Confirmed</p>
                <h3 className="text-2xl font-semibold text-green-900">
                  {meetings.filter(m => m.status === 'confirmed' && m.type === 'meeting').length}
                </h3>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="bg-purple-50 border border-purple-100">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-full mr-4">
                <Users size={20} className="text-purple-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-purple-700">This Month</p>
                <h3 className="text-2xl font-semibold text-purple-900">
                  {meetings.filter(m => m.type === 'meeting').length}
                </h3>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <h2 className="text-lg font-medium text-gray-900">Quick Actions</h2>
            </CardHeader>
            <CardBody className="space-y-2">
              <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors">
                Today's Schedule
              </button>
              <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors">
                This Week
              </button>
              <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors">
                My Availability
              </button>
              <button className="w-full text-left px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-md transition-colors">
                Past Meetings
              </button>
            </CardBody>
          </Card>

          {/* Upcoming Meetings */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-medium text-gray-900">Upcoming</h3>
            </CardHeader>
           <CardBody className="space-y-3">
  {upcomingMeetings.length > 0 ? (
    upcomingMeetings.map((meeting) => (
      <div
        key={meeting.id}
        className="p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
      >
        <div className="flex justify-between items-start mb-2">
          <div
            className="flex-1 cursor-pointer"
            onClick={() => handleSelectEvent(meeting)}
          >
            <h4 className="font-medium text-gray-900 text-sm mb-1">
              {meeting.title}
            </h4>

            <p className="text-xs text-gray-600 flex items-center gap-1">
              <Clock size={12} />
              {moment(meeting.start).format('MMM DD, h:mm A')}
            </p>
          </div>

          <VideoCallButton />
        </div>
      </div>
    ))
  ) : (
    <p className="text-center text-gray-500 py-8 text-sm">
      No upcoming meetings
    </p>
  )}
</CardBody>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Calendar */}
          <Card>
            <CardBody className="p-4">
              <CalendarView
                meetings={meetings}
                onSelectSlot={handleSelectSlot}
                onSelectEvent={handleSelectEvent}
              />
            </CardBody>
          </Card>

          {/* Meeting Requests */}
          <Card>
            <CardHeader className="flex justify-between items-center">
              <h2 className="text-lg font-medium text-gray-900">Meeting Requests</h2>
              <Badge variant="warning">{pendingRequests.length}</Badge>
            </CardHeader>
            <CardBody>
              {pendingRequests.length > 0 ? (
                <div className="space-y-2">
                  {pendingRequests.map(request => (
                    <MeetingRequestCard
                      key={request.id}
                      request={request}
                      onAccept={handleAcceptRequest}
                      onDecline={handleDeclineRequest}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">No pending requests</p>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      <MeetingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        meeting={selectedMeeting}
        selectedDate={selectedDate}
        onSave={handleSaveMeeting}
      />
    </div>
  );
};

export default CalendarPage;