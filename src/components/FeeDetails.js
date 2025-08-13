import React, { useState, useEffect } from 'react';
import axios from 'axios';

const FeeDetails = () => {
  const [feeDetails, setFeeDetails] = useState([]);
  const [formData, setFormData] = useState({
    reciept_number: '',
    payment_date: '',
    total_fee: '',
    payment_amount: '',
    total_due: '',
    student: '',
    teacher: ''
  });
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    // Fetch fee details
    axios.get('/api/fee_details/')
      .then(response => setFeeDetails(response.data))
      .catch(error => setError('Error fetching fee details'));

    // Fetch students for dropdown
    axios.get('/api/students/')
      .then(response => setStudents(response.data))
      .catch(error => setError('Error fetching students'));

    // Fetch teachers for dropdown
    axios.get('/api/teachers/')
      .then(response => setTeachers(response.data))
      .catch(error => setError('Error fetching teachers'));
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('/api/fee_details/', formData);
      setFeeDetails([...feeDetails, response.data]);
      setFormData({
        reciept_number: '',
        payment_date: '',
        total_fee: '',
        payment_amount: '',
        total_due: '',
        student: '',
        teacher: ''
      });
      setError('');
    } catch (err) {
      setError('Error adding fee details');
    }
  };

  return (
    <div style={{
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '16px'
    }}>
      <h1 style={{
        fontSize: '24px',
        fontWeight: 'bold',
        marginBottom: '16px'
      }}>Fee Details Management</h1>

      {/* Form for adding new fee details */}
      <div style={{
        marginBottom: '32px',
        padding: '16px',
        backgroundColor: '#fff',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        borderRadius: '8px'
      }}>
        <h2 style={{
          fontSize: '20px',
          fontWeight: '600',
          marginBottom: '16px'
        }}>Add New Fee Details</h2>
        {error && <p style={{
          color: '#ef4444',
          marginBottom: '16px'
        }}>{error}</p>}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          <input
            type="text"
            name="reciept_number"
            value={formData.reciept_number}
            onChange={handleInputChange}
            placeholder="Receipt Number"
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #d1d5db',
              borderRadius: '4px'
            }}
          />
          <input
            type="date"
            name="payment_date"
            value={formData.payment_date}
            onChange={handleInputChange}
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #d1d5db',
              borderRadius: '4px'
            }}
          />
          <input
            type="number"
            name="total_fee"
            value={formData.total_fee}
            onChange={handleInputChange}
            placeholder="Total Fee"
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #d1d5db',
              borderRadius: '4px'
            }}
          />
          <input
            type="number"
            name="payment_amount"
            value={formData.payment_amount}
            onChange={handleInputChange}
            placeholder="Payment Amount"
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #d1d5db',
              borderRadius: '4px'
            }}
          />
          <input
            type="number"
            name="total_due"
            value={formData.total_due}
            onChange={handleInputChange}
            placeholder="Total Due"
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #d1d5db',
              borderRadius: '4px'
            }}
          />
          <select
            name="student"
            value={formData.student}
            onChange={handleInputChange}
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #d1d5db',
              borderRadius: '4px'
            }}
          >
            <option value="">Select Student</option>
            {students.map(student => (
              <option key={student.id} value={student.id}>
                {student.student_name} ({student.enrollment_number})
              </option>
            ))}
          </select>
          <select
            name="teacher"
            value={formData.teacher}
            onChange={handleInputChange}
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #d1d5db',
              borderRadius: '4px'
            }}
          >
            <option value="">Select Teacher</option>
            {teachers.map(teacher => (
              <option key={teacher.id} value={teacher.id}>
                {teacher.name}
              </option>
            ))}
          </select>
          <button
            onClick={handleSubmit}
            style={{
              width: '100%',
              backgroundColor: '#3b82f6',
              color: '#fff',
              padding: '8px',
              borderRadius: '4px',
              border: 'none',
              cursor: 'pointer'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#2563eb'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#3b82f6'}
          >
            Add Fee Details
          </button>
        </div>
      </div>

      {/* Table to display fee details */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{
          width: '100%',
          backgroundColor: '#fff',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          borderRadius: '8px',
          borderCollapse: 'collapse'
        }}>
          <thead>
            <tr style={{ backgroundColor: '#f3f4f6' }}>
              <th style={{ padding: '8px', textAlign: 'left' }}>Receipt Number</th>
              <th style={{ padding: '8px', textAlign: 'left' }}>Payment Date</th>
              <th style={{ padding: '8px', textAlign: 'left' }}>Total Fee</th>
              <th style={{ padding: '8px', textAlign: 'left' }}>Payment Amount</th>
              <th style={{ padding: '8px', textAlign: 'left' }}>Total Due</th>
              <th style={{ padding: '8px', textAlign: 'left' }}>Student</th>
              <th style={{ padding: '8px', textAlign: 'left' }}>Teacher</th>
            </tr>
          </thead>
          <tbody>
            {feeDetails.map(fee => (
              <tr key={fee.id} style={{ borderTop: '1px solid #e5e7eb' }}>
                <td style={{ padding: '8px' }}>{fee.reciept_number}</td>
                <td style={{ padding: '8px' }}>{new Date(fee.payment_date).toLocaleDateString()}</td>
                <td style={{ padding: '8px' }}>{fee.total_fee}</td>
                <td style={{ padding: '8px' }}>{fee.payment_amount}</td>
                <td style={{ padding: '8px' }}>{fee.total_due}</td>
                <td style={{ padding: '8px' }}>
                  {students.find(s => s.id === fee.student)?.student_name || 'N/A'}
                </td>
                <td style={{ padding: '8px' }}>
                  {teachers.find(t => t.id === fee.teacher)?.name || 'N/A'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FeeDetails;