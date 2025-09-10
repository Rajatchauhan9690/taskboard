import React from 'react';
import { Toaster } from 'react-hot-toast';
import { KanbanProvider } from './context/KanbanContext';
import Header from './components/Header';
import KanbanBoard from './components/KanbanBoard';

function App() {
  const handleCreateTask = () => {
    // This will be handled by the KanbanBoard component
    const createButton = document.querySelector('[data-create-task]') as HTMLButtonElement;
    createButton?.click();
  };

  return (
    <KanbanProvider>
      <div className="min-h-screen bg-gray-50">
        <Header onCreateTask={handleCreateTask} />
        <main className="h-[calc(100vh-73px)]">
          <KanbanBoard />
        </main>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#363636',
              color: '#fff',
            },
          }}
        />
      </div>
    </KanbanProvider>
  );
}

export default App;