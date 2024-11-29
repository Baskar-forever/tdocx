import React, { useState, useEffect ,useRef } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { User, Bot, SendHorizontal, Clipboard, CheckCheck } from 'lucide-react';
import DynamicSidebar from './DynamicSidebar';
function Dashboard() {
  const [userEmail, setUserEmail] = useState('');
  const [dropdown1, setDropdown1] = useState('');
  const [dropdown2, setDropdown2] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [chatResponse, setChatResponse] = useState('');
  // const [dropdown1Options] = useState(['Data Analysis', 'Machine Learning', 'Web Development']);
  // const [dropdown2Options] = useState(['Beginner', 'Intermediate', 'Advanced']);
  const [chats, setChats] = useState([]);
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [copiedMessageId, setCopiedMessageId] = useState(null);
  const chatEndRef = useRef(null);

  const [title, setTitle] = useState('');
  const [overview, setOverview] = useState('');
  const [contents, setContents] = useState(['']);
  const [examples, setExamples] = useState(['']);
  const [format, setFormat] = useState('');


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
      title,
      overview,
      contents,
      examples,
      format,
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
      <DynamicSidebar
        chats={chats}
        selectedChatId={selectedChatId}
        onNewChat={handleNewChat}
        onSelectChat={selectChat}
      />

      {/* Main Content Area */}

  <div className="p-4" style={{marginTop:"75px"}}>
  {/* Title Input */}
  <div className="mb-4">
    <label className="block text-sm font-medium mb-2">Title</label>
    <input
      type="text"
      value={title}
      onChange={(e) => setTitle(e.target.value)}
      placeholder="Enter documentation title"
      className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white 
        placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-pink-500"
    />
  </div>

  {/* Overview Input */}
  <div className="mb-4">
    <label className="block text-sm font-medium mb-2">Overview</label>
    <textarea
      value={overview}
      onChange={(e) => setOverview(e.target.value)}
      placeholder="Provide a brief overview..."
      rows={3}
      className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white 
        placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-pink-500"
    />
  </div>

  {/* Contents Input */}
  <div className="mb-4">
    <label className="block text-sm font-medium mb-2">Contents</label>
    {contents.map((content, index) => (
      <div key={index} className="flex items-center space-x-2 mb-2">
        <input
          type="text"
          value={content}
          onChange={(e) => {
            const newContents = [...contents];
            newContents[index] = e.target.value;
            setContents(newContents);
          }}
          placeholder={`Content item ${index + 1}`}
          className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white 
            placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-pink-500"
        />
        <button
          type="button"
          onClick={() => setContents(contents.filter((_, i) => i !== index))}
          className="text-white bg-pink-500 px-3 py-1 rounded-lg"
        >
          Remove
        </button>
      </div>
    ))}
    <button
      type="button"
      onClick={() => setContents([...contents, ''])}
      className="bg-purple-500 text-white px-4 py-2 rounded-lg mt-2"
    >
      Add Content
    </button>
  </div>

  {/* Examples Input */}
  <div className="mb-4">
    <label className="block text-sm font-medium mb-2">Examples</label>
    {examples.map((example, index) => (
      <div key={index} className="flex items-center space-x-2 mb-2">
        <input
          type="text"
          value={example}
          onChange={(e) => {
            const newExamples = [...examples];
            newExamples[index] = e.target.value;
            setExamples(newExamples);
          }}
          placeholder={`Example ${index + 1}`}
          className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white 
            placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-pink-500"
        />
        <button
          type="button"
          onClick={() => setExamples(examples.filter((_, i) => i !== index))}
          className="text-white bg-pink-500 px-3 py-1 rounded-lg"
        >
          Remove
        </button>
      </div>
    ))}
    <button
      type="button"
      onClick={() => setExamples([...examples, ''])}
      className="bg-purple-500 text-white px-4 py-2 rounded-lg mt-2"
    >
      Add Example
    </button>
  </div>

  {/* Format Input */}
  <div className="mb-4">
    <label className="block text-sm font-medium mb-2">Format</label>
    <select
      value={format}
      onChange={(e) => setFormat(e.target.value)}
      className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white 
        placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-pink-500"
    >
      <option value="">Select Format</option>
      <option value="Markdown">Markdown</option>
      <option value="PDF">PDF</option>
      <option value="HTML">HTML</option>
    </select>
  </div>
</div>

      <div className="flex-1 flex flex-col">
        {/* Header with Dropdowns */}
        <div className="flex justify-between items-center p-4 border-b border-white/20">
          <div className="flex space-x-4">
            
        

       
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