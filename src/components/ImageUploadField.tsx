import React, { useState } from 'react';
import type { MediaItem } from '../types';

interface ImageUploadFieldProps {
  value: string;
  onChange: (newUrl: string) => void;
  mediaList: MediaItem[];
  onUploaded?: (item: MediaItem) => void;
  label?: string;
  allowClear?: boolean;
}

export function ImageUploadField({
  value,
  onChange,
  mediaList,
  onUploaded,
  label = 'صورة العنصر',
  allowClear = false,
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [showGallery, setShowGallery] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('images', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        credentials: 'include',
        body: fd,
      });
      if (res.ok) {
        const json = (await res.json()) as { files: MediaItem[] };
        if (json.files?.[0]) {
          onChange(json.files[0].url);
          onUploaded?.(json.files[0]);
        }
      }
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="block font-label text-label-sm text-heading">{label}</span>
        {allowClear && value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="font-label text-label-sm text-red-600 hover:underline cursor-pointer"
          >
            إزالة الصورة
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="w-20 h-14 rounded-lg border border-border bg-surface overflow-hidden flex items-center justify-center shrink-0">
          {value ? (
            <img src={value} alt={label} className="w-full h-full object-cover" />
          ) : (
            <span className="material-symbols-outlined text-text">image</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 flex-1">
          <label className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-primary text-white font-label text-label-sm hover:bg-primary-hover transition-colors cursor-pointer">
            <span className="material-symbols-outlined text-body-md">upload</span>
            <span>{uploading ? 'جاري الرفع...' : 'رفع من الجهاز'}</span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="sr-only" />
          </label>

          <button
            type="button"
            onClick={() => setShowGallery((s) => !s)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-surface border border-border text-navy font-label text-label-sm hover:border-primary transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-body-md text-primary">photo_library</span>
            <span>اختيار من المكتبة</span>
          </button>
        </div>
      </div>

      {showGallery && (
        <div className="p-3 rounded-lg border border-border bg-surface grid grid-cols-4 sm:grid-cols-6 gap-2 max-h-48 overflow-y-auto">
          {mediaList.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                onChange(m.url);
                setShowGallery(false);
              }}
              className={`rounded overflow-hidden border-2 h-14 cursor-pointer ${
                value === m.url ? 'border-primary' : 'border-transparent hover:border-primary/50'
              }`}
              title={m.label}
            >
              <img src={m.url} alt={m.label} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
