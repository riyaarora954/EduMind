"use client";

import { useState, useRef, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Bot, Sparkles, FileText, ChevronRight, MessageSquare } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

let nextId = 2;

import { jsPDF } from "jspdf";

export default function MentorPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [isLoadingPlans, setIsLoadingPlans] = useState(true);
  
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  type Message = {
    id: string;
    role: "user" | "assistant";
    content: string;
    sources?: { title: string; type: string; }[];
  };

  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    async function fetchPlans() {
      try {
        const res = await fetch("/api/agents/get-plans");
        const data = await res.json();
        if (res.ok && data.plans?.length > 0) {
          setPlans(data.plans);
          setSelectedPlanId(data.plans[0]._id);
          
          setMessages([
            {
              id: "1",
              role: "assistant",
              content: `Hello! I'm your AI Mentor. I see you're working on "${data.plans[0].topic}". How can I help you with your study plan today?`,
            }
          ]);
        } else {
          setMessages([
            {
              id: "1",
              role: "assistant",
              content: "Hello! I'm your AI Mentor. I noticed you don't have any active study plans yet. Head over to the Study section to create one, and I'll be here to guide you through it!",
            }
          ]);
        }
      } catch (err) {
        console.error("Failed to fetch plans", err);
      } finally {
        setIsLoadingPlans(false);
      }
    }
    fetchPlans();
  }, []);

  const selectedPlan = plans.find(p => p._id === selectedPlanId);

  const handleExportPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPos = 20;

    // Header
    doc.setFontSize(22);
    doc.setTextColor(63, 81, 181); // Indigo
    doc.text("EduMind Study Session", 20, yPos);
    yPos += 10;

    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(`Topic: ${selectedPlan?.topic || "General Study"}`, 20, yPos);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, pageWidth - 60, yPos);
    yPos += 15;

    doc.setDrawColor(200, 200, 200);
    doc.line(20, yPos, pageWidth - 20, yPos);
    yPos += 15;

    // Messages
    messages.forEach((msg) => {
      // Role Label
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(msg.role === "user" ? 63 : 156, msg.role === "user" ? 81 : 39, msg.role === "user" ? 181 : 176);
      doc.text(msg.role === "user" ? "YOU" : "AI MENTOR", 20, yPos);
      yPos += 7;

      // Content
      doc.setFont("helvetica", "normal");
      doc.setTextColor(33, 33, 33);
      const textLines = doc.splitTextToSize(msg.content, pageWidth - 40);
      
      // Check for page overflow
      if (yPos + (textLines.length * 7) > doc.internal.pageSize.getHeight() - 20) {
        doc.addPage();
        yPos = 20;
      }

      doc.text(textLines, 20, yPos);
      yPos += (textLines.length * 7) + 10;
    });

    doc.save(`EduMind_Session_${selectedPlan?.topic || "Chat"}.pdf`);
  };
  
  const suggestedQuestions = selectedPlan ? [
    `Explain the first week: ${selectedPlan.weeks[0]?.title}`,
    `Help me with ${selectedPlan.confusingTopics || "the course basics"}`,
    `How should I prepare for the ${selectedPlan.examDate ? "exam" : "deadline"}?`,
  ] : [
    "How do I create a study plan?",
    "What are the best study techniques?",
    "How can you help me?"
  ];

  useEffect(() => {
    if (selectedPlanId) {
      const plan = plans.find(p => p._id === selectedPlanId);
      setMessages([
        {
          id: "1",
          role: "assistant",
          content: `Hello! I'm your AI Mentor. I see you're working on "${plan?.topic || "your study plan"}". How can I help you today?`,
        }
      ]);
    }
  }, [selectedPlanId, plans]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;
    
    const newUserMsg: Message = { id: Date.now().toString(), role: "user", content: text };
    const updatedMessages = [...messages, newUserMsg];
    setMessages(updatedMessages);
    setInput("");
    setIsTyping(true);

    try {
      const res = await fetch("/api/agents/mentor/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          messages: updatedMessages.map(m => ({ role: m.role, content: m.content })),
          planId: selectedPlanId
        }),
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to get response");

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.content
      }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "I apologize, but I'm having trouble connecting right now. Please try again in a moment."
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <DashboardLayout activePath="/mentor">
      <div className="flex h-[calc(100vh-8rem)] bg-[#0f0f0f] border border-white/7 rounded-xl overflow-hidden relative shadow-2xl">
        
        {/* Chat History & Context Sidebar */}
        <div className="hidden lg:flex w-72 border-r border-white/7 bg-[#111111] flex-col">
          <div className="p-4 border-b border-white/7">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">Active Context</h3>
            <div className="space-y-3">
              {isLoadingPlans ? (
                <div className="animate-pulse space-y-2">
                  <div className="h-10 bg-white/5 rounded-md"></div>
                </div>
              ) : plans.length > 0 ? (
                <div className="space-y-2">
                  <div className="p-3 rounded-lg bg-indigo-500/5 border border-indigo-500/20">
                    <p className="text-[10px] text-indigo-400 font-bold uppercase mb-1">Current Plan</p>
                    <select 
                      value={selectedPlanId}
                      onChange={(e) => setSelectedPlanId(e.target.value)}
                      className="w-full bg-transparent border-0 text-sm font-medium text-[#e0e0e0] focus:ring-0 p-0 cursor-pointer"
                    >
                      {plans.map(p => (
                        <option key={p._id} value={p._id} className="bg-[#111111]">{p.topic}</option>
                      ))}
                    </select>
                  </div>
                  {selectedPlan && (
                    <div className="px-1 space-y-2 pt-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500">Progress</span>
                        <span className="text-indigo-400 font-medium">12%</span>
                      </div>
                      <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 w-[12%]"></div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-xs text-slate-600 italic px-1">No active plans found.</div>
              )}
            </div>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-3 space-y-1">
              <div className="text-xs font-medium text-slate-500 px-2 py-1.5 uppercase tracking-wider">Chat History</div>
              <button className="w-full flex items-center gap-2 px-2 py-2 rounded-md bg-indigo-500/10 border border-indigo-500/20 text-[#e0e0e0] text-sm font-medium text-left shadow-[0_0_10px_rgba(99,102,241,0.1)]">
                <MessageSquare className="h-4 w-4 text-indigo-400" />
                <span className="truncate">Current Session</span>
              </button>
            </div>
          </ScrollArea>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col min-w-0 relative bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.03)_0%,transparent_100%)]">
          {/* Header */}
          <div className="h-14 border-b border-white/7 flex items-center justify-between px-6 bg-[#111111]/80 backdrop-blur-sm z-10">
            <div className="flex items-center gap-2">
              <div className="relative">
                <Bot className="h-5 w-5 text-indigo-400" />
                <span className="absolute -top-1 -right-1 flex h-2 w-2 rounded-full bg-green-500 border border-[#111111]"></span>
              </div>
              <div>
                <span className="font-medium text-slate-200 text-sm">AI Mentor</span>
                <p className="text-[10px] text-slate-500 -mt-0.5">Always here to help</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {messages.length > 1 && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleExportPDF}
                  className="h-8 text-[10px] font-bold uppercase tracking-wider border-white/10 hover:bg-indigo-500/10 hover:text-indigo-400 bg-transparent transition-all"
                >
                  <FileText className="h-3 w-3 mr-1.5" /> Export PDF
                </Button>
              )}
              {selectedPlan && (
                <div className="hidden sm:block">
                  <span className="text-[10px] font-bold text-indigo-400/60 uppercase tracking-widest bg-indigo-500/5 px-2 py-0.5 rounded border border-indigo-500/10">
                    {selectedPlan.topic}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Messages */}
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scroll-smooth"
          >
            {messages.map((msg) => (
              <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse animate-in slide-in-from-right-4' : 'animate-in slide-in-from-left-4'}`}>
                {msg.role === 'assistant' ? (
                  <div className="h-8 w-8 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
                    <Bot className="h-4 w-4 text-purple-400" />
                  </div>
                ) : (
                  <Avatar className="h-8 w-8 border border-white/10 shrink-0">
                    <AvatarFallback className="bg-indigo-600 text-[10px] text-white">YOU</AvatarFallback>
                  </Avatar>
                )}
                
                <div className={`flex flex-col gap-2 max-w-[85%] md:max-w-[75%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div 
                    className={`p-4 rounded-2xl text-[14px] leading-relaxed shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-indigo-600 text-white rounded-tr-sm shadow-indigo-500/10' 
                        : 'bg-[#1a1a1a] border border-white/7 text-[#e0e0e0] rounded-tl-sm'
                    }`}
                  >
                    {msg.content.split('\n').map((line, i) => (
                      <p key={i} className={i > 0 ? "mt-2" : ""}>{line}</p>
                    ))}
                  </div>
                </div>
              </div>
            ))}
            
            {/* Typing indicator */}
            {isTyping && (
              <div className="flex gap-4 animate-pulse">
                <div className="h-8 w-8 rounded-full bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
                  <Bot className="h-4 w-4 text-purple-400" />
                </div>
                <div className="bg-[#1a1a1a] border border-white/7 rounded-2xl rounded-tl-sm p-4 flex items-center gap-1.5 h-11">
                  <div className="w-1 h-1 rounded-full bg-indigo-400 animate-bounce"></div>
                  <div className="w-1 h-1 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-1 h-1 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 md:p-6 bg-gradient-to-t from-[#0f0f0f] via-[#0f0f0f] to-transparent shrink-0">
            <div className="max-w-3xl mx-auto space-y-3">
              {/* Suggested Questions */}
              {messages.length < 4 && !isTyping && (
                <div className="flex flex-wrap gap-2 animate-in fade-in slide-in-from-bottom-2">
                  {suggestedQuestions.map((q, i) => (
                    <button 
                      key={i}
                      onClick={() => handleSend(q)}
                      className="text-[10px] font-medium text-[#888] bg-[#1a1a1a] hover:bg-indigo-500/10 border border-white/8 hover:border-indigo-500/20 hover:text-indigo-300 rounded-full px-3 py-1.5 transition-all flex items-center gap-1 group"
                    >
                      {q} <ChevronRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  ))}
                </div>
              )}
              
              <div className="relative flex items-end gap-2 bg-[#141414] border border-white/8 rounded-xl p-2 shadow-inner focus-within:border-indigo-500/50 focus-within:ring-1 focus-within:ring-indigo-500/10 transition-all">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend(input);
                    }
                  }}
                  placeholder="Ask your Mentor anything..."
                  className="flex-1 max-h-32 min-h-[44px] bg-transparent border-0 focus:ring-0 resize-none text-[#e0e0e0] placeholder:text-[#555] py-2.5 px-3 text-sm scrollbar-hide"
                  rows={input.split('\n').length > 1 ? Math.min(input.split('\n').length, 5) : 1}
                />
                <Button 
                  size="icon" 
                  className="h-10 w-10 rounded-lg shrink-0 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 shadow-lg shadow-indigo-500/20 transition-all"
                  disabled={!input.trim() || isTyping}
                  onClick={() => handleSend(input)}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <div className="text-center">
                <span className="text-[10px] text-slate-600 font-medium tracking-tight">Personalized for you based on your active study roadmaps</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
