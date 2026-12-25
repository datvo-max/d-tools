'use client';

import { useRef, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileDropzoneProps {
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  title: string;
  description: string;
  compact?: boolean;
}

export function FileDropzone({
  accept,
  multiple = false,
  onFiles,
  title,
  description,
  compact = false,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleSelected = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    const files = Array.from(list);
    onFiles(multiple ? files : [files[0]]);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handleSelected(e.dataTransfer.files);
      }}
      className={cn(
        'group flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed text-center transition-all outline-none focus-visible:ring-2 focus-visible:ring-accent',
        dragging
          ? 'border-accent bg-accent-soft scale-[1.005]'
          : 'border-line-strong bg-surface hover:border-accent hover:bg-accent-soft/45',
        compact ? 'px-5 py-6' : 'px-6 py-12 sm:py-16'
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={(e) => handleSelected(e.target.files)}
      />

      <span
        className={cn(
          'mb-3 inline-flex items-center justify-center rounded-2xl bg-accent-soft text-accent-text transition-transform group-hover:scale-105',
          compact ? 'h-11 w-11' : 'h-14 w-14'
        )}
      >
        <UploadCloud className={compact ? 'h-5 w-5' : 'h-7 w-7'} />
      </span>

      <p className={cn('font-semibold text-ink', compact ? 'text-sm' : 'text-base sm:text-lg')}>
        {title}
      </p>
      <p className="mt-1 max-w-md text-xs text-ink-subtle sm:text-sm">{description}</p>
      <span className="mt-4 inline-flex items-center rounded-full bg-accent px-4 py-1.5 text-xs font-semibold text-accent-contrast transition-colors group-hover:bg-accent-hover">
        {multiple ? 'Chọn nhiều tệp' : 'Chọn tệp từ thiết bị'}
      </span>
    </div>
  );
}
