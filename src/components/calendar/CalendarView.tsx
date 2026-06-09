import React, { useCallback } from 'react';
import { Calendar as BigCalendar, momentLocalizer, View, SlotInfo } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = momentLocalizer(moment);

interface Meeting {
  id: string;
  title: string;
  start: Date;
  end: Date;
  type: 'availability' | 'meeting' | 'request';
  status: 'pending' | 'confirmed' | 'declined';
  description?: string;
  location?: string;
}

interface CalendarViewProps {
  meetings: Meeting[];
  onSelectSlot: (slotInfo: SlotInfo) => void;
  onSelectEvent: (event: Meeting) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  meetings,
  onSelectSlot,
  onSelectEvent
}) => {
  const [currentView, setCurrentView] = React.useState<View>('month');

  const eventStyleGetter = useCallback((event: Meeting) => {
    let backgroundColor = '#3b82f6';
    
    switch (event.type) {
      case 'availability':
        backgroundColor = '#10b981';
        break;
      case 'meeting':
        backgroundColor = event.status === 'confirmed' ? '#3b82f6' : '#f59e0b';
        break;
      case 'request':
        backgroundColor = '#8b5cf6';
        break;
    }

    return {
      style: {
        backgroundColor,
        borderRadius: '6px',
        opacity: event.status === 'declined' ? 0.5 : 1,
        color: 'white',
        border: '0px',
        display: 'block',
        fontSize: '0.875rem',
        padding: '2px 6px'
      }
    };
  }, []);

  return (
    <div className="bg-white rounded-lg">
      <div style={{ height: '600px' }}>
        <BigCalendar
          localizer={localizer}
          events={meetings}
          startAccessor="start"
          endAccessor="end"
          style={{ height: '100%' }}
          onSelectSlot={onSelectSlot}
          onSelectEvent={onSelectEvent}
          selectable
          eventPropGetter={eventStyleGetter}
          view={currentView}
          onView={setCurrentView}
          views={['month', 'week', 'day', 'agenda']}
        />
      </div>

      <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-500 rounded"></div>
          <span className="text-sm text-gray-600">Availability</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-500 rounded"></div>
          <span className="text-sm text-gray-600">Confirmed</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-amber-500 rounded"></div>
          <span className="text-sm text-gray-600">Pending</span>
        </div>
      </div>
    </div>
  );
};

export type { Meeting };