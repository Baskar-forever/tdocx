import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Plus } from 'lucide-react';

function DynamicSidebar({ 
  chats, 
  selectedChatId, 
  onNewChat, 
  onSelectChat 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const sidebarRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <>
      {/* Hamburger Menu Button */}
      <motion.button 
        onClick={() => setIsOpen(true)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="fixed top-4 left-4 z-50 bg-white/10 p-2 rounded-lg hover:bg-white/20 transition"
      >
        <Menu className="w-6 h-6 text-white" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            ref={sidebarRef}
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: "tween" }}
            className="fixed left-0 top-0 bottom-0 z-50 w-64 bg-white/10 backdrop-blur-xl border-r border-white/20 p-4 overflow-hidden"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-500">
                Chats
              </h2>
              <div className="flex space-x-2">
                <motion.button 
                  onClick={onNewChat}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-white/10 p-2 rounded-lg hover:bg-white/20 transition"
                >
                  <Plus className="w-5 h-5 text-white" />
                </motion.button>
                <motion.button 
                  onClick={() => setIsOpen(false)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="bg-white/10 p-2 rounded-lg hover:bg-white/20 transition"
                >
                  <X className="w-5 h-5 text-white" />
                </motion.button>
              </div>
            </div>
            <div className="space-y-2 h-[calc(100vh-100px)] overflow-y-auto">
              {chats.map((chat) => (
                <div 
                  key={chat.id}
                  onClick={() => {
                    onSelectChat(chat.id);
                    setIsOpen(false);
                  }}
                  className={`bg-white/10 p-2 rounded-lg hover:bg-white/20 transition cursor-pointer 
                    ${selectedChatId === chat.id ? 'bg-white/20' : ''}`}
                >
                  Chat {chat.messages.length > 0 
                    ? chat.messages[0].user.slice(0, 20) + '...' 
                    : 'New Chat'}
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default DynamicSidebar;