import { Handle, Position } from '@xyflow/react';

export default function MetadataNode({ data }: { data: any }) {
  return (
    <div className="relative w-64 p-5 bg-surface-container-high/60 backdrop-blur-sm rounded-xl border border-outline-variant/10">
      <Handle type="target" position={Position.Left} className="!w-2 !h-2 !bg-primary !shadow-[0_0_8px_#81ecff] !border-0" />
      
      <div className="absolute top-4 right-4 font-label text-[10px] text-primary/40">{data.nodeId || 'REF_000'}</div>
      <h3 className="font-headline text-on-surface font-semibold mb-2">{data.title}</h3>
      <div className="space-y-2">
        <div className="h-1 w-full bg-surface-container-lowest rounded-full overflow-hidden">
          <div className="h-full bg-primary-container" style={{ width: data.progress1 || '75%' }}></div>
        </div>
        <div className="h-1 w-full bg-surface-container-lowest rounded-full overflow-hidden">
          <div className="h-full bg-tertiary" style={{ width: data.progress2 || '50%' }}></div>
        </div>
      </div>
      
      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !bg-primary !shadow-[0_0_8px_#81ecff] !border-0" />
    </div>
  );
}
