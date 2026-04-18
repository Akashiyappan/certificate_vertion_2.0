import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { certAPI } from '../api/axios';
import toast from 'react-hot-toast';
import Spinner from '../components/Spinner';

const ResultCard = ({ result }) => {
  if (!result) return null;

  const { result: verdict, certificate, match_details, reason } = result;

  const config = {
    valid: { bg: 'bg-green-50 border-green-200', icon: '✅', title: 'Certificate is VALID', text: 'text-green-800' },
    invalid: { bg: 'bg-red-50 border-red-200', icon: '❌', title: 'Certificate is INVALID', text: 'text-red-800' },
    suspicious: { bg: 'bg-orange-50 border-orange-200', icon: '⚠️', title: 'Certificate is SUSPICIOUS', text: 'text-orange-800' },
  }[verdict] || {};

  return (
    <div className={`rounded-xl border-2 p-6 ${config.bg}`}>
      <div className="flex items-center gap-3">
        <span className="text-3xl">{config.icon}</span>
        <div>
          <h3 className={`text-xl font-bold ${config.text}`}>{config.title}</h3>
          {reason && <p className="mt-1 text-sm text-gray-600">{reason}</p>}
        </div>
      </div>

      {certificate && (
        <div className="mt-6 space-y-3 border-t border-current/10 pt-4">
          <h4 className={`text-sm font-semibold ${config.text}`}>Certificate Details</h4>
          {[
            ['Name', certificate.name],
            ['Institution', certificate.institution],
            ['Course', certificate.course],
            ['Issue Date', certificate.issue_date],
            ['Certificate ID', certificate.certificate_id],
            ['Status', certificate.status],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between text-sm">
              <span className="font-medium text-gray-600">{label}</span>
              <span className="text-gray-900">{value || '—'}</span>
            </div>
          ))}
        </div>
      )}

      {match_details && Object.keys(match_details).length > 0 && (
        <div className="mt-4 space-y-2 border-t border-current/10 pt-4">
          <h4 className={`text-sm font-semibold ${config.text}`}>Field Comparison</h4>
          {Object.entries(match_details).map(([field, info]) => (
            <div key={field} className="flex items-center justify-between text-xs">
              <span className="capitalize text-gray-600">{field.replace(/_/g, ' ')}</span>
              <span className={info.match ? 'text-green-700 font-semibold' : 'text-red-700 font-semibold'}>
                {info.match ? '✓ Match' : '✗ Mismatch'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function VerifyCertificate() {
  const [mode, setMode] = useState('id'); // 'id' | 'file'
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);
  const inputRef = useRef(null);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const handleVerifyById = async (data) => {
    setLoading(true);
    setVerifyResult(null);
    try {
      const fd = new FormData();
      fd.append('certificate_id', data.certificate_id);
      const { data: res } = await certAPI.verify(fd);
      setVerifyResult(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyByFile = async () => {
    if (!file) return;
    setLoading(true);
    setVerifyResult(null);
    try {
      const fd = new FormData();
      fd.append('certificate', file);
      const { data: res } = await certAPI.verify(fd);
      setVerifyResult(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Verify a Certificate</h1>
        <p className="mt-1 text-sm text-gray-500">Check if an academic certificate is authentic. No account required.</p>
      </div>

      {/* Mode toggle */}
      <div className="card flex overflow-hidden p-1">
        {[['id', 'By Certificate ID'], ['file', 'By File Upload']].map(([m, label]) => (
          <button
            key={m}
            onClick={() => { setMode(m); setVerifyResult(null); setFile(null); }}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${mode === m ? 'bg-blue-600 text-white shadow' : 'text-gray-600 hover:text-gray-900'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'id' ? (
        <form onSubmit={handleSubmit(handleVerifyById)} className="card space-y-4 p-6">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Certificate ID</label>
            <input
              type="text"
              className={`input-field ${errors.certificate_id ? 'input-error' : ''}`}
              placeholder="e.g. CERT-2024-0012"
              {...register('certificate_id', { required: 'Certificate ID is required' })}
            />
            {errors.certificate_id && <p className="mt-1 text-xs text-red-500">{errors.certificate_id.message}</p>}
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading && <Spinner size="sm" />}
            {loading ? 'Verifying...' : 'Verify Certificate'}
          </button>
        </form>
      ) : (
        <div className="card space-y-4 p-6">
          <div
            onClick={() => inputRef.current?.click()}
            className={`flex cursor-pointer flex-col items-center gap-3 rounded-lg border-2 border-dashed p-8 transition-colors ${file ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}`}
          >
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              onChange={(e) => { if (e.target.files[0]) { setFile(e.target.files[0]); setVerifyResult(null); } }}
            />
            {file ? (
              <p className="text-sm font-medium text-blue-700">{file.name}</p>
            ) : (
              <>
                <svg className="h-8 w-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-sm text-gray-600">Click to select a certificate file</p>
                <p className="text-xs text-gray-400">JPEG, PNG, WebP, PDF — max 10MB</p>
              </>
            )}
          </div>
          <button onClick={handleVerifyByFile} disabled={!file || loading} className="btn-primary w-full">
            {loading && <Spinner size="sm" />}
            {loading ? 'Analyzing...' : 'Verify Certificate'}
          </button>
        </div>
      )}

      <ResultCard result={verifyResult} />
    </div>
  );
}
