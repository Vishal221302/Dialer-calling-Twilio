import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Phone, Mail, MessageSquare, LifeBuoy, ArrowLeft, ExternalLink } from 'lucide-react';

const supportOptions = [
  {
    icon: MessageSquare,
    title: "Chat with Support",
    description: "Get immediate help from our friendly support team.",
    action: "Start Chat",
    link: "#",
    color: "indigo"
  },
  {
    icon: Mail,
    title: "Email Support",
    description: "Send us an email and we'll reply within 24 hours.",
    action: "Send Email",
    link: "mailto:support@twilio.demo",
    color: "purple"
  },
  {
    icon: Phone,
    title: "Call Us",
    description: "Speak directly with a support representative.",
    action: "View Numbers",
    link: "#",
    color: "pink"
  }
];

export default function ContactSupport() {
  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gray-900">
      {/* Video Background */}
      <div className="absolute inset-0 z-0">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover opacity-40 dark:opacity-30"
        >
          <source 
            src="https://assets.mixkit.co/videos/preview/mixkit-communication-technology-symbols-floating-on-blue-background-23741-large.mp4" 
            type="video/mp4" 
          />
        </video>
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-transparent to-purple-900/40" />
        <div className="absolute inset-0 backdrop-blur-[2px]" />
      </div>

      <div className="w-full max-w-2xl p-1 bg-white/10 dark:bg-black/20 backdrop-blur-xl rounded-[2.8rem] border border-white/20 shadow-2xl relative z-10 m-4">
        <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md p-8 sm:p-10 rounded-[2.5rem] shadow-inner">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl p-[2px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 shadow-lg shadow-indigo-500/20 mb-6">
              <div className="w-full h-full rounded-[14px] bg-white dark:bg-gray-950 flex items-center justify-center">
                 <LifeBuoy className="w-8 h-8 text-indigo-500" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">How can we help?</h2>
            <p className="text-gray-500 dark:text-gray-400">Our support team is here to assist you with any questions or issues.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {supportOptions.map((option, idx) => (
              <div 
                key={idx}
                className="group p-6 rounded-2xl bg-white dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300"
              >
                <div className={`w-12 h-12 rounded-xl bg-${option.color}-500/10 dark:bg-${option.color}-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <option.icon className={`w-6 h-6 text-${option.color}-600 dark:text-${option.color}-400`} />
                </div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-2">{option.title}</h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-4 leading-relaxed">{option.description}</p>
                <a 
                  href={option.link}
                  className={`text-xs font-bold text-${option.color}-600 dark:text-${option.color}-400 flex items-center gap-1.5 hover:underline`}
                >
                  {option.action} <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            ))}
          </div>

          <div className="pt-6 border-t border-gray-100 dark:border-gray-800 text-center">
            <Link to="/login" className="inline-flex items-center gap-2 text-sm font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
