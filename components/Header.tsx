
import React from 'react';

const SparkIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-amber-400" viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M11.226 1.567A1.5 1.5 0 0112.774 1.567l2.186 4.432a.75.75 0 00.56.41l4.897.712a1.5 1.5 0 01.83 2.56l-3.543 3.454a.75.75 0 00-.215.663l.836 4.877a1.5 1.5 0 01-2.176 1.583l-4.38-2.302a.75.75 0 00-.696 0l-4.38 2.302a1.5 1.5 0 01-2.176-1.583l.836-4.877a.75.75 0 00-.215-.663L.61 9.681a1.5 1.5 0 01.83-2.56l4.897-.712a.75.75 0 00.56-.41L9.06 1.567z" clipRule="evenodd" />
    </svg>
);


const Header: React.FC = () => {
  return (
    <header className="text-center">
        <div className="flex items-center justify-center gap-3">
            <SparkIcon />
            <h1 className="text-4xl sm:text-5xl font-bold text-slate-800 tracking-tight">RepeatPad</h1>
        </div>
      <p className="mt-2 text-lg text-slate-500">Smart Tasks, Notes & AI-Powered Family Planner</p>
    </header>
  );
};

export default Header;
