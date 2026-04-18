import { useState, useRef } from 'react';
import { certAPI } from '../api/axios';
import toast from 'react-hot-toast';
import Spinner from '../components/Spinner';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
const MAX_SIZE_MB = 10;

const FieldRow = ({ label, value }) => (
  <div className="flex justify-between py-2 text-sm">
    <span className="font-medium text-gray-600">{label}</span>
    <span className="text-right text-gray-900">{value || <span className="text-gray-400 italic">not detected</span>}</span>
  </div>
);

export default function UploadCertificate() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const inputRef = useRef(null);

  const handleFile = (f) => {
    if (!ALLOWED_TYPES.includes(f.type)) {
      toast.error('Only JPEG, PNG, WebP, or PDF files allowed');
      return;
    }
    if (f.size > MAX_SIZE_MB * 1024 * 1024) {
      toast.error(`File must be under ${MAX_SIZE_MB}MB`);
      return;
    }
    setFile(f);
    setResult(null);
    if (f.type.startsWith('image/')) {
      setPreview(URL.createObjectURL(f));
    } else {
      setPreview('pdf');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleSubmit = async () => {
    if (!file) return;
    const fd = new FormData();
    fd.append('certificate', file);

    setUploading(true);
    try {
      const { data } = await certAPI.upload(fd);
      setResult(data.data);
      toast.success('Certificate uploaded and processed!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Upload Certificate</h1>
        <p className="mt-1 text-sm text-gray-500">Upload a certificate image or PDF — we'll extract fields automatically using OCR.</p>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !file && inputRef.current?.click()}
        className={`card flex min-h-48 cursor-pointer flex-col items-center justify-center gap-3 border-2 border-dashed p-8 transition-colors ${dragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'} ${file ? 'cursor-default' : ''}`}
      >
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept=".jpg,.jpeg,.png,.webp,.pdf"
          onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])}
        />

        {!file ? (
          <>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100">
              <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <div className="text-center">
              <p className="font-medium text-gray-700">Drag & drop your certificate here</p>
              <p className="mt-1 text-xs text-gray-500">or click to browse — JPEG, PNG, WebP, PDF up to 10MB</p>
            </div>
          </>
        ) : (
          <div className="w-full space-y-3">
            {preview === 'pdf' ? (
              <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-4">
                <svg className="h-10 w-10 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                </svg>
                <div>
                  <p className="font-medium text-gray-900">{file.name}</p>
                  <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB · PDF</p>
                </div>
              </div>
            ) : (
              <img src={preview} alt="Preview" className="mx-auto max-h-48 rounded-lg object-contain shadow" />
            )}
            <div className="flex justify-center">
              <button onClick={(e) => { e.stopPropagation(); reset(); }} className="text-xs text-gray-500 underline hover:text-gray-700">
                Remove file
              </button>
            </div>
          </div>
        )}
      </div>

      {file && !result && (
        <button onClick={handleSubmit} disabled={uploading} className="btn-primary w-full">
          {uploading && <Spinner size="sm" />}
          {uploading ? 'Processing with OCR…' : 'Upload & Extract Fields'}
        </button>
      )}

      {/* Result */}
      {result && (
        <div className="space-y-4">
          <div className="card p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-gray-900">Extracted Fields</h2>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>OCR Confidence:</span>
                <span className={`font-semibold ${result.ocr.confidence >= 80 ? 'text-green-600' : result.ocr.confidence >= 50 ? 'text-yellow-600' : 'text-red-600'}`}>
                  {result.ocr.confidence}%
                </span>
              </div>
            </div>
            <div className="divide-y divide-gray-100">
              <FieldRow label="Name" value={result.certificate.name} />
              <FieldRow label="Institution" value={result.certificate.institution} />
              <FieldRow label="Course" value={result.certificate.course} />
              <FieldRow label="Issue Date" value={result.certificate.issue_date} />
              <FieldRow label="Certificate ID" value={result.certificate.certificate_id} />
              <FieldRow label="Status" value={result.certificate.status} />
            </div>
          </div>

          {result.fraud.is_suspicious && (
            <div className="rounded-lg border border-orange-200 bg-orange-50 p-4">
              <p className="font-semibold text-orange-800">Fraud Flags Detected</p>
              <ul className="mt-2 space-y-1">
                {result.fraud.flags.map((f, i) => (
                  <li key={i} className="text-sm text-orange-700">• {f}</li>
                ))}
              </ul>
            </div>
          )}

          <button onClick={reset} className="btn-secondary w-full">Upload Another</button>
        </div>
      )}
    </div>
  );
}
