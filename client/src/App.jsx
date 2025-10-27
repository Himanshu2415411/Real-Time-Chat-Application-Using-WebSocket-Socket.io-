import { useState, useEffect } from 'react';
import io from 'socket.io-client';
import './App.css';

// Connect to the backend server.
// Make sure the port (4000) matches your server's port.
const socket = io('http://localhost:4000');

function App() {
  const [username, setUsername] = useState('');
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Function to run when the component mounts
    
    // Listen for the 'connect' event
    socket.on('connect', () => {
      console.log('Connected to server with ID:', socket.id);
      setIsConnected(true);
    });

    // Listen for incoming 'chat message' events from the server
    socket.on('chat message', (msg) => {
      // Add the new message to our messages state
      setMessages((prevMessages) => [...prevMessages, msg]);
    });

    // Clean up the socket connection when the component unmounts
    return () => {
      socket.off('connect');
      socket.off('chat message');
    };
  }, []);

  const handleSetUsername = () => {
    if (!username.trim()) {
      alert("Please enter a username.");
      return;
    }
    // In a real app, you might "register" the username with the server
    // For this app, just setting it in state is enough to "join"
    alert(`You have joined the chat as: ${username}`);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!message.trim()) {
      return; // Don't send empty messages
    }
    if (!username) {
      alert("Please set your username first.");
      return;
    }

    const newMessage = {
      user: username,
      text: message,
      id: `${socket.id}-${Date.now()}` // Create a unique message ID
    };

    // Send the new message to the server
    socket.emit('chat message', newMessage);
    
    // Clear the input field after sending
    setMessage('');
  };

  if (!isConnected) {
    return <div className="app-container"><h1>Connecting to chat server...</h1></div>;
  }

  return (
    <div className="app-container">
      {/* --- Username "Join" Section --- */}
      {!username ? (
        <div className="join-chat-container">
          <h2>Join Chat</h2>
          <input
            type="text"
            placeholder="Enter your username..."
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <button onClick={handleSetUsername}>Join</button>
        </div>
      ) : (
        /* --- Main Chat Section --- */
        <div className="chat-container">
          <div className="chat-header">
            <h2>Live Chat</h2>
            <p>Welcome, <strong>{username}</strong></p>
          </div>
          
          <ul className="message-list">
            {messages.map((msg) => (
              <li 
                key={msg.id} 
                className={msg.user === username ? 'my-message' : 'other-message'}
              >
                <span className="message-user">{msg.user}</span>
                <p className="message-text">{msg.text}</p>
              </li>
            ))}
          </ul>
          
          <form className="message-form" onSubmit={handleSendMessage}>
            <input
              type="text"
              placeholder="Type your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button type = "submit">Send</button>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;