import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';
import toast from 'react-hot-toast';

// Change Password Component
const ChangePasswordForm = ({ userId }) => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPasswords, setShowPasswords] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleChangePassword = async (e) => {
        e.preventDefault();

        // Validation
        if (!currentPassword || !newPassword || !confirmPassword) {
            toast.error('Please fill in all password fields');
            return;
        }

        if (newPassword.length < 6) {
            toast.error('New password must be at least 6 characters long');
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error('New passwords do not match');
            return;
        }

        if (currentPassword === newPassword) {
            toast.error('New password must be different from current password');
            return;
        }

        setLoading(true);
        const loadingToast = toast.loading('Changing password...');
        try {
            const res = await API.post('/changePassword', {
                user_id: userId,
                current_password: currentPassword,
                new_password: newPassword
            });

            toast.dismiss(loadingToast);
            if (res.data.success) {
                toast.success('Password changed successfully!');
                setCurrentPassword('');
                setNewPassword('');
                setConfirmPassword('');
            } else {
                toast.error(res.data.message || 'Failed to change password');
            }
        } catch (err) {
            console.error(err);
            toast.dismiss(loadingToast);
            toast.error('Error changing password');
        } finally {
            setLoading(false);
        }
    };

    const inputStyle = {
        padding: '12px',
        borderRadius: '8px',
        border: '1px solid #e5e7eb',
        fontSize: '14px',
        background: '#f9fafb',
        width: '100%'
    };

    return (
        <form onSubmit={handleChangePassword}>
            <div style={{ display: 'grid', gap: '18px' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                        Current Password
                    </label>
                    <input
                        type={showPasswords ? 'text' : 'password'}
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        style={inputStyle}
                        placeholder="Enter your current password"
                        required
                    />
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                        New Password
                    </label>
                    <input
                        type={showPasswords ? 'text' : 'password'}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        style={inputStyle}
                        placeholder="Enter new password (min 6 characters)"
                        required
                    />
                    {newPassword && (
                        <div style={{ marginTop: '8px', fontSize: '12px' }}>
                            <span style={{ color: newPassword.length >= 6 ? '#10b981' : '#ef4444' }}>
                                {newPassword.length >= 6 ? '✓ Strong password' : '⚠ Password too short'}
                            </span>
                        </div>
                    )}
                </div>

                <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', fontSize: '14px' }}>
                        Confirm New Password
                    </label>
                    <input
                        type={showPasswords ? 'text' : 'password'}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        style={inputStyle}
                        placeholder="Re-enter new password"
                        required
                    />
                    {confirmPassword && (
                        <div style={{ marginTop: '8px', fontSize: '12px' }}>
                            <span style={{ color: newPassword === confirmPassword ? '#10b981' : '#ef4444' }}>
                                {newPassword === confirmPassword ? '✓ Passwords match' : '✗ Passwords do not match'}
                            </span>
                        </div>
                    )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <input
                        type="checkbox"
                        id="showPasswords"
                        checked={showPasswords}
                        onChange={(e) => setShowPasswords(e.target.checked)}
                        style={{ cursor: 'pointer' }}
                    />
                    <label htmlFor="showPasswords" style={{ fontSize: '14px', cursor: 'pointer' }}>
                        Show passwords
                    </label>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: '10px' }}
                >
                    {loading ? 'Changing Password...' : '🔒 Change Password'}
                </button>
            </div>
        </form>
    );
};

const Profile = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const userId = user?.id || localStorage.getItem('user_id');
    const role = user?.role || localStorage.getItem('role');

    // Basic Info
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [dob, setDob] = useState('');
    const [phone, setPhone] = useState('');
    // Address Fields (structured)
    const [houseNo, setHouseNo] = useState('');
    const [street, setStreet] = useState('');
    const [city, setCity] = useState('');
    const [state, setState] = useState('');
    const [pincode, setPincode] = useState('');
    const [profileImage, setProfileImage] = useState('https://cdn-icons-png.flaticon.com/512/149/149071.png');
    const [showImageViewer, setShowImageViewer] = useState(false);

    // Doctor Fields
    const [qualification, setQualification] = useState('');
    const [specialization, setSpecialization] = useState('');
    const [experience, setExperience] = useState('');
    const [licenseNumber, setLicenseNumber] = useState('');
    const [certificates, setCertificates] = useState('');
    const [consultationStart, setConsultationStart] = useState('');
    const [consultationEnd, setConsultationEnd] = useState('');
    const [consultationFee, setConsultationFee] = useState('');

    // Patient Fields
    const [bloodGroup, setBloodGroup] = useState('');
    const [emergencyContact, setEmergencyContact] = useState('');
    const [allergies, setAllergies] = useState('');
    const [medicalConditions, setMedicalConditions] = useState('');
    const [insuranceCompany, setInsuranceCompany] = useState('');
    const [insuranceAmount, setInsuranceAmount] = useState('');

    useEffect(() => {
        if (!userId) {
            navigate('/login');
            return;
        }
        loadBasicInfo();
        loadProfile();
        if (role === 'Doctor') loadDoctorDetails();
        if (role === 'Patient') loadPatientDetails();
    }, []);

    const loadBasicInfo = async () => {
        try {
            const res = await API.post('/getUserBasic', { user_id: userId });
            if (res.data.success) {
                setName(res.data.user.name);
                setEmail(res.data.user.email);
            }
        } catch (err) {
            console.error('Failed to load basic info', err);
        }
    };

    const loadProfile = async () => {
        try {
            const res = await API.post('/getProfile', { user_id: userId });
            if (res.data.profile) {
                const p = res.data.profile;
                setDob(p.dob ? new Date(p.dob).toISOString().split('T')[0] : '');
                setPhone(p.phone || '');

                // Parse address from JSON or old format
                if (p.address) {
                    try {
                        const addr = JSON.parse(p.address);
                        setHouseNo(addr.houseNo || '');
                        setStreet(addr.street || '');
                        setCity(addr.city || '');
                        setState(addr.state || '');
                        setPincode(addr.pincode || '');
                    } catch {
                        // Old format - single string
                        setStreet(p.address);
                    }
                }
                if (p.profile_image) {
                    setProfileImage(`http://localhost:5000/uploads/${p.profile_image}`);
                }
            }
        } catch (err) {
            console.error('Failed to load profile', err);
        }
    };

    const loadDoctorDetails = async () => {
        try {
            const res = await API.post('/getDoctorDetails', { user_id: userId });
            if (res.data.details) {
                const d = res.data.details;
                setQualification(d.qualification || '');
                setSpecialization(d.specialization || '');
                setExperience(d.experience || '');
                setLicenseNumber(d.license_number || '');
                setCertificates(d.certificates || '');
                setConsultationStart(d.consultation_start || '');
                setConsultationEnd(d.consultation_end || '');
                setConsultationFee(d.consultation_fee || '');
            }
        } catch (err) {
            console.error('Failed to load doctor details', err);
        }
    };

    const loadPatientDetails = async () => {
        try {
            const res = await API.post('/getPatientDetails', { user_id: userId });
            if (res.data.details) {
                const d = res.data.details;
                setBloodGroup(d.blood_group || '');
                setEmergencyContact(d.emergency_contact || '');
                setAllergies(d.allergies || '');
                setMedicalConditions(d.medical_conditions || '');
                setInsuranceCompany(d.insurance_company || '');
                setInsuranceAmount(d.insurance_amount || '');
            }
        } catch (err) {
            console.error('Failed to load patient details', err);
        }
    };

    const saveProfile = async () => {
        const loadingToast = toast.loading('Saving profile...');
        try {
            // Create structured address JSON
            const addressData = JSON.stringify({
                houseNo: houseNo || '',
                street: street || '',
                city: city || '',
                state: state || '',
                pincode: pincode || ''
            });

            const res = await API.post('/saveProfile', {
                user_id: userId,
                dob: dob || null,
                phone: phone || null,
                address: addressData || null
            });
            toast.dismiss(loadingToast);
            if (res.data.success) {
                toast.success('Profile updated successfully!');
            } else {
                toast.error('Failed to save profile');
            }
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error('Failed to save profile');
        }
    };

    const saveDoctorDetails = async () => {
        const loadingToast = toast.loading('Saving doctor details...');
        try {
            const res = await API.post('/saveDoctorDetails', {
                user_id: userId,
                qualification,
                specialization,
                experience,
                license_number: licenseNumber,
                certificates,
                consultation_start: consultationStart,
                consultation_end: consultationEnd,
                consultation_fee: consultationFee
            });
            toast.dismiss(loadingToast);
            if (res.data.success) {
                toast.success('Doctor details saved successfully!');
            } else {
                toast.error('Failed to save doctor details');
            }
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error('Failed to save doctor details');
        }
    };

    const savePatientDetails = async () => {
        const loadingToast = toast.loading('Saving patient details...');
        try {
            const res = await API.post('/savePatientDetails', {
                user_id: userId,
                blood_group: bloodGroup,
                medical_conditions: medicalConditions,
                allergies,
                emergency_contact: emergencyContact,
                insurance_company: insuranceCompany,
                insurance_amount: insuranceAmount
            });
            toast.dismiss(loadingToast);
            if (res.data.success) {
                toast.success('Patient details saved successfully!');
            } else {
                toast.error('Failed to save patient details');
            }
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error('Failed to save patient details');
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('image', file);
        formData.append('user_id', userId);

        const loadingToast = toast.loading('Uploading profile photo...');
        try {
            const res = await API.post('/uploadProfileImage', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.dismiss(loadingToast);
            if (res.data.success) {
                setProfileImage(`http://localhost:5000/uploads/${res.data.image}`);
                toast.success('Profile photo updated successfully!');
            }
        } catch (err) {
            toast.dismiss(loadingToast);
            toast.error('Upload failed');
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const inputStyle = {
        padding: '14px 16px',
        borderRadius: '10px',
        border: '2px solid #e5e7eb',
        fontSize: '14px',
        background: '#ffffff',
        transition: 'all 0.3s ease',
        fontFamily: 'inherit'
    };

    const cardStyle = {
        background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
        padding: '30px',
        borderRadius: '16px',
        boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
        marginTop: '25px',
        border: '1px solid rgba(255,255,255,0.8)',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease'
    };

    return (
        <>
            <div className="header">
                <div><i className="fas fa-user"></i> My Profile</div>
                <div className="header-actions">
                    <a href="#" onClick={(e) => {
                        e.preventDefault();
                        if (role === 'Patient') navigate('/patient-dashboard');
                        else if (role === 'Doctor') navigate('/doctor-dashboard');
                        else if (role === 'Receptionist') navigate('/receptionist-dashboard');
                        else if (role === 'Pharmacist') navigate('/pharmacist-dashboard');
                        else navigate(-1);
                    }}><i className="fas fa-arrow-left"></i> Back</a>
                    <a href="#" onClick={handleLogout}><i className="fas fa-sign-out-alt"></i> Logout</a>
                </div>
            </div>

            <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '0 20px' }}>
                {/* Profile Picture Section - Enhanced */}
                <div style={{
                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    padding: '40px',
                    borderRadius: '20px',
                    textAlign: 'center',
                    boxShadow: '0 20px 60px rgba(102, 126, 234, 0.3)',
                    marginBottom: '30px',
                    position: 'relative',
                    overflow: 'hidden'
                }}>
                    {/* Decorative circles */}
                    <div style={{
                        position: 'absolute',
                        top: '-50px',
                        right: '-50px',
                        width: '200px',
                        height: '200px',
                        borderRadius: '50%',
                        background: 'rgba(255,255,255,0.1)',
                        pointerEvents: 'none'
                    }} />
                    <div style={{
                        position: 'absolute',
                        bottom: '-30px',
                        left: '-30px',
                        width: '150px',
                        height: '150px',
                        borderRadius: '50%',
                        background: 'rgba(255,255,255,0.1)',
                        pointerEvents: 'none'
                    }} />

                    <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <img
                            src={profileImage}
                            alt="Profile"
                            onClick={() => setShowImageViewer(true)}
                            style={{
                                width: '150px',
                                height: '150px',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                border: '6px solid rgba(255,255,255,0.9)',
                                background: '#ffffff',
                                boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
                                marginBottom: '12px',
                                cursor: 'pointer',
                                transition: 'transform 0.3s ease'
                            }}
                            onMouseEnter={(e) => e.target.style.transform = 'scale(1.05)'}
                            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
                        />
                        <input type="file" id="profileInput" hidden onChange={handleImageUpload} accept="image/*" />
                        <button
                            onClick={() => document.getElementById('profileInput').click()}
                            style={{
                                padding: '6px 16px',
                                background: 'rgba(255,255,255,0.95)',
                                border: 'none',
                                color: '#667eea',
                                borderRadius: '20px',
                                cursor: 'pointer',
                                fontWeight: '600',
                                fontSize: '12px',
                                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                                transition: 'all 0.3s ease',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                marginBottom: '20px'
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.transform = 'translateY(-2px)';
                                e.target.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.transform = 'translateY(0)';
                                e.target.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
                            }}
                        >
                            <i className="fas fa-camera" style={{ fontSize: '11px' }} />
                            Change Photo
                        </button>

                        <h2 style={{
                            marginTop: '20px',
                            color: 'white',
                            fontSize: '32px',
                            fontWeight: '700',
                            textShadow: '0 2px 10px rgba(0,0,0,0.1)'
                        }}>{name}</h2>
                        <p style={{
                            color: 'rgba(255,255,255,0.9)',
                            fontSize: '16px',
                            marginTop: '8px',
                            fontWeight: '500'
                        }}>
                            <i className="fas fa-user-shield" style={{ marginRight: '8px' }} />
                            {role}
                        </p>
                    </div>
                </div>

                {/* Basic Information Card */}
                <div style={cardStyle}>
                    <h3 style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        fontSize: '22px',
                        color: '#1f2937',
                        marginBottom: '8px'
                    }}>
                        <i className="fas fa-user-circle" style={{ color: '#667eea' }} />
                        Basic Information
                    </h3>
                    <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '24px' }}>
                        Your personal details and contact information
                    </p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                        <input value={name} disabled style={inputStyle} placeholder="Name" />
                        <input value={email} disabled style={inputStyle} placeholder="Email" />
                        <input type="date" value={dob} onChange={(e) => setDob(e.target.value)} style={inputStyle} />
                        <input value={phone} onChange={(e) => setPhone(e.target.value)} style={inputStyle} placeholder="Mobile Number" />
                    </div>

                    {/* Address Section */}
                    <div style={{ marginTop: '20px' }}>
                        <h4 style={{ marginBottom: '12px', color: '#374151' }}>📍 Address</h4>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                            <input
                                value={houseNo}
                                onChange={(e) => setHouseNo(e.target.value)}
                                style={inputStyle}
                                placeholder="House/Flat No."
                            />
                            <input
                                value={street}
                                onChange={(e) => setStreet(e.target.value)}
                                style={inputStyle}
                                placeholder="Street/Area"
                            />
                            <input
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                                style={inputStyle}
                                placeholder="City"
                            />
                            <input
                                value={state}
                                onChange={(e) => setState(e.target.value)}
                                style={inputStyle}
                                placeholder="State"
                            />
                            <input
                                value={pincode}
                                onChange={(e) => setPincode(e.target.value)}
                                style={inputStyle}
                                placeholder="Pincode"
                                maxLength="6"
                            />
                        </div>
                    </div>

                    <button onClick={saveProfile} className="btn btn-primary" style={{ marginTop: '18px', width: '100%' }}>
                        Save Changes
                    </button>
                </div>

                {/* Change Password Section */}
                <div style={cardStyle}>
                    <h3 style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        fontSize: '22px',
                        color: '#1f2937',
                        marginBottom: '8px'
                    }}>
                        <i className="fas fa-lock" style={{ color: '#f59e0b' }} />
                        Change Password
                    </h3>
                    <p style={{ color: '#6b7280', fontSize: '14px', marginTop: '5px' }}>
                        Update your account password. Make sure to use a strong password.
                    </p>
                    <br />
                    <ChangePasswordForm userId={userId} />
                </div>

                {/* Doctor Section */}
                {role === 'Doctor' && (
                    <div style={cardStyle}>
                        <h3 style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            fontSize: '22px',
                            color: '#1f2937',
                            marginBottom: '8px'
                        }}>
                            <i className="fas fa-user-md" style={{ color: '#10b981' }} />
                            Professional Details
                        </h3>
                        <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '24px' }}>
                            Your medical qualifications and practice information
                        </p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                            {/* Qualification Dropdown */}
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '600', color: '#374151' }}>
                                    Qualification *
                                </label>
                                <select
                                    value={qualification}
                                    onChange={(e) => setQualification(e.target.value)}
                                    style={inputStyle}
                                >
                                    <option value="">Select Qualification</option>
                                    <option value="MBBS">MBBS</option>
                                    <option value="MBBS, MD">MBBS, MD</option>
                                    <option value="MBBS, MS">MBBS, MS</option>
                                    <option value="BDS">BDS (Dental)</option>
                                    <option value="BAMS">BAMS (Ayurveda)</option>
                                    <option value="BHMS">BHMS (Homeopathy)</option>
                                    <option value="BUMS">BUMS (Unani)</option>
                                    <option value="BPT">BPT (Physiotherapy)</option>
                                    <option value="DNB">DNB</option>
                                    <option value="DM">DM (Super Specialty)</option>
                                    <option value="MCh">MCh (Super Specialty)</option>
                                </select>
                            </div>

                            {/* Specialization Dropdown */}
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '600', color: '#374151' }}>
                                    Specialization *
                                </label>
                                <select
                                    value={specialization}
                                    onChange={(e) => setSpecialization(e.target.value)}
                                    style={inputStyle}
                                >
                                    <option value="">Select Specialization</option>
                                    <option value="General Physician">General Physician</option>
                                    <option value="Cardiologist">Cardiologist (Heart)</option>
                                    <option value="Dermatologist">Dermatologist (Skin)</option>
                                    <option value="Neurologist">Neurologist (Brain & Nerves)</option>
                                    <option value="Orthopedic">Orthopedic (Bones & Joints)</option>
                                    <option value="Pediatrician">Pediatrician (Children)</option>
                                    <option value="Gynecologist">Gynecologist (Women's Health)</option>
                                    <option value="Psychiatrist">Psychiatrist (Mental Health)</option>
                                    <option value="ENT Specialist">ENT Specialist (Ear, Nose, Throat)</option>
                                    <option value="Ophthalmologist">Ophthalmologist (Eye)</option>
                                    <option value="Dentist">Dentist (Dental)</option>
                                    <option value="Gastroenterologist">Gastroenterologist (Digestive System)</option>
                                    <option value="Urologist">Urologist (Urinary System)</option>
                                    <option value="Pulmonologist">Pulmonologist (Lungs)</option>
                                    <option value="Endocrinologist">Endocrinologist (Hormones & Diabetes)</option>
                                    <option value="Nephrologist">Nephrologist (Kidney)</option>
                                    <option value="Oncologist">Oncologist (Cancer)</option>
                                    <option value="Radiologist">Radiologist (Imaging)</option>
                                    <option value="Anesthesiologist">Anesthesiologist</option>
                                    <option value="Surgeon">General Surgeon</option>
                                </select>
                            </div>

                            {/* Experience Dropdown */}
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '600', color: '#374151' }}>
                                    Years of Experience *
                                </label>
                                <select
                                    value={experience}
                                    onChange={(e) => setExperience(e.target.value)}
                                    style={inputStyle}
                                >
                                    <option value="">Select Experience</option>
                                    <option value="<1 year">&lt;1 year</option>
                                    <option value="1-2 years">1-2 years</option>
                                    <option value="2-5 years">2-5 years</option>
                                    <option value="5-7 years">5-7 years</option>
                                    <option value="7-10 years">7-10 years</option>
                                    <option value=">10 years">&gt;10 years</option>
                                </select>
                            </div>

                            {/* License Number */}
                            <div>
                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '600', color: '#374151' }}>
                                    Medical License Number
                                </label>
                                <input
                                    value={licenseNumber}
                                    onChange={(e) => setLicenseNumber(e.target.value)}
                                    style={inputStyle}
                                    placeholder="Enter license number"
                                />
                            </div>

                            {/* Certificates */}
                            <div style={{ gridColumn: 'span 2' }}>
                                <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '600', color: '#374151' }}>
                                    Certificates / Achievements
                                </label>
                                <input
                                    value={certificates}
                                    onChange={(e) => setCertificates(e.target.value)}
                                    style={inputStyle}
                                    placeholder="e.g., Fellowship in Cardiology, Award for Excellence"
                                />
                            </div>
                        </div>

                        {/* Appointment Timing Section */}
                        <div style={{ marginTop: '25px' }}>
                            <h4 style={{ marginBottom: '12px', color: '#374151' }}>🕐 Appointment Availability</h4>
                            <p style={{ fontSize: '13px', color: '#6b7280', marginBottom: '15px' }}>
                                Set your daily consultation hours. Patients can book appointments within this time range.
                            </p>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '600', color: '#374151' }}>
                                        Start Time
                                    </label>
                                    <input
                                        type="time"
                                        value={consultationStart}
                                        onChange={(e) => setConsultationStart(e.target.value)}
                                        style={inputStyle}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '600', color: '#374151' }}>
                                        End Time
                                    </label>
                                    <input
                                        type="time"
                                        value={consultationEnd}
                                        onChange={(e) => setConsultationEnd(e.target.value)}
                                        style={inputStyle}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Consultation Fee */}
                        <div style={{ marginTop: '20px' }}>
                            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '600', color: '#374151' }}>
                                Consultation Fee (₹)
                            </label>
                            <input
                                type="number"
                                value={consultationFee}
                                onChange={(e) => setConsultationFee(e.target.value)}
                                style={{ ...inputStyle, width: '50%' }}
                                placeholder="Enter fee amount"
                            />
                        </div>

                        <button onClick={saveDoctorDetails} className="btn btn-primary" style={{ marginTop: '18px', width: '100%' }}>
                            Save Doctor Details
                        </button>
                    </div>
                )}

                {/* Patient Section */}
                {role === 'Patient' && (
                    <div style={cardStyle}>
                        <h3 style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            fontSize: '22px',
                            color: '#1f2937',
                            marginBottom: '8px'
                        }}>
                            <i className="fas fa-heartbeat" style={{ color: '#ef4444' }} />
                            Medical Details
                        </h3>
                        <p style={{ color: '#6b7280', fontSize: '14px', marginBottom: '24px' }}>
                            Your health information and medical history
                        </p>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                            <input value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} style={inputStyle} placeholder="Blood Group (A+, O-, etc)" />
                            <input value={emergencyContact} onChange={(e) => setEmergencyContact(e.target.value)} style={inputStyle} placeholder="Emergency Contact Number" />
                            <input value={allergies} onChange={(e) => setAllergies(e.target.value)} style={inputStyle} placeholder="Allergies (if any)" />
                            <input value={medicalConditions} onChange={(e) => setMedicalConditions(e.target.value)} style={inputStyle} placeholder="Medical Conditions" />
                        </div>
                        <button onClick={savePatientDetails} className="btn btn-primary" style={{ marginTop: '18px', width: '100%', marginBottom: '20px' }}>
                            Save Medical Details
                        </button>

                        {/* Medical Insurance Part */}
                        <hr style={{ margin: '20px 0', border: '0', borderTop: '1px solid #eee' }} />
                        <h3 style={{ marginTop: '20px' }}>Medical Insurance</h3>
                        <br />
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '18px' }}>
                            <input
                                value={insuranceCompany}
                                onChange={(e) => setInsuranceCompany(e.target.value)}
                                style={inputStyle}
                                placeholder="Insurance Company Name"
                            />
                            <input
                                type="number"
                                value={insuranceAmount}
                                onChange={(e) => setInsuranceAmount(e.target.value)}
                                style={inputStyle}
                                placeholder="Insurance Amount (₹)"
                            />
                        </div>
                        <button onClick={savePatientDetails} className="btn btn-primary" style={{ marginTop: '18px', width: '100%' }}>
                            Save Insurance Details
                        </button>
                    </div>
                )}
            </div>

            {/* Instagram-style Image Viewer Modal */}
            {showImageViewer && (
                <div
                    onClick={() => setShowImageViewer(false)}
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.9)',
                        zIndex: 9999,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        animation: 'fadeIn 0.3s ease',
                        cursor: 'pointer'
                    }}
                >
                    {/* Close button */}
                    <button
                        onClick={() => setShowImageViewer(false)}
                        style={{
                            position: 'absolute',
                            top: '20px',
                            right: '20px',
                            background: 'rgba(255, 255, 255, 0.1)',
                            border: '2px solid rgba(255, 255, 255, 0.3)',
                            color: 'white',
                            width: '45px',
                            height: '45px',
                            borderRadius: '50%',
                            cursor: 'pointer',
                            fontSize: '24px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transition: 'all 0.3s ease',
                            zIndex: 10000
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                            e.target.style.transform = 'rotate(90deg)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.background = 'rgba(255, 255, 255, 0.1)';
                            e.target.style.transform = 'rotate(0deg)';
                        }}
                    >
                        <i className="fas fa-times" />
                    </button>

                    {/* Profile Image */}
                    <img
                        src={profileImage}
                        alt="Profile"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            maxWidth: '90%',
                            maxHeight: '90%',
                            borderRadius: '12px',
                            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
                            objectFit: 'contain',
                            cursor: 'default',
                            animation: 'zoomIn 0.3s ease'
                        }}
                    />

                    {/* User info overlay */}
                    <div style={{
                        position: 'absolute',
                        bottom: '30px',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        background: 'rgba(0, 0, 0, 0.7)',
                        padding: '15px 30px',
                        borderRadius: '25px',
                        color: 'white',
                        backdropFilter: 'blur(10px)',
                        border: '1px solid rgba(255, 255, 255, 0.1)'
                    }}>
                        <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600' }}>{name}</h3>
                        <p style={{ margin: '5px 0 0 0', fontSize: '14px', opacity: 0.9 }}>
                            <i className="fas fa-user-shield" style={{ marginRight: '8px' }} />
                            {role}
                        </p>
                    </div>
                </div>
            )}

            {/* Add CSS animations */}
            <style>{`
                @keyframes fadeIn {
                    from {
                        opacity: 0;
                    }
                    to {
                        opacity: 1;
                    }
                }
                
                @keyframes zoomIn {
                    from {
                        transform: scale(0.8);
                        opacity: 0;
                    }
                    to {
                        transform: scale(1);
                        opacity: 1;
                    }
                }
            `}</style>
        </>
    );
};

export default Profile;
