"use client";

import { useState, useRef } from "react";

export default function Home() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { role: "assistant", content: "System Online. Diagnostic Copilot ready." }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Multimodal States
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);

  const handleSend = async (audioBase64?: string) => {
    if (!input.trim() && !selectedImage && !audioBase64) return;

    const userMessage = input;
    setInput("");
    
    let displayContent = userMessage;
    if (selectedImage) displayContent += " [Image Attached]";
    if (audioBase64) displayContent += " [Voice Audio Sent]";
    
    setMessages((prev) => [...prev, { role: "user", content: displayContent }]);
    setIsLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/diagnose`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: userMessage,
          image: selectedImage,
          audio: audioBase64 || null
        }),
      });

      const data = await response.json();
      
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply }
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Error connecting to the logic engine. Ensure the Python backend is running." }
      ]);
    } finally {
      setIsLoading(false);
      setSelectedImage(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64Audio = reader.result as string;
            handleSend(base64Audio);
          };
          reader.readAsDataURL(audioBlob);
        };

        mediaRecorder.start();
        setIsRecording(true);
      } catch (err) {
        console.error("Microphone access denied", err);
      }
    }
  };

  return (
    <main className="flex flex-col h-screen bg-[#0B1623] text-gray-200 font-sans">
      <header className="w-full p-6 border-b border-[#111E2D] flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#D4AF37]">Diagnostic Copilot</h1>
          <p className="text-sm text-gray-400">
  AI-Powered Diagnostic Decision Support
</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span className="text-sm text-gray-400">System Online</span>
        </div>
      </header>
            {/* Safety and Human Oversight Notice */}
      <div
        role="note"
        className="w-full bg-[#111E2D] border-b border-[#D4AF37]/30 px-6 py-3"
      >
        <p className="text-xs text-gray-300 text-center">
          <span className="font-semibold text-[#D4AF37]">
            Human Verification Required:
          </span>{" "}
          Diagnostic Copilot provides AI-assisted technical
          recommendations for informational purposes.
          All recommendations must be verified by qualified
          personnel before implementation.
          Always follow applicable safety procedures and
          manufacturer documentation.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 max-w-4xl w-full mx-auto">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={`max-w-[80%] rounded-xl p-4 ${msg.role === "user" ? "bg-[#111E2D] border border-[#D4AF37] text-white" : "bg-[#060D15] border border-gray-800 text-gray-300"}`}>
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-[#060D15] border border-[#D4AF37] text-[#D4AF37] rounded-xl p-4 animate-pulse">
              Scanning manuals and active data...
            </div>
          </div>
        )}
      </div>

      <div className="p-6 w-full max-w-4xl mx-auto flex flex-col gap-2">
        {selectedImage && (
          <div className="text-[#D4AF37] text-sm px-4">
            ✓ Image attached and ready for analysis
          </div>
        )}

        <div className="flex items-center gap-3 bg-[#060D15] rounded-full border border-[#D4AF37] p-2 px-4 shadow-lg">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/png, image/jpeg, image/jpg" 
            className="hidden" 
          />

          <button onClick={() => fileInputRef.current?.click()} className="text-gray-400 hover:text-[#D4AF37] transition-colors p-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"></path></svg>
          </button>

          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder={isRecording ? "Recording audio..." : "Enter fault code or equipment symptom..."}
            disabled={isRecording}
            className="flex-1 bg-transparent border-none outline-none text-white placeholder-gray-500 px-2 disabled:opacity-50"
          />

          <button onClick={toggleRecording} className={`transition-colors p-2 ${isRecording ? "text-red-500 animate-pulse" : "text-gray-400 hover:text-[#D4AF37]"}`}>
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" x2="12" y1="19" y2="22"></line></svg>
          </button>

          <button onClick={() => handleSend()} className="bg-[#111E2D] hover:bg-[#D4AF37] text-[#D4AF37] hover:text-[#111E2D] border border-[#D4AF37] rounded-full p-2 transition-all">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 3 3 9-3 9 19-9ZM6 12h16"></path></svg>
          </button>
        </div>
      </div>
    </main>
  );
}
