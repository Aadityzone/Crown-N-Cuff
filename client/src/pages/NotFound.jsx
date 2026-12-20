import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 bg-black">
      <h1 className="font-playfair text-7xl md:text-9xl text-white font-bold tracking-tight">404</h1>
      <h2 className="font-playfair text-xl md:text-2xl text-white/80 mt-4 uppercase tracking-widest">
        Page Not Found
      </h2>
      <p className="text-white/50 text-sm max-w-md mt-4 leading-relaxed">
        The luxury item or page you are looking for does not exist or has been relocated to another gallery.
      </p>
      <Link
        to="/"
        className="mt-8 border border-white/20 hover:border-crimson hover:bg-crimson text-white text-xs uppercase tracking-widest font-semibold px-8 py-3.5 transition-all duration-300 flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        Return to Home
      </Link>
    </div>
  );
};

export default NotFound;
