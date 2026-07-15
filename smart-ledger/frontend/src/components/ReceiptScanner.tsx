'use client';

import { useRef, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { api, ApiError, ScannedReceipt } from '@/lib/api';
import { useToast } from '@/components/ToastProvider';

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8MB, generous for a phone photo

function fileToBase64(file: File): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // result looks like "data:image/jpeg;base64,AAAA..." - Gemini wants just the base64 part.
      const [, base64] = result.split(',');
      resolve({ base64, mimeType: file.type || 'image/jpeg' });
    };
    reader.onerror = () => reject(new Error('Could not read that file.'));
    reader.readAsDataURL(file);
  });
}

export default function ReceiptScanner({ onScanned }: { onScanned: (data: ScannedReceipt) => void }) {
  const { token } = useAuth();
  const { showToast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [scanning, setScanning] = useState(false);

  const onFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // allow re-selecting the same file next time
    if (!file || !token) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please choose an image of the receipt (JPG, PNG, or WEBP).', 'error');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      showToast('That image is too large. Try a photo under 8MB.', 'error');
      return;
    }

    setScanning(true);
    try {
      const { base64, mimeType } = await fileToBase64(file);
      const scanned = await api.scanReceipt(token, base64, mimeType);
      onScanned(scanned);
      if (!scanned.amount && !scanned.date && !scanned.note && !scanned.category) {
        showToast("Couldn't read much off that receipt - try a clearer, well-lit photo.", 'info');
      } else {
        showToast('Receipt scanned! Review the details below and save.', 'success');
      }
    } catch (err) {
      showToast(
        err instanceof ApiError ? err.message : 'Could not scan that receipt. Please try again.',
        'error',
      );
    } finally {
      setScanning(false);
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        className="hidden"
        onChange={onFileSelected}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={scanning}
        className="w-full flex items-center justify-center gap-2 rounded-lg border border-dashed border-mist text-muted hover:text-gold hover:border-gold/50 transition text-sm py-2.5 mb-4 disabled:opacity-60"
      >
        {scanning ? (
          <>⏳ Reading receipt…</>
        ) : (
          <>📷 Scan a receipt to auto-fill this form</>
        )}
      </button>
    </>
  );
}