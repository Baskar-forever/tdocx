import React, { useState, useEffect ,useRef } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { User, Bot, SendHorizontal, Clipboard, CheckCheck } from 'lucide-react';

function Dashboard() {
  const [userEmail, setUserEmail] = useState('');
  const [dropdown1, setDropdown1] = useState('');
  const [dropdown2, setDropdown2] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [chatResponse, setChatResponse] = useState('');
  const [dropdown1Options] = useState(['Data Analysis', 'Machine Learning', 'Web Development']);
  const [dropdown2Options] = useState(['Beginner', 'Intermediate', 'Advanced']);
  const [chats, setChats] = useState([]);
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [copiedMessageId, setCopiedMessageId] = useState(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chats, selectedChatId]);


  useEffect(() => {
    const token = localStorage.getItem('token');
    
    if (!token) {
      window.location.href = '/';
      return;
    }

    setUserEmail(localStorage.getItem('email') || 'User');
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    window.location.href = '/';
  };

  const handleNewChat = () => {
    const newChatId = Date.now();
    setChats(prevChats => [...prevChats, { id: newChatId, messages: [] }]);
    setSelectedChatId(newChatId);
    return newChatId; // Return new chat ID
  };

  
  const handleSendMessage = async (e) => {
    if (e) e.preventDefault(); // Prevent default only if an event is passed
  
    const token = localStorage.getItem('token');
    if (!token) {
      alert('You are not logged in');
      return;
    }
  
    if (!chatInput.trim()) return; // Do nothing if the input is empty
  
    let currentChatId = selectedChatId;
    if (!currentChatId) {
      currentChatId = handleNewChat(); // Create a new chat if none is selected
    }
  
    try {
      console.log("User Input:", chatInput);
  
      const response = await axios.post('http://localhost:5000/api/chat', {
        input: chatInput,
        dropdown1,
        dropdown2,
      });
  
      const newMessage = {
        id: Date.now(),
        user: chatInput,
        bot: response.data.response,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
  
      // Add the new message to the correct chat
      setChats((prevChats) =>
        prevChats.map((chat) =>
          chat.id === currentChatId
            ? { ...chat, messages: [...chat.messages, newMessage] }
            : chat
        )
      );
  
      setChatResponse(response.data.response); // Update the chat response
      setChatInput(''); // Clear the input box
    } catch (error) {
      console.error('Error sending message:', error);
      setChatResponse('Error processing your request');
    }
  };
  

  const selectChat = (chatId) => {
    const selectedChat = chats.find(chat => chat.id === chatId);
    setSelectedChatId(chatId);
    
    // Set last message if exists, otherwise reset chatResponse
    if (selectedChat && selectedChat.messages.length > 0) {
      const lastMessage = selectedChat.messages[selectedChat.messages.length - 1];
      setChatResponse(lastMessage.bot);
    } else {
      setChatResponse('');
    }
  };

  const copyToClipboard = (message) => {
    // Choose what to copy (e.g., bot's response or user's message)
    const textToCopy = message.bot; // Change this to message.user if needed
    navigator.clipboard.writeText(textToCopy);
    setCopiedMessageId(message.id);
    setTimeout(() => setCopiedMessageId(null), 2000);
  };

  // Handle Enter key for message submission
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };
  

  return (
    <div className="flex h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white">
      {/* Sidebar */}
      <div className="w-64 bg-white/10 backdrop-blur-xl border-r border-white/20 p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-500">
            Chats
          </h2>
          <motion.button 
            onClick={handleNewChat}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-white/10 p-2 rounded-lg hover:bg-white/20 transition"
          >
            + New
          </motion.button>
        </div>
        <div className="space-y-2">
          {chats.map((chat) => (
            <div 
              key={chat.id}
              onClick={() => selectChat(chat.id)}
              className={`bg-white/10 p-2 rounded-lg hover:bg-white/20 transition cursor-pointer 
                ${selectedChatId === chat.id ? 'bg-white/20' : ''}`}
            >
              Chat {chat.messages.length > 0 
                ? chat.messages[0].user.slice(0, 20) + '...' 
                : 'New Chat'}
            </div>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Header with Dropdowns */}
        <div className="flex justify-between items-center p-4 border-b border-white/20">
          <div className="flex space-x-4">
            {/* Dropdown 1 */}
            <select 
              value={dropdown1} 
              onChange={(e) => setDropdown1(e.target.value)}
              className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
            >
              <option value="">Select Domain</option>
              {dropdown1Options.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>

            {/* Dropdown 2 */}
            <select 
              value={dropdown2} 
              onChange={(e) => setDropdown2(e.target.value)}
              className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-500"
            >
              <option value="">Select Skill Level</option>
              {dropdown2Options.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </div>

          {/* User and Logout */}
          <div className="flex items-center space-x-4">
            <span>
              Welcome, <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-500">{userEmail}</span>
            </span>
            <motion.button 
              onClick={handleLogout}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-4 py-2 rounded-xl hover:from-pink-600 hover:to-purple-600 transition"
            >
              Logout
            </motion.button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-black/10 relative">
          {selectedChatId ? (
            <div className="pb-4">
              {chats.find(chat => chat.id === selectedChatId)?.messages.map((message, index) => (
                <div key={message.id} className="mb-4 group">
                  {/* User Message */}
                  <div className="flex justify-end items-start space-x-2 mb-2">
                    <div className="bg-white/10 px-4 py-3 rounded-2xl max-w-[70%] 
                      text-right break-words border border-white/10 
                      relative group-hover:bg-white/20 transition-all duration-300">
                      <div className="flex items-center justify-end space-x-2">
                        <span className="text-white/80">{message.user}</span>
                        <User className="w-5 h-5 text-pink-400" />
                      </div>
                      <span className="text-xs text-white/50 block mt-1">{message.timestamp}</span>
                    </div>
                  </div>

                  {/* Bot Response */}
                  <div className="flex justify-start items-start space-x-2 relative group">
                    <Bot className="w-6 h-6 text-purple-400 mt-2" />
                    <div className="bg-purple-800/50 px-4 py-3 rounded-2xl max-w-[70%] 
                      text-left break-words border border-purple-700/30 
                      relative group-hover:bg-purple-800/60 transition-all duration-300">
                      <span className="text-white/90">{message.bot}</span>
                      <span className="text-xs text-white/50 block mt-1">{message.timestamp}</span>
                      
                      {/* Copy to Clipboard Button */}
                      <button 
                        onClick={() => copyToClipboard(message)}
                        className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 
                        transition-opacity duration-300 text-white/50 hover:text-white"
                      >
                        {copiedMessageId === message.id ? 
                          <CheckCheck className="w-4 h-4" /> : 
                          <Clipboard className="w-4 h-4" />
                        }
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} /> {/* Scroll to bottom ref */}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-white/50">
              <div className="text-center p-6 bg-white/10 rounded-xl border border-white/20">
                <p className="text-lg mb-2">Start a new chat or select an existing one</p>
                <p className="text-sm">Click "+ New" to begin your conversation</p>
              </div>
            </div>
          )}
        </div>

        {/* Chat Input */}
        <div className="p-4 border-t border-white/20">
          <form onSubmit={handleSendMessage} className="flex space-x-2">
            <textarea 
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message... (Press Enter to send)"
              rows={1}
              className="flex-1 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-3 
              text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-pink-500 
              transition resize-none overflow-hidden"
              style={{ minHeight: '48px', maxHeight: '150px' }}
            />
            <motion.button
              type="submit"
              disabled={!selectedChatId || !chatInput.trim()}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 py-3 
              rounded-xl hover:from-pink-600 hover:to-purple-600 transition disabled:opacity-50 
              flex items-center justify-center"
            >
              <SendHorizontal className="w-5 h-5" />
            </motion.button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;