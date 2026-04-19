import { Header } from '@/components/layout/Header';
import { MasterControls } from '@/components/controls/MasterControls';
import { TrackGrid } from '@/components/pads/TrackGrid';
import { FileDropzone } from '@/components/upload/FileDropzone';
import { Instructions } from '@/components/layout/Instructions';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-[#0a0a0a] text-white">
      <Header />
      
      <div className="flex-1 flex flex-col p-6 w-full max-w-[1400px] mx-auto overflow-y-auto custom-scrollbar">
        <MasterControls />
        
        <TrackGrid />
        
        <FileDropzone />

        <Instructions />
      </div>

    </main>
  );
}
