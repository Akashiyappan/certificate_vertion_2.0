import { useEffect, useState } from 'react';
import { certAPI, verifyAPI } from '../api/axios';
import toast from 'react-hot-toast';
import Spinner from '../components/Spinner';

const Badge = ({ status, suspicious }) => {
  if (suspicious) return <span className="badge-suspicious">Suspicious</span>;
  const map = { pending: 'badge-pending', approved: 'badge-approved', rejected: 'badge-rejected' };
  return <span className={map[status]}>{status}</span>;
};

const StatCard = ({ label, value, color }) => (
  <div className="card p-5">
    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</p>
    <p className={`mt-2 text-3xl font-bold ${color}`}>{value ?? '—'}</p>
  </div>
);

const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';

export default function AdminPanel() {
  const [certs, setCerts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('certificates'); // 'certificates' | 'logs'
  const [filters, setFilters] = useState({ status: '', is_suspicious: '' });
  const [updating, setUpdating] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.is_suspicious) params.is_suspicious = filters.is_suspicious;

      const [certsRes, logsRes, statsRes] = await Promise.all([
        certAPI.getAll(params),
        verifyAPI.getLogs({ limit: 50 }),
        verifyAPI.getStats(),
      ]);

      setCerts(certsRes.data.data.certificates);
      setLogs(logsRes.data.data.logs);
      setStats(statsRes.data.data);
    } catch {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [filters]);

  const updateStatus = async (certId, status) => {
    setUpdating(certId);
    try {
      await certAPI.updateStatus(certId, status);
      toast.success(`Certificate ${status}`);
      setCerts((prev) => prev.map((c) => c.id === certId ? { ...c, status } : c));
    } catch {
      toast.error('Failed to update status');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
        <p className="mt-1 text-sm text-gray-500">Review certificates and verification activity</p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-5">
          <StatCard label="Total Certs" value={stats.certificates.total} color="text-blue-600" />
          <StatCard label="Approved" value={stats.certificates.approved} color="text-green-600" />
          <StatCard label="Pending" value={stats.certificates.pending} color="text-yellow-600" />
          <StatCard label="Rejected" value={stats.certificates.rejected} color="text-red-600" />
          <StatCard label="Suspicious" value={stats.certificates.suspicious} color="text-orange-600" />
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex gap-6">
          {[['certificates', 'Certificates'], ['logs', 'Verification Logs']].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`border-b-2 pb-3 text-sm font-medium transition-colors ${tab === key ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
              {label}
            </button>
          ))}
        </nav>
      </div>

      {tab === 'certificates' && (
        <div className="space-y-4">
          {/* Filters */}
          <div className="flex gap-3">
            <select
              value={filters.status}
              onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
              className="input-field w-40"
            >
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
            <select
              value={filters.is_suspicious}
              onChange={(e) => setFilters((f) => ({ ...f, is_suspicious: e.target.value }))}
              className="input-field w-44"
            >
              <option value="">All flags</option>
              <option value="true">Suspicious only</option>
              <option value="false">Clean only</option>
            </select>
          </div>

          <div className="card overflow-hidden">
            {loading ? (
              <div className="flex justify-center py-16"><Spinner size="lg" /></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                      <th className="px-4 py-3">User</th>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Institution</th>
                      <th className="px-4 py-3">Course</th>
                      <th className="px-4 py-3">Cert ID</th>
                      <th className="px-4 py-3">Uploaded</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">File</th>
                      <th className="px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {certs.length === 0 && (
                      <tr><td colSpan={9} className="py-12 text-center text-gray-500">No certificates found</td></tr>
                    )}
                    {certs.map((cert) => (
                      <tr key={cert.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-xs">
                          <p className="font-medium text-gray-900">{cert.user?.name}</p>
                          <p className="text-gray-400">{cert.user?.email}</p>
                        </td>
                        <td className="px-4 py-3 font-medium text-gray-900">{cert.name || '—'}</td>
                        <td className="max-w-[160px] truncate px-4 py-3 text-gray-600">{cert.institution || '—'}</td>
                        <td className="px-4 py-3 text-gray-600">{cert.course || '—'}</td>
                        <td className="px-4 py-3 font-mono text-xs text-gray-700">{cert.certificate_id || '—'}</td>
                        <td className="px-4 py-3 text-gray-500">{formatDate(cert.created_at)}</td>
                        <td className="px-4 py-3">
                          <Badge status={cert.status} suspicious={cert.is_suspicious} />
                        </td>
                        <td className="px-4 py-3">
                          <a href={cert.file_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-xs">
                            View
                          </a>
                        </td>
                        <td className="px-4 py-3">
                          {cert.status === 'pending' && (
                            <div className="flex gap-2">
                              <button
                                disabled={updating === cert.id}
                                onClick={() => updateStatus(cert.id, 'approved')}
                                className="rounded bg-green-100 px-2 py-1 text-xs font-medium text-green-700 hover:bg-green-200 disabled:opacity-50"
                              >
                                {updating === cert.id ? '...' : 'Approve'}
                              </button>
                              <button
                                disabled={updating === cert.id}
                                onClick={() => updateStatus(cert.id, 'rejected')}
                                className="rounded bg-red-100 px-2 py-1 text-xs font-medium text-red-700 hover:bg-red-200 disabled:opacity-50"
                              >
                                Reject
                              </button>
                            </div>
                          )}
                          {cert.status !== 'pending' && <span className="text-xs text-gray-400 capitalize">{cert.status}</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Fraud alerts */}
          {certs.some((c) => c.is_suspicious) && (
            <div className="card border-orange-200 p-6">
              <h3 className="font-semibold text-orange-800">Fraud Alerts</h3>
              <div className="mt-3 space-y-3">
                {certs.filter((c) => c.is_suspicious).map((cert) => (
                  <div key={cert.id} className="rounded-lg bg-orange-50 p-3">
                    <p className="text-sm font-medium text-gray-900">{cert.name || 'Unnamed'} — {cert.institution || 'Unknown Institution'}</p>
                    <ul className="mt-1">
                      {(cert.fraud_flags || []).map((f, i) => (
                        <li key={i} className="text-xs text-orange-700">• {f}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === 'logs' && (
        <div className="card overflow-hidden">
          {loading ? (
            <div className="flex justify-center py-16"><Spinner size="lg" /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
                    <th className="px-4 py-3">Certificate</th>
                    <th className="px-4 py-3">Owner</th>
                    <th className="px-4 py-3">Result</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3">IP Address</th>
                    <th className="px-4 py-3">Checked At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {logs.length === 0 && (
                    <tr><td colSpan={6} className="py-12 text-center text-gray-500">No verification logs yet</td></tr>
                  )}
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono text-xs">{log.certificate?.certificate_id || log.certificate_id?.slice(0, 8) + '...'}</td>
                      <td className="px-4 py-3 text-xs">
                        <p className="font-medium">{log.certificate?.user?.name || '—'}</p>
                        <p className="text-gray-400">{log.certificate?.user?.email || ''}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge-${log.result}`}>{log.result}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-600 capitalize">{log.method?.replace('_', ' ')}</td>
                      <td className="px-4 py-3 font-mono text-xs text-gray-500">{log.ip_address || '—'}</td>
                      <td className="px-4 py-3 text-gray-500">{formatDate(log.checked_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
