import React from 'react';
import { BookOpen, Award, FileText, Sparkles, ArrowRight, GraduationCap } from 'lucide-react';

interface WelcomeScreenProps {
  onSelectPrompt: (promptText: string) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onSelectPrompt }) => {
  const samplePrompts = [
    {
      icon: <BookOpen className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />,
      category: 'Academic Regulations',
      title: 'Attendance & Medical Condonation',
      desc: 'What is the minimum attendance required to write End-Semester Exams, and how does medical condonation work?',
    },
    {
      icon: <FileText className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />,
      category: 'Exam Ordinance',
      title: 'CIE & SEE Evaluation Scheme',
      desc: 'How are Continuous Internal Evaluation (40%) and End-Semester Exam (60%) marks calculated?',
    },
    {
      icon: <Award className="w-5 h-5 text-amber-500 dark:text-amber-400" />,
      title: 'Merit Scholarships & Financial Aid',
      category: 'Scholarships 2025',
      desc: 'What CGPA is required to qualify for the 25% Merit Scholarship tuition fee waiver?',
    },
    {
      icon: <Sparkles className="w-5 h-5 text-purple-500 dark:text-purple-400" />,
      category: 'Student Welfare',
      title: 'Hostel Curfew & Code of Conduct',
      desc: 'What are the official hostel curfew timings, out-station pass rules, and mess schedules?',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 flex flex-col items-center text-center animate-fade-in">
      {/* Minimal Graduation Icon Badge */}
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-indigo-500 flex items-center justify-center text-white shadow-xl shadow-indigo-500/30 mb-6 ring-2 ring-indigo-500/20 animate-float">
        <GraduationCap className="w-9 h-9" />
      </div>

      {/* Main Heading */}
      <h2 className="text-2xl md:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
        Your University Academic Documents, <br />
        <span className="gradient-text">Grounded & Instantly Accessible.</span>
      </h2>

      <p className="mt-3 text-xs md:text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
        Ask natural language questions regarding official university regulations, course syllabi, examination ordinances, hostel rules, and scholarship directives. Every response is verified against source documents.
      </p>

      {/* Suggested Prompts Grid */}
      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4 w-full text-left">
        {samplePrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => onSelectPrompt(p.desc)}
            className="group relative p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-500 dark:hover:border-indigo-500/80 shadow-sm hover:shadow-indigo-500/20 transition-all duration-300 text-left overflow-hidden"
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-2">
                <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 group-hover:bg-indigo-50 dark:group-hover:bg-indigo-950/80 transition-colors">
                  {p.icon}
                </div>
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {p.category}
                  </span>
                  <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-tight">
                    {p.title}
                  </h3>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-500 group-hover:translate-x-1 transition-all" />
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed pl-1">
              "{p.desc}"
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};
