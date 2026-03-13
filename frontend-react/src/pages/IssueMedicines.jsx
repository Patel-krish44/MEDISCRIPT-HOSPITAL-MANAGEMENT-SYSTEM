import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import toast from 'react-hot-toast';

const IssueMedicines = () => {
    const { prescriptionId } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [prescription, setPrescription] = useState(null);
    const [medicines, setMedicines] = useState([]);
    const [medicineCatalogue, setMedicineCatalogue] = useState([]);  // from DB
    const [paymentMethod, setPaymentMethod] = useState('Cash');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPrescriptionDetails();
        fetchMedicineCatalogue();
    }, [prescriptionId]);

    // Fetch medicine catalogue for auto-pricing
    const fetchMedicineCatalogue = async () => {
        try {
            const res = await API.get('/getMedicines');
            if (res.data.success) setMedicineCatalogue(res.data.medicines || []);
        } catch (err) {
            console.error('Could not load medicine catalogue', err);
        }
    };

    // Calculate units per day based on dosage schedule
    const calculateUnitsPerDay = (medicine) => {
        let units = 0;
        if (medicine.morning) units++;
        if (medicine.afternoon) units++;
        if (medicine.night) units++;
        return units;
    };

    // Calculate total units
    const calculateTotalUnits = (medicine) => {
        const unitsPerDay = calculateUnitsPerDay(medicine);
        const duration = parseInt(medicine.duration) || 0;
        return unitsPerDay * duration;
    };

    // Calculate required packets (10 units per packet)
    // If remaining units < 5, don't add extra packet
    // If remaining units >= 5, add one more packet
    const calculateRequiredPackets = (totalUnits) => {
        const fullPackets = Math.floor(totalUnits / 10);
        const remainingUnits = totalUnits % 10;

        if (remainingUnits >= 5) {
            return fullPackets + 1;
        }
        return fullPackets;
    };

    const fetchPrescriptionDetails = async () => {
        try {
            const res = await API.get('/getAllPrescriptions');
            if (res.data.success) {
                const found = res.data.prescriptions.find(p => p.id === parseInt(prescriptionId));
                if (found) {
                    setPrescription(found);
                    if (found.structured_prescription) {
                        const parsed = JSON.parse(found.structured_prescription);
                        // Fetch catalogue here too (in case catalogue loads after this)
                        let catalogue = [];
                        try {
                            const catRes = await API.get('/getMedicines');
                            if (catRes.data.success) catalogue = catRes.data.medicines || [];
                        } catch (_) { }

                        setMedicines(parsed.map(m => {
                            const unitsPerDay = calculateUnitsPerDay(m);
                            const totalUnits = calculateTotalUnits(m);
                            const requiredPackets = calculateRequiredPackets(totalUnits);
                            // Look up price in catalogue (case-insensitive match)
                            const match = catalogue.find(
                                c => c.name.toLowerCase() === (m.name || '').toLowerCase()
                            );
                            const pricePerPacket = match ? parseFloat(match.price_per_packet) : 0;
                            return {
                                ...m,
                                unitsPerDay,
                                totalUnits,
                                requiredPackets,
                                pricePerPacket,
                                total: pricePerPacket * requiredPackets,
                                autoFilled: !!match   // track whether price was auto-filled
                            };
                        }));
                    }
                }
            }
        } catch (err) {
            console.error("Failed to load prescription", err);
        } finally {
            setLoading(false);
        }
    };

    const handlePriceChange = (index, value) => {
        const updated = [...medicines];
        const price = parseFloat(value) || 0;
        updated[index].pricePerPacket = price;
        updated[index].total = price * updated[index].requiredPackets;
        updated[index].autoFilled = false;  // clear auto badge once manually changed
        setMedicines(updated);
    };

    const handleDurationChange = (index, newDuration) => {
        if (newDuration < 1) return; // Minimum 1 day
        const updated = [...medicines];
        updated[index].duration = newDuration;
        updated[index].totalUnits = updated[index].unitsPerDay * newDuration;
        updated[index].requiredPackets = calculateRequiredPackets(updated[index].totalUnits);
        updated[index].total = updated[index].pricePerPacket * updated[index].requiredPackets;
        setMedicines(updated);
    };

    const grandTotal = medicines.reduce((sum, m) => sum + m.total, 0);

    const generateBill = async () => {
        if (grandTotal === 0) {
            toast.error('Please enter prices for all medicines');
            return;
        }

        const loadingToast = toast.loading('Generating bill...');
        try {
            const billData = {
                prescription_id: prescription.id,
                patient_id: prescription.patient_id,
                pharmacist_id: user.id,
                items_json: medicines,
                total_amount: grandTotal,
                payment_method: paymentMethod
            };

            const res = await API.post('/generateBill', billData);
            toast.dismiss(loadingToast);
            if (res.data.success) {
                toast.success('Bill generated! PDF sent on WhatsApp automatically. 📲', { duration: 5000 });
                navigate('/billing-history');
            }
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error('Failed to generate bill');
        }
    };



    const formatDate = (isoStr) => {
        if (!isoStr) return '';
        const [year, month, day] = isoStr.split('-').map(Number);
        const date = new Date(year, month - 1, day);
        return date.toLocaleDateString("en-US", {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const formatTime = (timeStr) => {
        if (!timeStr) return '';
        return timeStr.substring(0, 5);
    };

    if (loading) return <div className="container" style={{ textAlign: 'center' }}>Loading...</div>;
    if (!prescription) return <div className="container" style={{ textAlign: 'center' }}>Prescription not found</div>;

    return (
        <>
            <div className="header" style={{ background: '#7c3aed' }}>
                <div><i className="fas fa-file-invoice-dollar"></i> Issue Medicines & Billing</div>
                <div className="header-actions">
                    <Link to="/pharmacist-prescriptions"><i className="fas fa-arrow-left"></i> Back</Link>
                </div>
            </div>

            <div className="container" style={{ maxWidth: '1100px' }}>
                <div style={{ background: 'white', padding: '30px', borderRadius: '16px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}>
                    {/* Invoice Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px', borderBottom: '2px solid #f3f4f6', paddingBottom: '20px' }}>
                        <div>
                            <h2 style={{ margin: 0, color: '#111827', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <i className="fas fa-user-circle" style={{ color: '#7c3aed' }}></i>
                                {prescription.patient_name}
                            </h2>
                            <p style={{ color: '#6b7280', margin: '5px 0', marginLeft: '34px' }}>
                                <i className="far fa-envelope"></i> {prescription.patient_email}
                            </p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <p style={{ fontWeight: 'bold', color: '#4b5563', margin: 0, fontSize: '16px' }}>
                                <i className="fas fa-user-md" style={{ color: '#7c3aed' }}></i> Dr. {prescription.doctor_name}
                            </p>
                            <p style={{ color: '#9ca3af', fontSize: '13px', margin: '5px 0' }}>
                                <i className="far fa-calendar"></i> {formatDate(prescription.appointment_date)} • <i className="far fa-clock"></i> {formatTime(prescription.appointment_time)}
                            </p>
                            <p style={{ color: '#9ca3af', fontSize: '13px', margin: '5px 0' }}>
                                Prescription #{prescription.id}
                            </p>
                        </div>
                    </div>

                    {/* Diagnosis */}
                    <div style={{ background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)', padding: '15px', borderRadius: '12px', marginBottom: '25px', border: '1px solid #fbbf24' }}>
                        <div style={{ fontSize: '11px', fontWeight: '800', color: '#92400e', textTransform: 'uppercase', marginBottom: '6px' }}>
                            <i className="fas fa-stethoscope"></i> Diagnosis
                        </div>
                        <div style={{ fontWeight: '600', color: '#78350f', fontSize: '15px' }}>{prescription.diagnosis}</div>
                    </div>

                    {/* Info Box about Packet Calculation */}
                    <div style={{
                        background: '#eff6ff',
                        border: '1px solid #bfdbfe',
                        borderRadius: '8px',
                        padding: '12px 16px',
                        marginBottom: '20px',
                        fontSize: '13px',
                        color: '#1e40af'
                    }}>
                        <i className="fas fa-info-circle"></i> <strong>Packet Info:</strong> Each packet contains 10 units. If remaining units ≥ 5, an additional packet is added.
                    </div>

                    {/* Medicines Table */}
                    <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '30px' }}>
                        <thead>
                            <tr style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%)', color: 'white', textAlign: 'left' }}>
                                <th style={{ padding: '15px', borderTopLeftRadius: '8px' }}>Medicine</th>
                                <th style={{ padding: '15px', textAlign: 'center' }}>Units/Day</th>
                                <th style={{ padding: '15px', textAlign: 'center' }}>Duration</th>
                                <th style={{ padding: '15px', textAlign: 'center' }}>Total Units</th>
                                <th style={{ padding: '15px', textAlign: 'center' }}>Packets Req.</th>
                                <th style={{ padding: '15px', textAlign: 'center' }}>Price/Packet (₹)</th>
                                <th style={{ padding: '15px', textAlign: 'right', borderTopRightRadius: '8px' }}>Total (₹)</th>
                            </tr>
                        </thead>
                        <tbody>
                            {medicines.map((m, idx) => (
                                <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9', background: idx % 2 === 0 ? '#fafafa' : 'white' }}>
                                    <td style={{ padding: '15px' }}>
                                        <div style={{ fontWeight: '700', color: '#1e293b', marginBottom: '6px' }}>{m.name}</div>
                                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                                            {m.morning && (
                                                <span style={{ color: '#ea580c', background: '#ffedd5', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', border: '1px solid #fed7aa', fontWeight: '600' }}>
                                                    <i className="fas fa-sun"></i> M
                                                </span>
                                            )}
                                            {m.afternoon && (
                                                <span style={{ color: '#2563eb', background: '#dbeafe', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', border: '1px solid #bfdbfe', fontWeight: '600' }}>
                                                    <i className="fas fa-cloud-sun"></i> A
                                                </span>
                                            )}
                                            {m.night && (
                                                <span style={{ color: '#7c3aed', background: '#f5f3ff', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', border: '1px solid #ddd6fe', fontWeight: '600' }}>
                                                    <i className="fas fa-moon"></i> N
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td style={{ padding: '15px', textAlign: 'center' }}>
                                        <span style={{ background: '#e0e7ff', color: '#4338ca', padding: '6px 12px', borderRadius: '20px', fontWeight: '700', fontSize: '14px' }}>
                                            {m.unitsPerDay}
                                        </span>
                                    </td>
                                    <td style={{ padding: '15px', textAlign: 'center' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                            <button
                                                onClick={() => handleDurationChange(idx, m.duration - 1)}
                                                style={{
                                                    width: '32px',
                                                    height: '32px',
                                                    borderRadius: '6px',
                                                    border: '1px solid #d1d5db',
                                                    background: 'white',
                                                    cursor: 'pointer',
                                                    fontSize: '16px',
                                                    fontWeight: 'bold',
                                                    color: '#6b7280',
                                                    transition: 'all 0.2s'
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.background = '#f3f4f6';
                                                    e.currentTarget.style.color = '#111827';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.background = 'white';
                                                    e.currentTarget.style.color = '#6b7280';
                                                }}
                                            >
                                                −
                                            </button>
                                            <span style={{
                                                minWidth: '60px',
                                                textAlign: 'center',
                                                fontWeight: '700',
                                                fontSize: '16px',
                                                color: '#111827'
                                            }}>
                                                {m.duration} Days
                                            </span>
                                            <button
                                                onClick={() => handleDurationChange(idx, m.duration + 1)}
                                                style={{
                                                    width: '32px',
                                                    height: '32px',
                                                    borderRadius: '6px',
                                                    border: '1px solid #d1d5db',
                                                    background: 'white',
                                                    cursor: 'pointer',
                                                    fontSize: '16px',
                                                    fontWeight: 'bold',
                                                    color: '#6b7280',
                                                    transition: 'all 0.2s'
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.currentTarget.style.background = '#f3f4f6';
                                                    e.currentTarget.style.color = '#111827';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.currentTarget.style.background = 'white';
                                                    e.currentTarget.style.color = '#6b7280';
                                                }}
                                            >
                                                +
                                            </button>
                                        </div>
                                    </td>
                                    <td style={{ padding: '15px', textAlign: 'center' }}>
                                        <span style={{ background: '#dcfce7', color: '#166534', padding: '6px 12px', borderRadius: '20px', fontWeight: '700', fontSize: '14px' }}>
                                            {m.totalUnits} units
                                        </span>
                                    </td>
                                    <td style={{ padding: '15px', textAlign: 'center' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                            <span style={{
                                                background: '#fef3c7',
                                                color: '#92400e',
                                                padding: '6px 12px',
                                                borderRadius: '20px',
                                                fontWeight: '700',
                                                fontSize: '16px',
                                                border: '1px solid #fbbf24'
                                            }}>
                                                {m.requiredPackets}
                                            </span>
                                            <span style={{ fontSize: '10px', color: '#6b7280' }}>
                                                ({m.requiredPackets * 10} units)
                                            </span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '15px', textAlign: 'center' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={m.pricePerPacket || ''}
                                                onChange={(e) => handlePriceChange(idx, e.target.value)}
                                                style={{
                                                    width: '100px',
                                                    padding: '8px',
                                                    borderRadius: '6px',
                                                    border: m.autoFilled ? '1.5px solid #16a34a' : '1px solid #d1d5db',
                                                    fontSize: '14px',
                                                    textAlign: 'center',
                                                    fontWeight: '600'
                                                }}
                                                placeholder="0.00"
                                            />
                                            {m.autoFilled && (
                                                <span style={{
                                                    fontSize: '10px',
                                                    color: '#16a34a',
                                                    background: '#dcfce7',
                                                    padding: '1px 7px',
                                                    borderRadius: '10px',
                                                    fontWeight: '700',
                                                    letterSpacing: '0.3px'
                                                }}>
                                                    auto
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td style={{ padding: '15px', textAlign: 'right', fontWeight: 'bold', fontSize: '16px', color: '#111827' }}>
                                        ₹{m.total.toFixed(2)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Payment and Total Section */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '40px', alignItems: 'start' }}>
                        {/* Payment Method */}
                        <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                            <h4 style={{ marginTop: 0, marginBottom: '15px', color: '#1e293b' }}>
                                <i className="fas fa-credit-card"></i> Payment Method
                            </h4>
                            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                                {['Cash', 'UPI', 'Card'].map(method => (
                                    <label key={method} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        cursor: 'pointer',
                                        background: paymentMethod === method ? '#7c3aed' : 'white',
                                        color: paymentMethod === method ? 'white' : '#4b5563',
                                        padding: '12px 20px',
                                        borderRadius: '8px',
                                        border: '2px solid ' + (paymentMethod === method ? '#7c3aed' : '#e2e8f0'),
                                        fontWeight: '600',
                                        transition: 'all 0.2s',
                                        flex: '1',
                                        justifyContent: 'center'
                                    }}>
                                        <input
                                            type="radio"
                                            name="payment"
                                            value={method}
                                            checked={paymentMethod === method}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                            style={{ display: 'none' }}
                                        />
                                        {method === 'Cash' && <i className="fas fa-money-bill-wave"></i>}
                                        {method === 'UPI' && <i className="fas fa-mobile-alt"></i>}
                                        {method === 'Card' && <i className="fas fa-credit-card"></i>}
                                        {method}
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Total Section */}
                        <div>
                            <div style={{ background: '#f8fafc', padding: '20px', borderRadius: '12px', marginBottom: '20px', border: '1px solid #e2e8f0' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', fontSize: '16px', color: '#6b7280' }}>
                                    <span>Subtotal:</span>
                                    <span style={{ fontWeight: '600' }}>₹{grandTotal.toFixed(2)}</span>
                                </div>
                                <div style={{ borderTop: '2px solid #e2e8f0', paddingTop: '15px', display: 'flex', justifyContent: 'space-between', fontSize: '24px', fontWeight: '900', color: '#111827' }}>
                                    <span>Grand Total:</span>
                                    <span style={{ color: '#16a34a' }}>₹{grandTotal.toFixed(2)}</span>
                                </div>
                            </div>
                            <button
                                onClick={generateBill}
                                className="btn btn-primary"
                                style={{
                                    width: '100%',
                                    padding: '16px',
                                    fontSize: '18px',
                                    background: 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)',
                                    borderRadius: '12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '10px',
                                    fontWeight: '700',
                                    boxShadow: '0 4px 6px -1px rgba(22, 163, 74, 0.3)',
                                    transition: 'all 0.2s'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.transform = 'scale(1.02)';
                                    e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(22, 163, 74, 0.4)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.transform = 'scale(1)';
                                    e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(22, 163, 74, 0.3)';
                                }}
                            >
                                <i className="fas fa-check-circle"></i> Complete & Generate Bill
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default IssueMedicines;
