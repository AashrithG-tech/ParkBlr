import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Zap, MapPin, Bike, ArrowRight, CheckCircle2, Car, Navigation } from 'lucide-react';
import { motion } from 'motion/react';

gsap.registerPlugin(ScrollTrigger);

export const LandingPage = () => {
  const heroRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const howItWorksRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero Animations
      gsap.from('.hero-content > *', {
        y: 50,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: 'power3.out',
      });

      // Features Animations
      gsap.from('.feature-card', {
        scrollTrigger: {
          trigger: featuresRef.current,
          start: 'top 80%',
        },
        y: 60,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,
        ease: 'power2.out',
      });

      // How it Works Animations
      gsap.from('.step-item', {
        scrollTrigger: {
          trigger: howItWorksRef.current,
          start: 'top 80%',
        },
        x: -30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.3,
        ease: 'power2.out',
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 overflow-hidden">
      {/* Hero Section */}
      <section ref={heroRef} className="relative h-screen flex items-center justify-center px-6 pt-20">
        <div className="absolute inset-0 z-0">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/20 blur-[120px] rounded-full animate-pulse" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-500/20 blur-[120px] rounded-full animate-pulse" />
        </div>

        <div className="max-w-4xl mx-auto text-center z-10 hero-content">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900 text-indigo-600 dark:text-indigo-400 text-sm font-medium mb-8"
          >
            <Zap size={16} />
            <span>Real-time availability now live</span>
          </motion.div>
          
          <h1 className="text-6xl md:text-8xl font-black tracking-tight text-zinc-900 dark:text-white mb-6 leading-[1.1]">
            Find Parking Instantly in <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-cyan-500">Bengaluru</span> 🚗
          </h1>
          
          <p className="text-xl text-zinc-600 dark:text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Stop circling the block. Get real-time parking availability for bikes and cars across the city's busiest hubs.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/app"
              className="group relative px-8 py-4 bg-indigo-600 text-white font-bold rounded-2xl overflow-hidden shadow-2xl shadow-indigo-500/40 hover:scale-105 transition-transform active:scale-95"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              <span className="relative flex items-center gap-2">
                Try App Now <ArrowRight size={20} />
              </span>
            </Link>
            <a
              href="#features"
              className="px-8 py-4 bg-zinc-100 dark:bg-zinc-900 text-zinc-900 dark:text-white font-bold rounded-2xl hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
            >
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" ref={featuresRef} className="py-24 px-6 bg-zinc-50 dark:bg-zinc-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold text-zinc-900 dark:text-white mb-4">Smart Features for Smart Cities</h2>
            <p className="text-zinc-600 dark:text-zinc-400">Everything you need to navigate Bengaluru's traffic.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Zap className="text-indigo-600" size={32} />,
                title: "Real-time Updates",
                desc: "Live slot counting powered by advanced computer vision sensors."
              },
              {
                icon: <MapPin className="text-cyan-500" size={32} />,
                title: "Location-based",
                desc: "Find the nearest parking spot based on your current GPS location."
              },
              {
                icon: <Bike className="text-indigo-600" size={32} />,
                title: "Bike & Car Support",
                desc: "Dedicated filters for two-wheelers and four-wheelers."
              }
            ].map((feature, i) => (
              <div
                key={i}
                className="feature-card p-8 bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all duration-300"
              >
                <div className="w-16 h-16 bg-zinc-50 dark:bg-zinc-800 rounded-2xl flex items-center justify-center mb-6">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-3">{feature.title}</h3>
                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Visual Section */}
      <section className="py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative h-[400px] md:h-[500px] rounded-[40px] overflow-hidden group shadow-2xl"
          >
            <img 
              src="https://picsum.photos/seed/smartparking-ai/1920/1080" 
              alt="AI Smart Parking Concept" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-12">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-600 text-white text-xs font-bold uppercase tracking-widest mb-4">
                  AI Powered
                </div>
                <h3 className="text-3xl md:text-5xl font-black text-white mb-4 leading-tight">
                  Predictive Analytics for <br /> Seamless Urban Flow
                </h3>
                <p className="text-zinc-300 text-lg max-w-lg">
                  Our neural networks analyze traffic patterns to predict availability before you even arrive at your destination.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" ref={howItWorksRef} className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center gap-16">
            <div className="flex-1">
              <h2 className="text-4xl font-bold text-zinc-900 dark:text-white mb-8">How it Works</h2>
              <div className="space-y-8">
                {[
                  { step: "01", title: "Open the App", desc: "Access the real-time map from any device." },
                  { step: "02", title: "Find a Spot", desc: "Browse available slots near your destination." },
                  { step: "03", title: "Park & Go", desc: "Navigate to the spot and secure your parking." }
                ].map((item, i) => (
                  <div key={i} className="step-item flex gap-6">
                    <div className="text-4xl font-black text-indigo-600/20 dark:text-indigo-400/10">{item.step}</div>
                    <div>
                      <h4 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">{item.title}</h4>
                      <p className="text-zinc-600 dark:text-zinc-400">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex-1 relative">
              <div className="aspect-square bg-zinc-100 dark:bg-zinc-900 rounded-[40px] shadow-2xl overflow-hidden relative group">
                <img 
                  src="https://picsum.photos/seed/parking-app-ui/1000/1000" 
                  alt="App Interface" 
                  className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/40 to-cyan-500/40 mix-blend-overlay" />
                
                {/* Floating UI Elements for Interactivity */}
                <motion.div 
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute top-10 right-10 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl p-4 rounded-2xl shadow-xl border border-white/20 z-10"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-xl flex items-center justify-center">
                      <CheckCircle2 size={20} />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-zinc-500 uppercase">Spot Found</div>
                      <div className="text-sm font-black text-zinc-900 dark:text-white">MG Road Central</div>
                    </div>
                  </div>
                </motion.div>

                <motion.div 
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute bottom-10 left-10 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl p-4 rounded-2xl shadow-xl border border-white/20 z-10"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 rounded-xl flex items-center justify-center">
                      <Navigation size={20} />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold text-zinc-500 uppercase">Navigation</div>
                      <div className="text-sm font-black text-zinc-900 dark:text-white">0.4 km away</div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <Car size={18} />
            </div>
            <span className="font-bold text-zinc-900 dark:text-white">ParkBengaluru</span>
          </div>
          <p className="text-sm text-zinc-500">© 2026 ParkBengaluru. Built for the future of urban mobility.</p>
          <div className="flex gap-6">
            <a href="#" className="text-sm text-zinc-500 hover:text-indigo-600">Privacy</a>
            <a href="#" className="text-sm text-zinc-500 hover:text-indigo-600">Terms</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
