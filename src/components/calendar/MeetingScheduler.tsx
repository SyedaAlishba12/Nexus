import React, { useState } from 'react';
import { X, Calendar, Clock, MapPin, CheckCircle, XCircle, User } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '../ui/Button';
import { Card, CardBody } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Meeting } from './CalendarView';

interface MeetingRequest {
  id: string;
  fromUserId: string;
  fromUserName: string;
  proposedTime: Date;
  duration: number;
  message: string;
  status: 'pending' | 'accepted' | 'declined';
}

interface MeetingModalProps {
  isOpen: boolean;
  onClose: () => void;
  meeting?: Meeting;
  selectedDate?: Date;
  onSave: (meeting: Partial<Meeting>) => void;
}

export const MeetingModal: React.FC<MeetingModalProps> = ({
  isOpen,
  onClose,
  meeting,
  selectedDate,
  onSave
}) => {
  const [formData, setFormData] = useState({
    title: meeting?.title || '',
    start: meeting?.start || selectedDate || new Date(),
    end: meeting?.end || new Date(Date.now() + 3600000),
    description: meeting?.description || '',
    location: meeting?.location || '',
    type: meeting?.type || 'availability' as const
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center rounded-t-lg">
          <h2 className="text-xl font-semibold text-gray-900">
            {meeting ? 'Edit Event' : 'New Event'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24} />
          </button>
        </div>

        <CardBody>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
              <div className="flex gap-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="type"
                    value="availability"
                    checked={formData.type === 'availability'}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                    className="mr-2 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700">Availability Slot</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="type"
                    value="meeting"
                    checked={formData.type === 'meeting'}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                    className="mr-2 text-primary-600 focus:ring-primary-500"
                  />
                  <span className="text-sm text-gray-700">Schedule Meeting</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder={formData.type === 'availability' ? 'Available for meetings' : 'Meeting title'}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Calendar size={16} className="inline mr-1" />
                  Start Date & Time *
                </label>
                <input
                  type="datetime-local"
                  value={formData.start.toISOString().slice(0, 16)}
                  onChange={(e) => setFormData({ ...formData, start: new Date(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <Clock size={16} className="inline mr-1" />
                  End Date & Time *
                </label>
                <input
                  type="datetime-local"
                  value={formData.end.toISOString().slice(0, 16)}
                  onChange={(e) => setFormData({ ...formData, end: new Date(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Add meeting agenda, notes, or details..."
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
              />
            </div>

            {formData.type === 'meeting' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MapPin size={16} className="inline mr-1" />
                  Location / Meeting Link
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="Video call, office address, or meeting link"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-colors"
                />
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="submit">{meeting ? 'Update Event' : 'Create Event'}</Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
};

interface MeetingRequestCardProps {
  request: MeetingRequest;
  onAccept: (id: string) => void;
  onDecline: (id: string) => void;
}

export const MeetingRequestCard: React.FC<MeetingRequestCardProps> = ({
  request,
  onAccept,
  onDecline
}) => {
  const getStatusBadge = () => {
    switch (request.status) {
      case 'pending': return <Badge variant="warning">Pending</Badge>;
      case 'accepted': return <Badge variant="success">Accepted</Badge>;
      case 'declined': return <Badge variant="danger">Declined</Badge>;
    }
  };

  return (
    <div className="p-4 hover:bg-gray-50 rounded-lg transition-colors duration-200">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-50 rounded-full flex items-center justify-center">
            <User size={20} className="text-primary-600" />
          </div>
          <div>
            <h4 className="font-medium text-gray-900">{request.fromUserName}</h4>
            <p className="text-sm text-gray-500">
              <Calendar size={14} className="inline mr-1" />
              {format(request.proposedTime, 'MMM dd, yyyy')}
            </p>
          </div>
        </div>
        {getStatusBadge()}
      </div>

      <p className="text-sm text-gray-700 mb-3 ml-13">{request.message}</p>

      <div className="flex items-center gap-4 text-sm text-gray-500 mb-3 ml-13">
        <span>
          <Clock size={14} className="inline mr-1" />
          {format(request.proposedTime, 'h:mm a')}
        </span>
        <span>Duration: {request.duration} min</span>
      </div>

      {request.status === 'pending' && (
        <div className="flex gap-2 pt-3 border-t">
          <Button
            size="sm"
            variant="outline"
            leftIcon={<XCircle size={16} />}
            onClick={() => onDecline(request.id)}
            className="flex-1"
          >
            Decline
          </Button>
          <Button
            size="sm"
            leftIcon={<CheckCircle size={16} />}
            onClick={() => onAccept(request.id)}
            className="flex-1"
          >
            Accept
          </Button>
        </div>
      )}
    </div>
  );
};

export type { MeetingRequest };