import { Handle, Position } from '@xyflow/react';

export default function StandardNode({ data }: { data: any }) {
  return (
    <div className="relative w-72 p-5 bg-surface-container-high/80 backdrop-blur-md rounded-xl shadow-[0_8px_32px_rgba(0,229,255,0.08)] border border-outline-variant/10 group hover:border-primary/30 transition-all cursor-move">
      <Handle type="target" position={Position.Left} className="!w-2 !h-2 !bg-primary !shadow-[0_0_8px_#81ecff] !border-0" />
      
      <div className="absolute top-4 right-4 font-label text-[10px] text-primary/60">{data.nodeId || 'NODE_0x000'}</div>
      <h3 className="font-headline text-on-surface font-semibold mb-3">{data.title}</h3>
      <p className="font-body text-sm text-on-surface-variant leading-relaxed mb-4">{data.content}</p>
      <div className="flex gap-2 flex-wrap">
        {data.tags?.map((tag: string) => (
          <span key={tag} className="px-2 py-0.5 bg-surface-container-low rounded text-[10px] font-label text-secondary uppercase">
            {tag}
          </span>
        ))}
      </div>

      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !bg-primary !shadow-[0_0_8px_#81ecff] !border-0" />
    </div>
  );
}
