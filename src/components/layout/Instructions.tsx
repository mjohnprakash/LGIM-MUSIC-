export function Instructions() {
  return (
    <div className="max-w-4xl w-full mx-auto mt-16 mb-8 p-8 bg-[#121212] rounded-3xl border border-white/5 text-gray-400 text-sm leading-relaxed">
      <h3 className="text-white text-lg font-semibold mb-4">How to Use LGIM Loop Pad</h3>
      <div className="grid md:grid-cols-2 gap-8 text-[13px]">
        <div>
          <h4 className="text-blue-400 font-medium mb-2 uppercase tracking-wide text-xs">1. Start Jamming</h4>
          <p className="mb-4">Drag and drop your audio loops (WAV or MP3) into the dotted upload area. Your tracks will instantly appear as playable pads.</p>
          
          <h4 className="text-blue-400 font-medium mb-2 uppercase tracking-wide text-xs">2. Playing Tracks</h4>
          <p>Hit the big <strong>Play All</strong> button at the top to start the master timeline. Then, click on any pad to mute or unmute that specific loop. They will automatically stay in sync!</p>
        </div>
        
        <div>
          <h4 className="text-blue-400 font-medium mb-2 uppercase tracking-wide text-xs">3. Mixing</h4>
          <p className="mb-4">Use the sliders under each track to adjust Volume and Left/Right Pan. You can also adjust the Master Speed at the top to slow down or speed up everything at once.</p>

          <h4 className="text-blue-400 font-medium mb-2 uppercase tracking-wide text-xs">4. Advanced Editing</h4>
          <p>Click the <strong>Settings (Sliders)</strong> icon in the top right of any pad to open Edit Mode. Here you can tweak the individual duration of the loop using the Start and End sliders, or adjust the specific playback speed of just that track.</p>
        </div>
      </div>
    </div>
  );
}
