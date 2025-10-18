import React, { useState, useRef, useEffect, useCallback } from 'react';

const Icon = ({ children, className = '', size = 24 }) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        width={size} 
        height={size} 
        viewBox="0 0 24 24" 
        fill="none" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
        className={className}
    >
        {children}
    </svg>
);

const Send = (props) => (
    <Icon {...props}>
        <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
    </Icon>
);

const Loader2 = (props) => (
    <Icon {...props}>
        <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
    </Icon>
);

const Bot = (props) => (
    <Icon {...props}>
        <path d="M12 11v6"/><path d="M11 17h2"/><path d="M19 19H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2z"/><path d="M8 8h.01"/><path d="M16 8h.01"/>
    </Icon>
);

const User = (props) => (
    <Icon {...props}>
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </Icon>
);

const CornerDownLeft = (props) => (
    <Icon {...props}>
        <polyline points="9 10 4 15 9 20"/><path d="M20 15h-8a4 4 0 0 1-4-4V4"/>
    </Icon>
);

const Image = (props) => (
    <Icon {...props}>
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
    </Icon>
);

const XCircle = (props) => (
    <Icon {...props}>
        <circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>
    </Icon>
);

 
const API_KEY = "AIzaSyA07Ls3q1nL9lRr2EDq_6yJz8-CCTQgTC0"; 
const MODEL_NAME = "gemini-2.5-flash-preview-09-2025";
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent`;
const SYSTEM_PROMPT = "You are a helpful, friendly, and highly capable multimodal AI assistant. You can analyze images, write code, summarize text, and combine information from both text and image inputs. Keep your responses concise, informative, and well-formatted using markdown.";
const MAX_RETRIES = 5;

 
const getDelay = (attempt) => Math.pow(2, attempt) * 1000 + (Math.random() * 1000);

 
const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
        if (!file) {
            resolve(null);
            return;
        }
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);  
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
};


 

const MessageBubble = React.memo(({ message }) => {
  const isUser = message.role === 'user';
  const bubbleClasses = isUser
   
    ? 'bg-indigo-500 text-white self-end rounded-br-lg rounded-tl-xl rounded-bl-xl'
     
    : 'bg-[#293547] text-gray-100 self-start rounded-tl-lg rounded-br-xl rounded-bl-xl';
  
  const icon = isUser 
    ? <User size={16} className="text-white opacity-90" /> 
    : <Bot size={16} className="text-indigo-400" />; 
  
  const roleText = isUser ? 'You' : 'Assistant';

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-5`}>
      <div className={`flex max-w-[90%] md:max-w-[75%] p-3 shadow-xl transition-all duration-300 ${bubbleClasses}`}>
        
         
        
        <div className="mr-3 pt-1 self-start flex-shrink-0">
            {icon}
        </div>
        
        <div className="flex-grow">
          
          {message.imagePreview && (
            <img 
              src={message.imagePreview} 
              alt="User Upload" 
              className="mb-3 max-w-full h-auto rounded-lg border border-indigo-400 shadow-sm"
              style={{ maxHeight: '250px' }}
            />
          )}
          
         
          <div className="whitespace-pre-wrap text-sm leading-relaxed">{message.text}</div>
        </div>
      </div>
    </div>
  );
});

 

const WelcomeScreen = ({ handleSend }) => {
    const prompts = [
        "Explain quantum computing in simple terms",
        "Write a Python function to sort a list",
        "Analyze this image and describe what you see",
        "Summarize the key points of photosynthesis"
    ];

    return (
        <div className="flex flex-col items-center justify-center w-full h-full text-center p-6 space-y-8">
            
            <div className="flex flex-col items-center justify-center space-y-4 pt-10">
                 
                <Bot size={48} className="text-indigo-400" />
                <h1 className="text-4xl font-light text-gray-200">
                    Start a Conversation
                </h1>
                <p className="text-gray-400">Try one of these example prompts:</p>
            </div>
            
           
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-3xl pt-10">
                {prompts.map((prompt, index) => (
                    <button
                        key={index}
                        onClick={() => handleSend(prompt, null)}
                        className="p-4 bg-[#293547] text-gray-300 rounded-xl hover:bg-[#334155] transition duration-200 text-left shadow-lg border border-[#334155]"
                    >
                        {prompt}
                    </button>
                ))}
            </div>
        </div>
    );
};


 

function App() {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hello! I am your Smart Multimodal AI Assistant. Upload an image, ask a question, or both!' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
 
  const [imageFile, setImageFile] = useState(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null);

  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  
  
  const isStartScreen = messages.length <= 1;

   
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
 
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
 
      setImagePreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl); 
    setImagePreviewUrl(null);
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  
  const handleSend = useCallback(async (userPrompt = input, file = imageFile) => {
    if (userPrompt.trim() === '' && !file) return;

    setIsLoading(true);
 
    if (isStartScreen) {
        setMessages([]);
    }

    const base64Image = await fileToBase64(file);

    const userMessage = { 
        role: 'user', 
        text: userPrompt.trim(), 
        imagePreview: imagePreviewUrl 
    };
    const newAssistantMessage = { role: 'assistant', text: '' };
    
    
    setMessages(prev => [...prev, userMessage, newAssistantMessage]);

 
    const chatParts = [];

 
    if (base64Image && file) {
      chatParts.push({
        inlineData: {
          mimeType: file.type,
          data: base64Image,
        },
      });
    }

    if (userPrompt.trim()) {
      chatParts.push({ text: userPrompt.trim() });
    }
    
    const payload = {
      contents: [{ role: 'user', parts: chatParts }],
      systemInstruction: {
        parts: [{ text: SYSTEM_PROMPT }]
      },
    };
    
 
    setInput('');
    handleRemoveImage();

    
    const fetchContent = async (attempt = 0) => {
      if (attempt >= MAX_RETRIES) {
        console.error("API call failed after multiple retries.");
        return "Sorry, I couldn't connect to the service after several attempts.";
      }

      try {
        const response = await fetch(`${API_URL}?key=${API_KEY}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          if (response.status === 400 || response.status === 403) {
             const errorBody = await response.json();
             console.error("API Error Response:", errorBody);
             return "ERROR: The API Key is likely missing, expired, or invalid. Please check your key in the code.";
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;
        return text || "I received an empty response. Please try rephrasing.";

      } catch (error) {
        console.warn(`Attempt ${attempt + 1} failed. Retrying in ${getDelay(attempt) / 1000}s...`, error);
        await new Promise(resolve => setTimeout(resolve, getDelay(attempt)));
        return fetchContent(attempt + 1); 
      }
    };

    const responseText = await fetchContent();
    setIsLoading(false);
    
   
    setMessages(prev => {
        const updatedMessages = [...prev];
        updatedMessages[updatedMessages.length - 1] = { 
            ...newAssistantMessage, 
            text: responseText 
        };
        return updatedMessages;
    });
  }, [input, imageFile, imagePreviewUrl, isStartScreen]); 

  const handleInputSend = () => {
    
    if ((input.trim() === '' && !imageFile) || isLoading) return;
    handleSend(input, imageFile);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleInputSend();
    }
  };

  return (
   
    <div className="min-h-screen bg-[#111827 ] flex flex-col font-sans relative">
     
      <script src="https://cdn.tailwindcss.com"></script>
      
      
      <main className="flex-grow overflow-y-auto w-full max-w-8xl mx-auto px-4 sm:px-60 pb-28">
        
        {isStartScreen ? (
         
            <WelcomeScreen handleSend={handleSend} />
        ) : (
            <div className="pt-20">
                {messages.map((message, index) => (
                    
                    (index > 0 || !isStartScreen) && (
                        <MessageBubble key={index} message={message} />
                    )
                ))}
                <div ref={messagesEndRef} />
            </div>
        )}

       
        {isLoading && !isStartScreen && (
            <div className="fixed bottom-24 left-1/2 transform -translate-x-1/2 w-full max-w-5xl px-4 sm:px-6 z-20">
                <div className="flex justify-start mb-5">
                    <div className="bg-indigo-50 text-indigo-700 self-start rounded-xl rounded-tl-lg p-3 shadow-md border border-indigo-200">
                        <div className="flex items-center space-x-2">
                            <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                            <span className="text-sm font-medium">Assistant is thinking...</span>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </main>

      {/* Input Area (Fixed to Bottom) */}
      <div className="fixed bottom-0 w-full bg-[#111827] pt-4 pb-4 sm:pb-6 z-10 border-t border-[#334155]">
        {/* Input container max width increased to 4xl for better large screen experience */}
        <div className="w-full max-w-4xl mx-auto px-4 sm:px-6"> 
            
            {/* Image Preview Area */}
            {imagePreviewUrl && (
                <div className="mb-4 relative w-24 h-24 rounded-lg overflow-hidden border-2 border-indigo-400 shadow-md">
                    <img src={imagePreviewUrl} alt="Preview" className="w-full h-full object-cover" />
                    <button 
                        onClick={handleRemoveImage}
                        className="absolute top-0 right-0 -m-2 p-1 bg-white rounded-full text-red-500 shadow-lg hover:text-red-700 transition"
                        aria-label="Remove image"
                    >
                        <XCircle className="w-6 h-6" />
                    </button>
                </div>
            )}

            {/* Input Bar */}
            <div className="flex items-end space-x-3 bg-[#293547] border border-[#334155] rounded-xl shadow-xl p-3">
                
                {/* Image Upload Button */}
                <input
                    type="file"
                    accept="image/*"
                    ref={fileInputRef}
                    onChange={handleImageChange}
                    className="hidden"
                    disabled={isLoading}
                />
                <button
                    onClick={() => fileInputRef.current.click()}
                    className={`p-2 rounded-lg transition-all duration-200 
                        ${isLoading ? 'text-gray-500 cursor-not-allowed' : 'text-indigo-400 hover:text-indigo-300 active:scale-95'}`}
                    disabled={isLoading}
                    aria-label="Upload Image"
                    title="Upload Image"
                >
                    <Image className="w-6 h-6" />
                </button>


                {/* Text Input Area */}
                <div className="relative flex-grow">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Ask anything... (text, images, code generation)"
                        rows={1}
                        className="w-full p-2 text-gray-200 bg-transparent border-none focus:ring-0 resize-none overflow-hidden h-auto max-h-[150px] placeholder-gray-400"
                        disabled={isLoading}
                    />
                </div>

                {/* Send Button */}
                <button
                    onClick={handleInputSend}
                    disabled={(input.trim() === '' && !imageFile) || isLoading}
                    className={`p-2 rounded-lg transition-all duration-200 
                        ${(input.trim() === '' && !imageFile) || isLoading
                            ? 'text-gray-500 cursor-not-allowed' 
                            : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 shadow-md'
                        }`}
                    aria-label="Send Message"
                >
                    <Send className="w-6 h-6" />
                </button>
            </div>
            
            {/* Footer Text */}
            <p className="text-center text-xs text-gray-500 mt-3">
                Built with Gemini Pro API • Educational Project
            </p>
        </div>
      </div>
    </div>
  );
}

export default App;


