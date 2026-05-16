"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  BrainCircuit, BookOpen, PenTool, CheckCircle, MessageSquare, 
  ArrowRight, Sparkles, Zap, ChevronRight, Layers, 
  Clock, Shield, Search, Bell, User, LayoutDashboard, Target, Activity,
  Mail, Code, Calculator, Globe
} from "lucide-react";
import { motion } from "framer-motion";

// Animations
const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#050505] text-[#ededed] overflow-hidden selection:bg-indigo-500/30 font-sans">
      {/* Background Ambient Glows */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <motion.div 
          animate={{ scale: [1, 1.1, 1], opacity: [0.15, 0.25, 0.15] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/40 blur-[120px]" 
        />
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.2, 0.1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-900/20 blur-[120px]" 
        />
      </div>

      {/* Premium Header */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-[#050505]/80 backdrop-blur-2xl border-b border-white/5 py-4' : 'bg-transparent py-6'}`}>
        <div className="container mx-auto px-6 flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3 group cursor-pointer"
          >
            <div className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-[#0f0f0f] border border-white/10 overflow-hidden transition-all duration-500 group-hover:border-indigo-500/50 group-hover:shadow-[0_0_30px_rgba(99,102,241,0.3)]">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-emerald-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <BrainCircuit className="h-6 w-6 text-indigo-400 group-hover:text-emerald-400 transition-colors duration-500 relative z-10" />
            </div>
            <span className="font-extrabold text-2xl tracking-tighter text-white">EduMind</span>
          </motion.div>
          
          <motion.nav 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="hidden lg:flex items-center gap-8 px-8 py-3 rounded-full bg-white/[0.03] border border-white/5 backdrop-blur-md"
          >
            <Link href="#features" className="text-sm font-medium text-white/60 hover:text-white transition-colors">Features</Link>
            <Link href="#how-it-works" className="text-sm font-medium text-white/60 hover:text-white transition-colors">Workflow</Link>
            <Link href="#benefits" className="text-sm font-medium text-white/60 hover:text-white transition-colors">Benefits</Link>
          </motion.nav>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex items-center gap-4"
          >
            <Link href="/login" className="hidden md:block text-sm font-medium text-white/70 hover:text-white transition-colors">
              Sign In
            </Link>
            <Link href="/register" className="relative group inline-flex h-11 items-center justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 px-6 font-medium text-white transition-all hover:shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:scale-105">
              <span className="relative z-10 flex items-center gap-2">Start Free <ArrowRight className="w-4 h-4" /></span>
            </Link>
          </motion.div>
        </div>
      </header>

      <main className="flex-1 relative z-10">
        {/* Hero Section */}
        <section className="relative pt-32 pb-24 md:pt-40 md:pb-32 overflow-hidden">
          <div className="container mx-auto px-4 flex flex-col items-center text-center">
            
            {/* Pill Badge */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-sm text-indigo-200 mb-10 backdrop-blur-md shadow-[0_0_20px_rgba(99,102,241,0.1)] transform transition-transform hover:scale-105 cursor-default"
            >
              <span className="flex h-2 w-2 rounded-full bg-indigo-400 mr-3 animate-pulse"></span>
              Introducing the Next-Generation AI Learning Platform
            </motion.div>
            
            {/* Headline */}
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tighter mb-8 max-w-4xl mx-auto leading-[1.1]"
            >
              Your AI Study Partner, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-emerald-400 animate-gradient-x">
                Personalized for You.
              </span>
            </motion.h1>
            
            {/* Subheadline */}
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-lg md:text-xl text-white/50 mb-12 max-w-3xl mx-auto leading-relaxed font-light"
            >
              EduMind uses an advanced <strong className="text-white/80 font-medium">multi-agent AI system</strong> to create custom study roadmaps, generate interactive quizzes, and provide real-time 24/7 mentoring. Say goodbye to generic courses.
            </motion.p>
            
            {/* CTAs */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-6 w-full sm:w-auto"
            >
              <Link href="/register" className="group relative inline-flex items-center justify-center h-16 px-10 text-lg font-medium text-white transition-all duration-500 rounded-full w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 overflow-hidden shadow-[0_0_40px_rgba(99,102,241,0.4)] hover:shadow-[0_0_60px_rgba(99,102,241,0.6)] hover:-translate-y-1">
                <span className="relative z-10 flex items-center">
                  Start Learning Free <ArrowRight className="ml-3 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 h-full w-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-shimmer" />
              </Link>
              
              <Link href="#how-it-works" className="group inline-flex items-center justify-center h-16 px-10 text-lg font-medium text-white transition-all duration-300 rounded-full w-full sm:w-auto bg-white/[0.03] border border-white/10 hover:bg-white/[0.08] backdrop-blur-md hover:-translate-y-1">
                See How It Works
              </Link>
            </motion.div>
            
            {/* Dashboard Preview Mockup (Populated) */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.5 }}
              className="mt-24 w-full max-w-6xl mx-auto relative group perspective"
            >
              {/* Outer Glow */}
              <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition duration-1000"></div>
              
              <div className="relative rounded-2xl border border-white/10 bg-[#0f0f0f] shadow-2xl overflow-hidden flex flex-col transform transition-transform duration-700 hover:scale-[1.01] bg-gradient-to-br from-[#0f0f0f] to-[#050505]">
                
                {/* Mac OS Header */}
                <div className="h-10 border-b border-white/5 bg-[#141414]/80 backdrop-blur-md flex items-center px-4 gap-2 w-full">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                    <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
                    <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                  </div>
                  <div className="mx-auto bg-white/5 rounded-md h-5 w-64 border border-white/5 flex items-center justify-center">
                    <span className="text-[10px] text-white/30 tracking-widest font-mono">EDUMIND APP</span>
                  </div>
                </div>

                {/* Dashboard Application UI */}
                <div className="flex h-[600px] text-left">
                  
                  {/* Sidebar */}
                  <div className="w-64 border-r border-white/5 bg-[#0a0a0a]/50 p-4 flex flex-col gap-6 hidden md:flex">
                    <div className="flex items-center gap-2 px-2">
                      <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center">
                        <BrainCircuit className="w-4 h-4 text-white" />
                      </div>
                      <span className="font-bold text-white/90">EduMind</span>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/10">
                        <LayoutDashboard className="w-4 h-4" />
                        <span className="text-sm font-medium">Dashboard</span>
                      </div>
                      <div className="flex items-center gap-3 px-3 py-2 rounded-lg text-white/50 hover:bg-white/5 transition-colors">
                        <BookOpen className="w-4 h-4" />
                        <span className="text-sm font-medium">Study Plan</span>
                      </div>
                      <div className="flex items-center gap-3 px-3 py-2 rounded-lg text-white/50 hover:bg-white/5 transition-colors">
                        <PenTool className="w-4 h-4" />
                        <span className="text-sm font-medium">Quizzes</span>
                      </div>
                      <div className="flex items-center gap-3 px-3 py-2 rounded-lg text-white/50 hover:bg-white/5 transition-colors">
                        <MessageSquare className="w-4 h-4" />
                        <span className="text-sm font-medium">AI Mentor</span>
                      </div>
                    </div>
                    
                    <div className="mt-auto">
                      <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-white/5">
                        <h4 className="text-xs font-bold text-white/80 mb-1">Pro Plan Active</h4>
                        <p className="text-[10px] text-white/40 mb-3">You have access to all agents.</p>
                        <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-500 w-full"></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Main Content Area */}
                  <div className="flex-1 flex flex-col bg-transparent">
                    {/* Topbar */}
                    <div className="h-16 border-b border-white/5 flex items-center justify-between px-8">
                      <h2 className="text-lg font-semibold text-white/90">Welcome back, Alex!</h2>
                      <div className="flex items-center gap-4">
                        <div className="hidden sm:flex items-center gap-2 bg-white/5 border border-white/5 rounded-full px-3 py-1.5">
                          <Search className="w-4 h-4 text-white/40" />
                          <span className="text-xs text-white/40">Search topics...</span>
                        </div>
                        <div className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-white/60 hover:bg-white/5">
                          <Bell className="w-4 h-4" />
                        </div>
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-purple-500 border border-white/10 flex items-center justify-center">
                          <User className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    </div>

                    {/* Dashboard Content */}
                    <div className="p-8 space-y-6 overflow-y-auto scrollbar-hide">
                      
                      {/* Stats Row */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="p-4 rounded-xl border border-white/5 bg-white/[0.02] relative overflow-hidden group">
                          <div className="absolute top-0 right-0 p-4 opacity-10 transform translate-x-2 -translate-y-2 group-hover:scale-110 transition-transform"><BookOpen className="w-12 h-12 text-indigo-500" /></div>
                          <div className="text-sm text-white/40 mb-1">Current Subject</div>
                          <div className="text-2xl font-bold text-white/90">Machine Learning</div>
                          <div className="mt-2 flex items-center gap-2 text-xs text-emerald-400">
                            <Activity className="w-3 h-3" /> <span>On Track</span>
                          </div>
                        </div>
                        <div className="p-4 rounded-xl border border-white/5 bg-white/[0.02] relative overflow-hidden group">
                          <div className="absolute top-0 right-0 p-4 opacity-10 transform translate-x-2 -translate-y-2 group-hover:scale-110 transition-transform"><Target className="w-12 h-12 text-emerald-500" /></div>
                          <div className="text-sm text-white/40 mb-1">Questions Mastered</div>
                          <div className="text-2xl font-bold text-white/90">342</div>
                          <div className="mt-2 flex items-center gap-2 text-xs text-emerald-400">
                            <span className="font-bold">+12</span> <span>this week</span>
                          </div>
                        </div>
                        <div className="p-4 rounded-xl border border-white/5 bg-white/[0.02] relative overflow-hidden group">
                          <div className="absolute top-0 right-0 p-4 opacity-10 transform translate-x-2 -translate-y-2 group-hover:scale-110 transition-transform"><Zap className="w-12 h-12 text-amber-500" /></div>
                          <div className="text-sm text-white/40 mb-1">Study Streak</div>
                          <div className="text-2xl font-bold text-white/90">14 Days</div>
                          <div className="mt-2 flex items-center gap-2 text-xs text-amber-400">
                            <span>Keep it up!</span>
                          </div>
                        </div>
                      </div>

                      {/* Main Widgets */}
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* Learning Path */}
                        <div className="lg:col-span-2 p-6 rounded-2xl border border-white/5 bg-white/[0.02] shadow-inner">
                          <div className="flex justify-between items-center mb-6">
                            <h3 className="font-semibold text-white/90">Your Weekly Roadmap</h3>
                            <span className="text-xs text-indigo-400 bg-indigo-500/10 px-2 py-1 rounded-md border border-indigo-500/20">Week 3 of 8</span>
                          </div>
                          
                          <div className="space-y-4">
                            <div className="flex items-start gap-4">
                              <div className="mt-1 w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/30">
                                <CheckCircle className="w-3 h-3 text-emerald-400" />
                              </div>
                              <div className="flex-1 bg-white/5 border border-white/5 p-4 rounded-xl opacity-50">
                                <div className="text-sm font-medium text-white/60 line-through">Module 3.1: Neural Network Basics</div>
                              </div>
                            </div>
                            
                            <div className="flex items-start gap-4">
                              <div className="mt-1 w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/50">
                                <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></div>
                              </div>
                              <div className="flex-1 bg-indigo-500/5 border border-indigo-500/20 p-4 rounded-xl">
                                <div className="flex justify-between items-center mb-2">
                                  <div className="text-sm font-medium text-white/90">Module 3.2: Backpropagation</div>
                                  <span className="text-[10px] text-white/40 bg-white/10 px-2 py-0.5 rounded">In Progress</span>
                                </div>
                                <div className="h-1.5 w-full bg-black/50 rounded-full overflow-hidden">
                                  <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 w-[60%]"></div>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-start gap-4">
                              <div className="mt-1 w-6 h-6 rounded-full border border-white/10 flex items-center justify-center">
                                <div className="w-1.5 h-1.5 rounded-full bg-white/20"></div>
                              </div>
                              <div className="flex-1 border border-white/5 p-4 rounded-xl border-dashed">
                                <div className="text-sm font-medium text-white/40">Module 3.3: Optimization Algorithms</div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* AI Tutor Chat Snippet */}
                        <div className="p-6 rounded-2xl border border-indigo-500/10 bg-gradient-to-b from-indigo-500/5 to-transparent relative overflow-hidden">
                          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-[50px] rounded-full pointer-events-none"></div>
                          <div className="flex items-center gap-3 mb-6">
                            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center">
                              <Sparkles className="w-4 h-4 text-white" />
                            </div>
                            <div>
                              <h3 className="font-semibold text-white/90 text-sm">Mentor Agent</h3>
                              <p className="text-[10px] text-emerald-400">Online</p>
                            </div>
                          </div>
                          
                          <div className="space-y-4">
                            <div className="bg-white/5 border border-white/5 p-3 rounded-2xl rounded-tl-sm text-xs text-white/70 leading-relaxed">
                              I noticed you&apos;re struggling with the chain rule in backpropagation. Would you like a simplified visual breakdown?
                            </div>
                            <div className="flex justify-end">
                              <div className="bg-indigo-600 text-white p-3 rounded-2xl rounded-tr-sm text-xs shadow-md">
                                Yes please! That would be super helpful right now.
                              </div>
                            </div>
                          </div>
                          
                          <div className="mt-6 flex gap-2">
                            <div className="flex-1 bg-white/5 border border-white/10 rounded-full h-8 px-3 flex items-center text-xs text-white/30">
                              Type a message...
                            </div>
                            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white hover:bg-indigo-400 cursor-pointer transition-colors">
                              <ArrowRight className="w-3 h-3" />
                            </div>
                          </div>
                        </div>
                        
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Supported Subjects / Metrics */}
        <section className="py-12 border-y border-white/5 bg-white/[0.01] relative z-20">
          <div className="container mx-auto px-4">
            <p className="text-center text-sm font-semibold text-white/30 tracking-widest uppercase mb-8">Master Any Subject with AI</p>
            <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16 opacity-60 grayscale hover:grayscale-0 transition-all duration-700">
              <div className="flex items-center gap-3">
                <Code className="w-8 h-8 text-indigo-400" />
                <span className="text-2xl font-bold tracking-tight text-white/80">Computer Science</span>
              </div>
              <div className="flex items-center gap-3">
                <Calculator className="w-8 h-8 text-emerald-400" />
                <span className="text-2xl font-bold tracking-tight text-white/80">Mathematics</span>
              </div>
              <div className="flex items-center gap-3">
                <Globe className="w-8 h-8 text-purple-400" />
                <span className="text-2xl font-bold tracking-tight text-white/80">Languages</span>
              </div>
              <div className="flex items-center gap-3">
                <Activity className="w-8 h-8 text-rose-400" />
                <span className="text-2xl font-bold tracking-tight text-white/80">Sciences</span>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-32 relative">
          <div className="absolute inset-0 bg-indigo-950/5 skew-y-3 transform origin-bottom-left border-y border-white/[0.03]"></div>
          <div className="container mx-auto px-4 relative z-10">
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={fadeIn}
              className="text-center mb-20"
            >
              <h2 className="text-sm font-bold tracking-widest text-indigo-400 uppercase mb-4">The Multi-Agent Engine</h2>
              <h3 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Five Intelligent Agents. <span className="text-white/40">One Goal.</span></h3>
              <p className="text-lg text-white/50 max-w-2xl mx-auto font-light">Our specialized AI agents collaborate to provide a comprehensive, adaptive, and highly personalized learning experience tailored to your exact needs.</p>
            </motion.div>
            
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-50px" }}
              variants={staggerContainer}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto"
            >
              <FeatureCard 
                icon={<Layers className="h-7 w-7 text-indigo-400" />}
                title="Planner Agent"
                description="Upload any syllabus and get a structured, week-by-week personalized study roadmap instantly."
                glowColor="rgba(99,102,241,0.15)"
              />
              <FeatureCard 
                icon={<BookOpen className="h-7 w-7 text-cyan-400" />}
                title="Content Agent"
                description="Automatically fetches, summarizes, and formats the best learning resources from the web."
                glowColor="rgba(34,211,238,0.15)"
              />
              <FeatureCard 
                icon={<PenTool className="h-7 w-7 text-purple-400" />}
                title="Quiz Agent"
                description="Generates custom assessments dynamically based on your current progress and weaknesses."
                glowColor="rgba(192,132,252,0.15)"
              />
              <FeatureCard 
                icon={<CheckCircle className="h-7 w-7 text-emerald-400" />}
                title="Evaluator Agent"
                description="Grades your answers instantly, identifies knowledge gaps, and provides actionable feedback."
                glowColor="rgba(52,211,153,0.15)"
              />
              <FeatureCard 
                icon={<MessageSquare className="h-7 w-7 text-rose-400" />}
                title="Mentor Agent"
                description="Your 24/7 AI tutor. Always available to answer follow-up questions with full context."
                glowColor="rgba(251,113,133,0.15)"
              />
              <motion.div variants={fadeIn} className="rounded-2xl p-8 border border-white/10 bg-gradient-to-br from-indigo-500/10 to-purple-500/10 backdrop-blur-xl flex flex-col justify-center items-center text-center group hover:bg-white/5 transition-colors duration-500">
                <Sparkles className="h-10 w-10 text-indigo-400 mb-4 group-hover:scale-110 transition-transform duration-500" />
                <h4 className="text-xl font-bold mb-2">Ready to start?</h4>
                <Link href="/register" className="inline-flex items-center text-indigo-400 hover:text-indigo-300 font-medium group-hover:text-indigo-200 transition-colors">
                  Create your free account <ChevronRight className="h-4 w-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Benefits Section */}
        <section id="benefits" className="py-32">
          <div className="container mx-auto px-4">
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
              className="text-center mb-20"
            >
              <h2 className="text-sm font-bold tracking-widest text-emerald-400 uppercase mb-4">Why EduMind?</h2>
              <h3 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">Supercharge Your Learning.</h3>
              <p className="text-lg text-white/50 max-w-2xl mx-auto font-light">
                Traditional education is one-size-fits-all. EduMind adapts strictly to your pace, style, and goals.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-6xl mx-auto">
              <motion.div 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeIn}
                className="text-center group"
              >
                <div className="w-16 h-16 mx-auto rounded-full bg-indigo-500/10 flex items-center justify-center mb-6 border border-indigo-500/20 group-hover:scale-110 transition-transform duration-500">
                  <Clock className="w-8 h-8 text-indigo-400" />
                </div>
                <h4 className="text-xl font-bold mb-4 text-white/90">Save 10x the Time</h4>
                <p className="text-white/50 leading-relaxed font-light">
                  No more manually searching for resources. Our Content Agent delivers exactly what you need to know, precisely when you need to know it.
                </p>
              </motion.div>

              <motion.div 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeIn}
                className="text-center group"
              >
                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500/10 flex items-center justify-center mb-6 border border-emerald-500/20 group-hover:scale-110 transition-transform duration-500">
                  <BrainCircuit className="w-8 h-8 text-emerald-400" />
                </div>
                <h4 className="text-xl font-bold mb-4 text-white/90">Retain Information Better</h4>
                <p className="text-white/50 leading-relaxed font-light">
                  Active recall and spaced repetition are built right in. The Quiz Agent constantly challenges you to ensure long-term retention.
                </p>
              </motion.div>

              <motion.div 
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeIn}
                className="text-center group"
              >
                <div className="w-16 h-16 mx-auto rounded-full bg-purple-500/10 flex items-center justify-center mb-6 border border-purple-500/20 group-hover:scale-110 transition-transform duration-500">
                  <Shield className="w-8 h-8 text-purple-400" />
                </div>
                <h4 className="text-xl font-bold mb-4 text-white/90">Learn Without Judgment</h4>
                <p className="text-white/50 leading-relaxed font-light">
                  Ask the Mentor Agent &quot;stupid questions&quot; at 3 AM. Our AI is endlessly patient, 100% judgment-free, and always ready to explain.
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="py-32 relative bg-[#050505] border-y border-white/[0.02]">
          <div className="container mx-auto px-4">
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
              className="max-w-3xl mb-24 mx-auto text-center md:text-center flex flex-col items-center"
            >
              <h2 className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold uppercase tracking-widest mb-6">
                <Layers className="w-3.5 h-3.5" /> Workflow
              </h2>
              <h3 className="text-3xl md:text-4xl lg:text-5xl font-extrabold mb-6 tracking-tight">
                From Syllabus to <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400">Mastery.</span>
              </h3>
              <p className="text-xl text-white/50 font-light max-w-2xl text-center">Experience a seamless learning journey orchestrated by our advanced multi-agent AI system.</p>
            </motion.div>
            
            <div className="max-w-6xl mx-auto relative">
              {/* Central Glowing Line */}
              <div className="absolute left-8 md:left-1/2 top-4 bottom-4 w-[2px] bg-gradient-to-b from-transparent via-indigo-500/20 to-transparent transform md:-translate-x-1/2 hidden md:block"></div>
              
              <div className="space-y-24">
                <Step 
                  number="01"
                  title="Upload & Initialize"
                  description="Provide EduMind with your course syllabus, lecture notes, or just a topic you want to learn. Our Planner Agent instantly breaks it down into a structured, manageable learning path."
                  align="left"
                  delay={0}
                />
                <Step 
                  number="02"
                  title="Learn & Practice"
                  description="Follow the generated roadmap. The Content Agent provides curated materials tailored to your style, while the Quiz Agent generates practice tests to reinforce your newly acquired knowledge."
                  align="right"
                  delay={0.2}
                />
                <Step 
                  number="03"
                  title="Feedback & Mastery"
                  description="The Evaluator Agent grades your work and identifies weak spots. Chat with the Mentor Agent anytime to clarify doubts, deep-dive into complex topics, and achieve true mastery."
                  align="left"
                  delay={0.4}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-12 md:py-16 relative overflow-hidden">
          <div className="absolute inset-0 bg-[#050505]"></div>
          
          {/* Animated Background Elements */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/20 rounded-full blur-[100px] opacity-50 animate-pulse"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-emerald-500/10 rounded-full blur-[80px] opacity-50 mix-blend-screen"></div>

          <div className="container mx-auto px-4 relative z-10 text-center">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 40 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 1, type: "spring", bounce: 0.3 }}
              className="max-w-4xl mx-auto p-[1px] rounded-[2rem] bg-gradient-to-b from-indigo-500/30 via-purple-500/10 to-transparent relative group"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-emerald-500/20 rounded-[2rem] opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-xl"></div>
              
              <div className="bg-[#0a0a0a]/90 backdrop-blur-2xl p-8 md:p-12 rounded-[2rem] relative overflow-hidden h-full w-full">
                {/* Inner Glow */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-1/2 bg-gradient-to-b from-indigo-500/10 to-transparent"></div>
                
                <div className="relative z-10 flex flex-col items-center">
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-indigo-300 text-xs font-medium mb-4"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>The future of learning is here</span>
                  </motion.div>

                  <motion.h2 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.3 }}
                    className="text-3xl md:text-4xl lg:text-5xl font-extrabold mb-4 tracking-tight leading-tight"
                  >
                    Ready to transform <br/>
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-emerald-400 animate-gradient-x">
                      your learning?
                    </span>
                  </motion.h2>
                  
                  <motion.p 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.4 }}
                    className="text-base md:text-lg text-white/50 mb-8 max-w-2xl mx-auto font-light leading-relaxed"
                  >
                    Join thousands of students who are learning faster, smarter, and more efficiently with EduMind&apos;s AI-powered platform.
                  </motion.p>
                  
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.5 }}
                    className="flex flex-col sm:flex-row gap-4 justify-center items-center"
                  >
                    <Link href="/register" className="group relative inline-flex items-center justify-center h-12 md:h-14 px-8 text-base font-bold text-white transition-all duration-300 rounded-full bg-indigo-600 hover:bg-indigo-500 overflow-hidden shadow-[0_0_30px_rgba(79,70,229,0.3)]">
                      <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 animate-gradient-x opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <span className="relative z-10 flex items-center">
                        Get Started for Free <Zap className="ml-2 h-4 w-4 group-hover:scale-110 transition-transform" />
                      </span>
                    </Link>
                    <Link href="#features" className="inline-flex items-center justify-center h-12 md:h-14 px-8 text-base font-medium text-white transition-all duration-300 rounded-full bg-white/5 border border-white/10 hover:bg-white/10">
                      View Features
                    </Link>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Pro Level Footer */}
      <footer className="border-t border-white/10 bg-[#050505] pt-24 pb-12 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[1px] bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[300px] h-[300px] bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none"></div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 mb-16">
            
            {/* Brand Column */}
            <div className="lg:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-[#0f0f0f] border border-white/10 shadow-[0_0_20px_rgba(99,102,241,0.1)]">
                  <BrainCircuit className="h-5 w-5 text-indigo-400" />
                </div>
                <span className="font-extrabold text-2xl tracking-tight text-white">EduMind</span>
              </div>
              <p className="text-white/50 text-sm font-light leading-relaxed mb-8 max-w-sm">
                The next-generation AI learning platform designed to help you master any subject through personalized agents, adaptive quizzes, and 24/7 mentoring.
              </p>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-indigo-500/20 hover:border-indigo-500/50 hover:text-indigo-400 cursor-pointer transition-all duration-300 text-white/50">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.008 5.961h-1.91z"/></svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-emerald-500/20 hover:border-emerald-500/50 hover:text-emerald-400 cursor-pointer transition-all duration-300 text-white/50">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/></svg>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-purple-500/20 hover:border-purple-500/50 hover:text-purple-400 cursor-pointer transition-all duration-300 text-white/50">
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                </a>
              </div>
            </div>

            {/* Links Columns */}
            <div className="lg:col-span-1">
              <h4 className="text-white font-semibold mb-6">Product</h4>
              <ul className="space-y-4 text-sm text-white/50 font-light">
                <li><Link href="#" className="hover:text-indigo-400 hover:translate-x-1 inline-block transition-all">Features</Link></li>
                <li><Link href="#" className="hover:text-indigo-400 hover:translate-x-1 inline-block transition-all">Pricing</Link></li>
                <li><Link href="#" className="hover:text-indigo-400 hover:translate-x-1 inline-block transition-all">Study Tools</Link></li>
                <li><Link href="#" className="hover:text-indigo-400 hover:translate-x-1 inline-block transition-all">Changelog</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-1">
              <h4 className="text-white font-semibold mb-6">Resources</h4>
              <ul className="space-y-4 text-sm text-white/50 font-light">
                <li><Link href="#" className="hover:text-emerald-400 hover:translate-x-1 inline-block transition-all">Blog</Link></li>
                <li><Link href="#" className="hover:text-emerald-400 hover:translate-x-1 inline-block transition-all">Help Center</Link></li>
                <li><Link href="#" className="hover:text-emerald-400 hover:translate-x-1 inline-block transition-all">Community</Link></li>
                <li><Link href="#" className="hover:text-emerald-400 hover:translate-x-1 inline-block transition-all">Guides</Link></li>
              </ul>
            </div>

            {/* Newsletter Column */}
            <div className="lg:col-span-2">
              <h4 className="text-white font-semibold mb-6">Stay Updated</h4>
              <p className="text-white/50 text-sm font-light mb-4">
                Subscribe to our newsletter for the latest AI learning tips and product updates.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input 
                    type="email" 
                    placeholder="Enter your email" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all"
                  />
                </div>
                <button className="bg-white text-black px-6 py-3 rounded-xl font-medium text-sm hover:bg-white/90 transition-colors">
                  Subscribe
                </button>
              </div>
            </div>

          </div>
          
          <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-white/40 text-sm font-light">
              © {new Date().getFullYear()} EduMind Inc. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-white/40 text-sm font-light">
              <Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link href="#" className="hover:text-white transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description, glowColor }: { icon: React.ReactNode, title: string, description: string, glowColor: string }) {
  return (
    <motion.div 
      variants={fadeIn}
      className="group relative rounded-2xl p-8 bg-[#0a0a0a] border border-white/10 hover:border-white/20 transition-all duration-500 hover:-translate-y-2 overflow-hidden"
    >
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl pointer-events-none"
        style={{ background: `radial-gradient(circle at 50% 0%, ${glowColor}, transparent 70%)` }}
      />
      <div className="relative z-10">
        <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-white/5 border border-white/10 shadow-inner group-hover:scale-110 transition-transform duration-500">
          {icon}
        </div>
        <h4 className="text-xl font-bold mb-3 text-white/90 group-hover:text-white transition-colors">{title}</h4>
        <p className="text-white/50 leading-relaxed font-light text-sm">{description}</p>
      </div>
    </motion.div>
  );
}

function Step({ number, title, description, align, delay }: { number: string, title: string, description: string, align: 'left' | 'right', delay: number }) {
  return (
    <div className={`relative flex flex-col md:flex-row items-center gap-8 md:gap-0 ${align === 'right' ? 'md:flex-row-reverse' : ''}`}>
      {/* Center Node */}
      <motion.div 
        initial={{ scale: 0, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: delay + 0.2, type: "spring" }}
        className="hidden md:flex absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#0a0a0a] border border-white/10 items-center justify-center z-10 shadow-lg"
      >
        <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 shadow-[0_0_15px_rgba(99,102,241,0.6)]"></div>
      </motion.div>
      
      {/* Content */}
      <div className={`w-full md:w-1/2 flex ${align === 'left' ? 'md:justify-end md:pr-16' : 'md:justify-start md:pl-16'}`}>
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: delay }}
          className="group relative w-full max-w-lg p-8 md:p-10 rounded-[2rem] bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.04] hover:border-white/10 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500"
        >
          <div className="absolute top-8 right-8 text-6xl md:text-7xl font-black text-white/[0.02] pointer-events-none group-hover:text-white/[0.04] transition-colors">{number}</div>
          
          <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-indigo-500/10 text-indigo-400 font-bold mb-6 border border-indigo-500/20">
            {number}
          </div>
          <h4 className="text-2xl md:text-3xl font-bold mb-4 text-white/90 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-white/60 transition-all">{title}</h4>
          <p className="text-white/50 leading-relaxed font-light text-base md:text-lg">{description}</p>
        </motion.div>
      </div>
      
      {/* Empty space for the other side */}
      <div className="hidden md:block md:w-1/2"></div>
    </div>
  );
}
