import { PlaySquare } from 'lucide-react';

export function Header() {
  return (
    <header className="w-full h-16 flex items-center justify-center border-b border-white/5 bg-black/40 backdrop-blur-md">
      <div className="flex items-center gap-2">
        <PlaySquare className="w-6 h-6 text-blue-500" />
        <h1 className="text-lg font-medium tracking-wide">LGIM Loop Pad</h1>
      </div>
    </header>
  );
}
