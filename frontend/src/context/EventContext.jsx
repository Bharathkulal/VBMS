import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const EventContext = createContext(null);

export const EventProvider = ({ children }) => {
  const [activeEvent, setActiveEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const { token } = useAuth();

  const fetchActiveEvent = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/events/active');
      const data = await response.json();
      if (data.success) {
        setActiveEvent(data.data);
      }
    } catch (err) {
      console.error('Error fetching active event:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveEvent();
  }, [token]);

  return (
    <EventContext.Provider value={{ activeEvent, loading, refreshActiveEvent: fetchActiveEvent }}>
      {children}
    </EventContext.Provider>
  );
};

export const useEvent = () => useContext(EventContext);
export default EventContext;
