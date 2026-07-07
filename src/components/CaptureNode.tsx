import { Handle, Position } from '@xyflow/react';

export default function CaptureNode({ data }: { data: any }) {
  return (
    <div className="relative w-80 p-5 bg-surface-container-highest/90 backdrop-blur-lg rounded-xl shadow-[0_8px_32px_rgba(0,229,255,0.15)] border-2 border-tertiary/40">
      <Handle type="target" position={Position.Left} className="!w-2 !h-2 !bg-primary !shadow-[0_0_8px_#81ecff] !border-0" />
      
      <div className="absolute top-4 right-4 font-label text-[10px] text-tertiary">CAPTURING_STREAM</div>
      <h3 className="font-headline text-on-surface font-semibold mb-3">{data.title}</h3>
      <div className="relative h-24 mb-4 bg-surface-container-lowest rounded-lg overflow-hidden flex items-center justify-center">
        <div className="absolute w-16 h-16 rounded-full extraction-ring animate-pulse flex items-center justify-center">
          <span className="material-symbols-outlined text-tertiary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
        </div>
        <div className="text-[10px] font-label text-tertiary/60 absolute bottom-2">AI EXTRACTION IN PROGRESS</div>
      </div>
      <p className="font-body text-sm text-on-surface-variant italic">"{data.content}"</p>
      
      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !bg-tertiary !shadow-[0_0_8px_#cc7aff] !border-0" />
    </div>
  );
}
