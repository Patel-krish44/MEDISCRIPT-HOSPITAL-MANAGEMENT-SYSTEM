import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import toast from 'react-hot-toast';
import LoadingSkeleton from '../components/LoadingSkeleton';

const MyReports = () => {
    const { user } = useAuth();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [reportName, setReportName] = useState('');

    useEffect(() => {
        loadReports();
    }, []);

    const loadReports = async () => {
        try {
            const res = await API.post('/getPatientReports', { user_id: user.id });
            if (res.data.success) {
                setReports(res.data.reports);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        const fileInput = document.getElementById('reportFile');
        const file = fileInput.files[0];

        if (!file || !reportName) {
            toast.error('Please select a file and enter a report name');
            return;
        }

        const formData = new FormData();
        formData.append('report', file);
        formData.append('patient_id', user.id);
        formData.append('report_name', reportName);

        setUploading(true);
        const loadingToast = toast.loading('Uploading report...');
        try {
            const res = await API.post('/uploadReport', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            toast.dismiss(loadingToast);
            if (res.data.success) {
                toast.success('Report uploaded successfully');
                setReportName('');
                fileInput.value = '';
                loadReports();
            } else {
                toast.error('Upload failed');
            }
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error('Upload error');
        } finally {
            setUploading(false);
        }
    };

    return (
        <>
            <div className="header">
                <div><i className="fas fa-file-medical-alt"></i> Medical Reports</div>
                <div className="header-actions">
                    <Link to="/patient-dashboard"><i className="fas fa-arrow-left"></i> Back</Link>
                </div>
            </div>

            <div className="container" style={{ maxWidth: '1000px' }}>

                {/* Upload Section */}
                <div style={{
                    background: 'white',
                    padding: '25px',
                    borderRadius: '12px',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                    marginBottom: '30px'
                }}>
                    <h3 style={{ marginBottom: '15px' }}>Upload New Report</h3>
                    <form onSubmit={handleUpload} style={{ display: 'flex', gap: '15px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: '200px' }}>
                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Report Name</label>
                            <input
                                value={reportName}
                                onChange={e => setReportName(e.target.value)}
                                placeholder="e.g. Blood Test, X-Ray"
                                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #d1d5db' }}
                            />
                        </div>
                        <div style={{ flex: 1, minWidth: '200px' }}>
                            <label style={{ display: 'block', marginBottom: '5px', fontWeight: '500' }}>Select File (PDF/Image)</label>
                            <input
                                type="file"
                                id="reportFile"
                                accept=".pdf,.png,.jpg,.jpeg"
                                style={{ width: '100%', padding: '8px', border: '1px solid #d1d5db', borderRadius: '8px' }}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={uploading}
                            className="btn btn-primary"
                            style={{ height: '42px', minWidth: '120px' }}
                        >
                            {uploading ? 'Uploading...' : 'Upload Report'}
                        </button>
                    </form>
                </div>

                {/* Reports List */}
                <h3>My Reports</h3>
                <br />
                {loading ? <LoadingSkeleton type="card" count={3} /> : (
                    reports.length === 0 ? (
                        <p style={{ color: '#6b7280' }}>No reports uploaded yet.</p>
                    ) : (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                            {reports.map(r => (
                                <div key={r.id} style={{
                                    background: 'white',
                                    padding: '20px',
                                    borderRadius: '12px',
                                    border: '1px solid #e5e7eb',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                                }}>
                                    <div style={{ fontSize: '18px', fontWeight: '600', marginBottom: '10px' }}>
                                        {r.report_name}
                                    </div>
                                    <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '15px' }}>
                                        Uploaded: {new Date(r.uploaded_at).toLocaleDateString()}
                                    </div>
                                    <a
                                        href={`http://localhost:5000/uploads/${r.report_file}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{
                                            display: 'block',
                                            textAlign: 'center',
                                            background: '#f3f4f6',
                                            color: '#374151',
                                            padding: '8px',
                                            borderRadius: '6px',
                                            textDecoration: 'none',
                                            fontWeight: '500'
                                        }}
                                    >
                                        <i className="fas fa-download"></i> View File
                                    </a>
                                </div>
                            ))}
                        </div>
                    )
                )}
            </div>
        </>
    );
};

export default MyReports;
