import React from 'react';
import { useNavigate } from "react-router-dom";
import { ArrowLeft, MoreVertical, Plus } from "lucide-react";
import { AVAILABLE_TAGS } from "../utils/transactionUtils";

const Tags: React.FC = () => {
 const navigate = useNavigate();

 return (
 <div className="min-h-screen bg-background dark:bg-background-dark pb-4 font-sans">
 <div className="container mx-auto px-4 max-w-lg md:max-w-3xl lg:max-w-5xl">
 {/* Header */}
 <div className="flex items-center justify-between p-4 md:py-6 sticky top-0 bg-background/80 dark:bg-background-dark/80 backdrop-blur-md z-10">
 <div className="flex items-center gap-2">
 <button onClick={() => navigate('/menu')} className="p-2 -ml-2 text-text-primary dark:text-text-primary-dark hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors">
 <ArrowLeft className="w-6 h-6" />
 </button>
 <h1 className="text-xl font-medium text-text-primary dark:text-text-primary-dark">Tags</h1>
 </div>
 <button className="p-2 -mr-2 text-text-secondary dark:text-text-secondary-dark hover:bg-black/5 dark:hover:bg-white/5 rounded-full transition-colors">
 <MoreVertical className="w-6 h-6" />
 </button>
 </div>

 {/* Tags List */}
 <div className="bg-white dark:bg-white/5 rounded-3xl p-6 shadow-sm min-h-[400px]">
 <div className="space-y-3 pb-24">
 {AVAILABLE_TAGS.map((tag) => (
 <div
 key={tag.id}
 className="flex items-center justify-between p-3 bg-gray-50 dark:bg-white/5 rounded-2xl hover:bg-gray-100 dark:hover:bg-white/10 transition-colors group cursor-pointer"
 >
 <div className="flex items-center gap-4">
 <div className={`w-10 h-10 rounded-full flex items-center justify-center ${tag.color} shadow-sm text-white`}>
 <tag.icon className="w-5 h-5" />
 </div>
 <span className="text-sm font-medium text-text-primary dark:text-text-primary-dark">
 {tag.name}
 </span>
 </div>
 
 <button className="p-2 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 opacity-0 group-hover:opacity-100 transition-opacity">
 <MoreVertical className="w-5 h-5" />
 </button>
 </div>
 ))}
 </div>
 </div>
 </div>

 {/* FAB */}
 <button 
 className="fixed bottom-6 right-6 w-14 h-14 bg-primary hover:bg-primary-dark rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95 z-20"
 >
 <Plus className="w-6 h-6 text-white" />
 </button>
 </div>
 );
};

export default Tags;