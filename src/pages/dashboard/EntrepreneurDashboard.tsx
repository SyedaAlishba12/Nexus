import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Bell, 
  Calendar as CalendarIcon, 
  AlertCircle, 
  PlusCircle,
  Video,
  FileText,
  Clock,
  CheckCircle,
  TrendingUp,
  DollarSign
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { CollaborationRequestCard } from '../../components/collaboration/CollaborationRequestCard';
import { InvestorCard } from '../../components/investor/InvestorCard';
import { VideoCallButton } from '../../components/video/VideoCallButton';
import { useAuth } from '../../context/AuthContext';
import { CollaborationRequest } from '../../types';
import { getRequestsForEntrepreneur } from '../../data/collaborationRequests';
import { investors } from '../../data/users';

export const EntrepreneurDashboard: React.FC = () => {
  const { user } = useAuth();
  const [collaborationRequests, setCollaborationRequests] = useState<CollaborationRequest[]>([]);
  const [recommendedInvestors, setRecommendedInvestors] = useState(investors.slice(0, 3));
  
  // Mock startup stats
  const [fundingRaised, setFundingRaised] = useState(125000);
  const [fundingGoal] = useState(250000);
  const [investorCount, setInvestorCount] = useState(8);
  
  // Mock upcoming meetings
  const [upcomingMeetings] = useState([
    { id: 'm1', title: 'Pitch Presentation', date: '2024-02-20', time: '10:00 AM', participant: 'John Doe' },
    { id: 'm2', title: 'Investment Discussion', date: '2024-02-22', time: '2:00 PM', participant: 'Sarah Johnson' }
  ]);

  // Mock recent documents
  const [recentDocs] = useState([
    { id: 'd1', name: 'Pitch Deck 2024.pdf', status: 'signed', date: '2024-02-15' },
    { id: 'd2', name: 'Business Plan.docx', status: 'in_review', date: '2024-02-10' }
  ]);
  
  useEffect(() => {
    if (user) {
      const requests = getRequestsForEntrepreneur(user.id);
      setCollaborationRequests(requests);
    }
  }, [user]);
  
  const handleRequestStatusUpdate = (requestId: string, status: 'accepted' | 'rejected') => {
    setCollaborationRequests(prevRequests => 
      prevRequests.map(req => 
        req.id === requestId ? { ...req, status } : req
      )
    );
  };
  
  if (!user) return null;
  
  const pendingRequests = collaborationRequests.filter(req => req.status === 'pending');
  const fundingProgress = (fundingRaised / fundingGoal) * 100;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome, {user.name}</h1>
          <p className="text-gray-600">Here's what's happening with your startup today</p>
        </div>
        
        <div className="flex gap-2">
          <VideoCallButton 
            variant="icon"
            participantName="Quick Meeting"
            participantRole="Video Call"
          />
          <Link to="/investors">
            <Button leftIcon={<PlusCircle size={18} />}>
              Find Investors
            </Button>
          </Link>
        </div>
      </div>
      
      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Funding Progress - Entrepreneur */}
        <Card className="bg-gradient-to-br from-primary-500 to-primary-700 text-white border-0 h-full">
          <CardBody>
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 bg-white/20 rounded-full">
                <DollarSign size={20} />
              </div>
              <Badge variant="success" className="bg-white/20 text-white border-0">
                Active
              </Badge>
            </div>
            <p className="text-sm opacity-90">Funding Raised</p>
            <h3 className="text-2xl font-bold mt-1">${fundingRaised.toLocaleString()}</h3>
            <div className="mt-3">
              <div className="flex justify-between text-xs opacity-90 mb-1">
                <span>Progress</span>
                <span>{Math.round(fundingProgress)}%</span>
              </div>
              <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-white transition-all duration-300" 
                  style={{ width: `${fundingProgress}%` }}
                />
              </div>
              <p className="text-xs opacity-75 mt-1">Goal: ${fundingGoal.toLocaleString()}</p>
            </div>
          </CardBody>
        </Card>
        
        {/* Documents - Entrepreneur */}
        <Link to="/documents">
          <Card className="bg-primary-50 border border-primary-100 cursor-pointer hover:shadow-md transition-shadow h-full">
            <CardBody>
              <div className="flex items-center">
                <div className="p-3 bg-primary-100 rounded-full mr-4">
                  <FileText size={20} className="text-primary-700" />
                </div>
                <div>
                  <p className="text-sm font-medium text-primary-700">Documents</p>
                  <h3 className="text-xl font-semibold text-primary-900">{recentDocs.length}</h3>
                  <p className="text-xs text-primary-600 mt-1">Recent files</p>
                </div>
              </div>
            </CardBody>
          </Card>
        </Link>
        
        {/* Calendar - Both */}
        <Link to="/calendar">
          <Card className="bg-secondary-50 border border-secondary-100 cursor-pointer hover:shadow-md transition-shadow h-full">
            <CardBody>
              <div className="flex items-center">
                <div className="p-3 bg-secondary-100 rounded-full mr-4">
                  <CalendarIcon size={20} className="text-secondary-700" />
                </div>
                <div>
                  <p className="text-sm font-medium text-secondary-700">Meetings</p>
                  <h3 className="text-xl font-semibold text-secondary-900">{upcomingMeetings.length}</h3>
                  <p className="text-xs text-secondary-600 mt-1">Upcoming</p>
                </div>
              </div>
            </CardBody>
          </Card>
        </Link>
        
        {/* Video Call - Both */}
        <Card className="bg-accent-50 border border-accent-100 h-full">
          <CardBody>
            <div className="flex items-center justify-between">
              <div className="flex items-center flex-1">
                <div className="p-3 bg-accent-100 rounded-full mr-4">
                  <Video size={20} className="text-accent-700" />
                </div>
                <div>
                  <p className="text-sm font-medium text-accent-700">Video Call</p>
                  <h3 className="text-xl font-semibold text-accent-900">Ready</h3>
                  <p className="text-xs text-accent-600 mt-1">Start instant call</p>
                </div>
              </div>
              <VideoCallButton 
                variant="icon"
                participantName="Quick Call"
                participantRole="Video Call"
                className="ml-2"
              />
            </div>
          </CardBody>
        </Card>
      </div>
      
      {/* Startup Stats - Entrepreneur */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Investors</p>
                <h3 className="text-2xl font-bold text-blue-600 mt-1">
                  {investorCount}
                </h3>
                <p className="text-xs text-gray-500 mt-1">Interested parties</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Users size={24} className="text-blue-600" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Requests</p>
                <h3 className="text-2xl font-bold text-amber-600 mt-1">
                  {pendingRequests.length}
                </h3>
                <p className="text-xs text-gray-500 mt-1">Awaiting your response</p>
              </div>
              <div className="p-3 bg-amber-100 rounded-full">
                <Bell size={24} className="text-amber-600" />
              </div>
            </div>
          </CardBody>
        </Card>

        <Link to="/investors">
          <Card className="cursor-pointer hover:shadow-md transition-shadow">
            <CardBody>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Quick Action</p>
                  <h3 className="text-lg font-semibold text-gray-900 mt-1">
                    Find Investors
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">Grow your network</p>
                </div>
                <div className="p-3 bg-primary-100 rounded-full">
                  <TrendingUp size={24} className="text-primary-600" />
                </div>
              </div>
            </CardBody>
          </Card>
        </Link>
      </div>

      {/* Calendar & Documents Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Meetings */}
        <Card>
          <CardHeader className="flex justify-between items-center">
            <h2 className="text-lg font-medium text-gray-900 flex items-center gap-2">
              <CalendarIcon size={20} className="text-primary-600" />
              Upcoming Meetings
            </h2>
            <Link to="/calendar" className="text-sm font-medium text-primary-600 hover:text-primary-500">
              View calendar
            </Link>
          </CardHeader>
          <CardBody>
            {upcomingMeetings.length > 0 ? (
              <div className="space-y-3">
                {upcomingMeetings.map(meeting => (
                  <div key={meeting.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary-100 rounded-lg">
                        <Clock size={16} className="text-primary-700" />
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">{meeting.title}</h4>
                        <p className="text-xs text-gray-500">
                          {meeting.date} at {meeting.time} • with {meeting.participant}
                        </p>
                      </div>
                    </div>
                    <VideoCallButton 
                      variant="icon"
                      participantName={meeting.participant}
                      className="ml-2"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <CalendarIcon size={32} className="mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-gray-500">No upcoming meetings</p>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Recent Documents - Entrepreneur */}
        <Card>
          <CardHeader className="flex justify-between items-center">
            <h2 className="text-lg font-medium text-gray-900 flex items-center gap-2">
              <FileText size={20} className="text-primary-600" />
              Recent Documents
            </h2>
            <Link to="/documents" className="text-sm font-medium text-primary-600 hover:text-primary-500">
              View all
            </Link>
          </CardHeader>
          <CardBody>
            {recentDocs.length > 0 ? (
              <div className="space-y-3">
                {recentDocs.map(doc => (
                  <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary-100 rounded-lg">
                        <FileText size={16} className="text-primary-700" />
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-gray-900">{doc.name}</h4>
                        <p className="text-xs text-gray-500">{doc.date}</p>
                      </div>
                    </div>
                    {doc.status === 'signed' ? (
                      <Badge variant="success">
                        <CheckCircle size={12} className="inline mr-1" />
                        Signed
                      </Badge>
                    ) : (
                      <Badge variant="warning">In Review</Badge>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6">
                <FileText size={32} className="mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-gray-500">No documents yet</p>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Collaboration requests */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader className="flex justify-between items-center">
              <h2 className="text-lg font-medium text-gray-900">Collaboration Requests</h2>
              <Badge variant="primary">{pendingRequests.length} pending</Badge>
            </CardHeader>
            
            <CardBody>
              {collaborationRequests.length > 0 ? (
                <div className="space-y-4">
                  {collaborationRequests.map(request => (
                    <CollaborationRequestCard
                      key={request.id}
                      request={request}
                      onStatusUpdate={handleRequestStatusUpdate}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                    <AlertCircle size={24} className="text-gray-500" />
                  </div>
                  <p className="text-gray-600">No collaboration requests yet</p>
                  <p className="text-sm text-gray-500 mt-1">When investors are interested in your startup, their requests will appear here</p>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
        
        {/* Recommended investors */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="flex justify-between items-center">
              <h2 className="text-lg font-medium text-gray-900">Recommended Investors</h2>
              <Link to="/investors" className="text-sm font-medium text-primary-600 hover:text-primary-500">
                View all
              </Link>
            </CardHeader>
            
            <CardBody className="space-y-4">
              {recommendedInvestors.map(investor => (
                <InvestorCard
                  key={investor.id}
                  investor={investor}
                  showActions={false}
                />
              ))}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};