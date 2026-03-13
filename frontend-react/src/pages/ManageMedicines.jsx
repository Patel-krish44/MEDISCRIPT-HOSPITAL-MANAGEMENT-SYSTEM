import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';
import toast from 'react-hot-toast';

const ManageMedicines = () => {
    const [medicines, setMedicines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchMedicines();
    }, []);

    const fetchMedicines = async () => {
        try {
            const res = await API.get('/getMedicines');
            if (res.data.success) {
                setMedicines(res.data.medicines);
            }
        } catch (err) {
            console.error('Failed to load medicines', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        if (!name.trim()) {
            toast.error('Please enter a medicine name');
            return;
        }
        if (price === '' || isNaN(parseFloat(price)) || parseFloat(price) < 0) {
            toast.error('Please enter a valid price');
            return;
        }

        setSaving(true);
        try {
            const res = await API.post('/addMedicine', {
                name: name.trim(),
                price_per_packet: parseFloat(price)
            });
            if (res.data.success) {
                toast.success(res.data.message || 'Medicine saved!');
                setName('');
                setPrice('');
                fetchMedicines();
            } else {
                toast.error(res.data.message || 'Failed to save medicine');
            }
        } catch (err) {
            toast.error('Server error');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id, medName) => {
        if (!window.confirm(`Delete "${medName}" from the catalogue?`)) return;
        try {
            const res = await API.delete(`/deleteMedicine/${id}`);
            if (res.data.success) {
                toast.success('Medicine deleted');
                fetchMedicines();
            } else {
                toast.error('Failed to delete medicine');
            }
        } catch (err) {
            toast.error('Server error');
        }
    };

    const filtered = medicines.filter(m =>
        m.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <>
            {/* Header */}
            <div className="header" style={{ background: '#7c3aed' }}>
                <div><i className="fas fa-capsules"></i> Manage Medicines</div>
                <div className="header-actions">
                    <Link to="/pharmacist-dashboard"><i className="fas fa-arrow-left"></i> Back</Link>
                </div>
            </div>

            <div className="container" style={{ maxWidth: '900px' }}>

                {/* Add Medicine Form */}
                <div style={{
                    background: 'white',
                    padding: '28px',
                    borderRadius: '16px',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                    marginBottom: '30px',
                    border: '1px solid #f3f4f6'
                }}>
                    <h3 style={{ margin: '0 0 20px 0', color: '#1e1b4b', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <i className="fas fa-plus-circle" style={{ color: '#7c3aed' }}></i>
                        Add / Update Medicine
                    </h3>
                    <p style={{ color: '#6b7280', fontSize: '13px', marginBottom: '20px', marginTop: '-10px' }}>
                        If the medicine name already exists, its price will be updated.
                    </p>

                    <form onSubmit={handleAdd} style={{ display: 'grid', gridTemplateColumns: '1fr 180px auto', gap: '12px', alignItems: 'end' }}>
                        <div>
                            <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '6px', fontSize: '14px' }}>
                                Medicine Name *
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. Paracetamol 500mg"
                                style={{
                                    width: '100%',
                                    padding: '11px 14px',
                                    borderRadius: '8px',
                                    border: '1px solid #d1d5db',
                                    fontSize: '14px',
                                    outline: 'none',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>
                        <div>
                            <label style={{ display: 'block', fontWeight: '600', color: '#374151', marginBottom: '6px', fontSize: '14px' }}>
                                Price / Packet (₹) *
                            </label>
                            <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                placeholder="0.00"
                                style={{
                                    width: '100%',
                                    padding: '11px 14px',
                                    borderRadius: '8px',
                                    border: '1px solid #d1d5db',
                                    fontSize: '14px',
                                    outline: 'none',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={saving}
                            style={{
                                padding: '11px 22px',
                                background: saving ? '#9ca3af' : 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                fontWeight: '700',
                                fontSize: '14px',
                                cursor: saving ? 'not-allowed' : 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                whiteSpace: 'nowrap',
                                boxShadow: saving ? 'none' : '0 4px 6px -1px rgba(124, 58, 237, 0.3)',
                                transition: 'all 0.2s'
                            }}
                        >
                            <i className={saving ? 'fas fa-spinner fa-spin' : 'fas fa-save'}></i>
                            {saving ? 'Saving...' : 'Save Medicine'}
                        </button>
                    </form>
                </div>

                {/* Medicine List */}
                <div style={{
                    background: 'white',
                    borderRadius: '16px',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                    border: '1px solid #f3f4f6',
                    overflow: 'hidden'
                }}>
                    {/* List Header */}
                    <div style={{
                        padding: '20px 24px',
                        borderBottom: '1px solid #f3f4f6',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px'
                    }}>
                        <h3 style={{ margin: 0, color: '#1e1b4b', display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <i className="fas fa-list" style={{ color: '#7c3aed' }}></i>
                            Medicine Catalogue
                            <span style={{
                                background: '#ede9fe',
                                color: '#5b21b6',
                                padding: '2px 10px',
                                borderRadius: '20px',
                                fontSize: '13px',
                                fontWeight: '700'
                            }}>
                                {medicines.length}
                            </span>
                        </h3>
                        <div style={{ position: 'relative' }}>
                            <i className="fas fa-search" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }}></i>
                            <input
                                type="text"
                                placeholder="Search medicines..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                style={{
                                    padding: '9px 12px 9px 36px',
                                    borderRadius: '8px',
                                    border: '1px solid #e5e7eb',
                                    fontSize: '14px',
                                    width: '220px',
                                    outline: 'none'
                                }}
                            />
                        </div>
                    </div>

                    {/* Info bar */}
                    <div style={{
                        background: '#eff6ff',
                        borderBottom: '1px solid #bfdbfe',
                        padding: '10px 24px',
                        fontSize: '13px',
                        color: '#1e40af'
                    }}>
                        <i className="fas fa-info-circle"></i> <strong>10 units = 1 packet.</strong> Prices set here auto-fill in billing when a prescription medicine matches.
                    </div>

                    {/* Table */}
                    {loading ? (
                        <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
                            <i className="fas fa-spinner fa-spin" style={{ fontSize: '24px', marginBottom: '10px', display: 'block' }}></i>
                            Loading medicines...
                        </div>
                    ) : filtered.length === 0 ? (
                        <div style={{ padding: '50px 20px', textAlign: 'center', color: '#9ca3af' }}>
                            <i className="fas fa-capsules" style={{ fontSize: '48px', marginBottom: '16px', display: 'block', opacity: 0.4 }}></i>
                            {searchTerm ? 'No medicines match your search.' : 'No medicines added yet. Add your first medicine above.'}
                        </div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: '#f8f7ff' }}>
                                    <th style={{ padding: '12px 24px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#5b21b6', textTransform: 'uppercase', letterSpacing: '0.5px' }}>#</th>
                                    <th style={{ padding: '12px 24px', textAlign: 'left', fontSize: '12px', fontWeight: '700', color: '#5b21b6', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Medicine Name</th>
                                    <th style={{ padding: '12px 24px', textAlign: 'center', fontSize: '12px', fontWeight: '700', color: '#5b21b6', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Price / Packet</th>
                                    <th style={{ padding: '12px 24px', textAlign: 'center', fontSize: '12px', fontWeight: '700', color: '#5b21b6', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((m, idx) => (
                                    <tr
                                        key={m.id}
                                        style={{
                                            borderTop: '1px solid #f3f4f6',
                                            transition: 'background 0.15s'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = '#faf5ff'}
                                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                    >
                                        <td style={{ padding: '14px 24px', color: '#9ca3af', fontSize: '13px' }}>{idx + 1}</td>
                                        <td style={{ padding: '14px 24px' }}>
                                            <div style={{ fontWeight: '600', color: '#1e293b', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <i className="fas fa-pills" style={{ color: '#7c3aed', fontSize: '12px' }}></i>
                                                {m.name}
                                            </div>
                                        </td>
                                        <td style={{ padding: '14px 24px', textAlign: 'center' }}>
                                            <span style={{
                                                background: '#dcfce7',
                                                color: '#166534',
                                                padding: '5px 14px',
                                                borderRadius: '20px',
                                                fontWeight: '700',
                                                fontSize: '14px'
                                            }}>
                                                ₹{parseFloat(m.price_per_packet).toFixed(2)}
                                            </span>
                                        </td>
                                        <td style={{ padding: '14px 24px', textAlign: 'center' }}>
                                            <button
                                                onClick={() => handleDelete(m.id, m.name)}
                                                title="Delete medicine"
                                                style={{
                                                    background: '#fef2f2',
                                                    border: '1px solid #fecaca',
                                                    color: '#dc2626',
                                                    padding: '7px 14px',
                                                    borderRadius: '6px',
                                                    cursor: 'pointer',
                                                    fontWeight: '600',
                                                    fontSize: '13px',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '6px',
                                                    transition: 'all 0.15s'
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.background = '#dc2626';
                                                    e.currentTarget.style.color = 'white';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.background = '#fef2f2';
                                                    e.currentTarget.style.color = '#dc2626';
                                                }}
                                            >
                                                <i className="fas fa-trash-alt"></i> Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </>
    );
};

export default ManageMedicines;
