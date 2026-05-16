import React, { useState } from 'react';
import Background from './components/Background';
import TopBar from './components/TopBar';
import ProfileCard from './components/ProfileCard';
import ClockCard from './components/ClockCard';
import VitalsCard from './components/VitalsCard';
import CalendarCard from './components/CalendarCard';
import MusicPlayer from './components/MusicPlayer';
import FinanceCard from './components/FinanceCard';
import InboxCard from './components/InboxCard';
import RemindersCard from './components/RemindersCard';
import LocationCard from './components/LocationCard';
import { SortableCard } from './components/SortableCard';

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  rectSortingStrategy,
} from '@dnd-kit/sortable';

const cardComponents = {
  'profile': ProfileCard,
  'clock': ClockCard,
  'vitals': VitalsCard,
  'location': LocationCard,
  'calendar': CalendarCard,
  'inbox': InboxCard,
  'reminders': RemindersCard,
  'music': MusicPlayer,
  'finance': FinanceCard,
};

const defaultOrder = [
  'profile', 'clock', 'vitals',
  'location', 'calendar', 'inbox',
  'reminders', 'music', 'finance'
];

function App() {
  const [cardOrder, setCardOrder] = useState(() => {
    const saved = localStorage.getItem('dashboardCardOrder');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure all components exist in the saved layout
        if (parsed.length === defaultOrder.length && parsed.every(id => cardComponents[id])) {
          return parsed;
        }
      } catch (e) {}
    }
    return defaultOrder;
  });

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // 5px movement required before drag starts, allows clicks to work normally
      },
    }),
    useSensor(KeyboardSensor)
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setCardOrder((items) => {
        const oldIndex = items.indexOf(active.id);
        const newIndex = items.indexOf(over.id);
        const newOrder = arrayMove(items, oldIndex, newIndex);
        localStorage.setItem('dashboardCardOrder', JSON.stringify(newOrder));
        return newOrder;
      });
    }
  };

  return (
    <div style={{
      position: 'relative',
      height: '100vh',
      width: '100vw',
      display: 'flex',
      flexDirection: 'column',
      padding: '18px',
      overflow: 'hidden',
      color: 'white',
      boxSizing: 'border-box',
    }}>
      <Background />
      
      {/* Top Bar */}
      <div style={{ flexShrink: 0, marginBottom: '14px' }}>
        <TopBar />
      </div>
      
      {/* Main 3x3 Grid */}
      <DndContext 
        sensors={sensors} 
        collisionDetection={closestCenter} 
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={cardOrder} strategy={rectSortingStrategy}>
          <div style={{
            flexGrow: 1,
            display: 'grid',
            gridTemplateColumns: '1fr 1.6fr 1fr',
            gridTemplateRows: '1fr 1fr 1fr',
            gap: '14px',
            overflow: 'hidden',
            minHeight: 0,
          }}>
            {cardOrder.map((id) => {
              const Component = cardComponents[id];
              return (
                <SortableCard key={id} id={id}>
                  <Component />
                </SortableCard>
              );
            })}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}

export default App;
