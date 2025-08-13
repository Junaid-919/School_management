import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

const StudentReportCard = () => {
  const [reportData, setReportData] = useState(null);
  const [collegeData, setCollegeData] = useState(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [error, setError] = useState(null);
  const [showExportOptions, setShowExportOptions] = useState(false);
  const { studentId } = useParams();
  const navigate = useNavigate();
  const BASE_URL = 'http://127.0.0.1:8000';

  // Function to calculate grade based on percentage
  const calculateGrade = (percentage) => {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B';
    if (percentage >= 60) return 'C';
    if (percentage >= 40) return 'D';
    return 'F';
  };

  useEffect(() => {
    if (!studentId) {
      setError('No student selected');
      return;
    }

    const fetchReportData = async () => {
      setLoadingReport(true);
      try {
        const [reportResponse, collegeResponse] = await Promise.all([
          axios.get(`${BASE_URL}/college/api/get_student_report_card/${studentId}/`),
          axios.get(`${BASE_URL}/college/api/get_college_data/`)
        ]);

        if (reportResponse.status === 200) {
          const processedData = {
            ...reportResponse.data,
            marks: reportResponse.data.marks.map((mark) => ({
              ...mark,
              student: {
                ...mark.student,
                photo: mark.student.photo_url || mark.student.photo
                  ? `${BASE_URL}${mark.student.photo_url || mark.student.photo}`
                  : null,
              },
            })),
          };
          alert("data = "+JSON.stringify(processedData))
          setReportData(processedData);
          setError(null);
        } else {
          setError('Failed to fetch report card');
        }

        if (collegeResponse.status === 200 && collegeResponse.data.length > 0) {
          setCollegeData(collegeResponse.data[0]);
        } else {
          setError('Failed to fetch college data');
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Error fetching data');
      } finally {
        setLoadingReport(false);
      }
    };

    fetchReportData();
  }, [studentId]);

  const handleExportPDF = () => {
    try {
      const doc = new jsPDF();
      const student = reportData.marks[0]?.student || {};
      const course = student.course || {};
      const totalGrade = calculateGrade(reportData.percentage || 0);

      // Header
      doc.setFontSize(18);
      doc.text(collegeData?.college_name || 'N/A', 10, 10);
      doc.setFontSize(14);
      doc.text('Student Report Card', 10, 20);
      doc.setFontSize(10);
      doc.text(`Academic Year: ${course.running_academic_year || 'N/A'}`, 10, 30);
      doc.text(`College Address: ${collegeData?.address || 'N/A'}`, 10, 35);
      doc.text(`Contact: ${collegeData?.phone || 'N/A'}`, 10, 40);

      // Student Information
      doc.setFontSize(12);
      doc.text('Student Information', 10, 50);
      doc.setFontSize(10);
      doc.text(`Name: ${student.student_name || 'N/A'}`, 10, 60);
      doc.text(`Guardian Name: ${student.gardian_name || 'N/A'}`, 10, 70);
      doc.text(`Phone Number: ${student.phone_number || 'N/A'}`, 10, 80);
      doc.text(`Course: ${course.name || 'N/A'}`, 80, 60);
      doc.text(`Enrollment Number: ${student.enrollment_number || 'N/A'}`, 80, 70);
      doc.text(`Joining Date: ${student.joining_date || 'N/A'}`, 80, 80);
      doc.text(`Address: ${student.address || 'N/A'}`, 10, 90);

      // Student Photo (Right Side)
      if (student.photo) {
        try {
          doc.addImage(student.photo, 'JPEG', 160, 50, 40, 40);
        } catch (imgError) {
          console.error('Error adding image to PDF:', imgError);
          doc.text('No Photo Available', 160, 90);
        }
      } else {
        doc.text('No Photo Available', 160, 90);
      }

      // Marks Table
      doc.text('Subject-wise Performance', 10, 100);
      const tableData = reportData.marks.map((mark) => {
        const percentage = mark.exam.subject?.max_marks ? (mark.marks / mark.exam.subject.max_marks) * 100 : 0;
        const grade = calculateGrade(percentage);
        return [
          mark.subject?.subject_code || 'N/A',
          mark.subject?.subject_name || 'N/A',
          mark.exam.subject?.max_marks || 'N/A',
          mark.marks || 'N/A',
          mark.teacher?.teacher_name || 'N/A',
          grade,
        ];
      });
      autoTable(doc, {
        startY: 105,
        head: [['Subject Code', 'Subject Name', 'Max Marks', 'Marks Obtained', 'Teacher', 'Grade']],
        body: tableData,
      });

      // Academic Summary
      const finalY = doc.lastAutoTable.finalY || 105;
      doc.text('Academic Summary', 10, finalY + 10);
      doc.text(`Total Subjects: ${reportData.total_subjects || 0}`, 10, finalY + 20);
      doc.text(`Total Marks: ${reportData.total_marks || 0}`, 10, finalY + 30);
      doc.text(`Percentage: ${reportData.percentage ? reportData.percentage.toFixed(2) : '0.00'}%`, 10, finalY + 40);
      doc.text(`Overall Grade: ${totalGrade}`, 10, finalY + 50);

      // Footer
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 10, finalY + 60);
      doc.text(`Institution Name: ${collegeData?.college_name || 'N/A'}`, 10, finalY + 70);

      doc.save(`Report_Card_${student.student_name || 'Student'}.pdf`);
      setShowExportOptions(false);
    } catch (err) {
      console.error('PDF Export Error:', err);
      alert('Failed to export PDF. Please ensure jsPDF and jspdf-autotable are installed.');
    }
  };

  const handleExportExcel = () => {
    try {
      const student = reportData.marks[0]?.student || {};
      const course = student.course || {};
      const totalGrade = calculateGrade(reportData.percentage || 0);
      const wsData = [
        ['Student Report Card'],
        [''],
        ['College Name', collegeData?.college_name || 'N/A'],
        ['College Address', collegeData?.address || 'N/A'],
        ['Contact', collegeData?.phone || 'N/A'],
        ['Academic Year', course.running_academic_year || 'N/A'],
        [''],
        ['Student Information'],
        ['Name', student.student_name || 'N/A'],
        ['Guardian Name', student.gardian_name || 'N/A'],
        ['Phone Number', student.phone_number || 'N/A'],
        ['Course', course.name || 'N/A'],
        ['Enrollment Number', student.enrollment_number || 'N/A'],
        ['Joining Date', student.joining_date || 'N/A'],
        ['Address', student.address || 'N/A'],
        ['Photo', student.photo ? 'Available' : 'Not Available'],
        [''],
        ['Subject-wise Performance'],
        ['Subject Code', 'Subject Name', 'Max Marks', 'Marks Obtained', 'Teacher', 'Grade'],
      ];

      reportData.marks.forEach((mark) => {
        const percentage = mark.exam.subject?.max_marks ? (mark.marks / mark.exam.subject.max_marks) * 100 : 0;
        const grade = calculateGrade(percentage);
        wsData.push([
          mark.subject?.subject_code || 'N/A',
          mark.subject?.subject_name || 'N/A',
          mark.exam.subject?.max_marks || 'N/A',
          mark.marks || 'N/A',
          mark.teacher?.teacher_name || 'N/A',
          grade,
        ]);
      });

      wsData.push(['']);
      wsData.push(['Academic Summary']);
      wsData.push(['Total Subjects', reportData.total_subjects || 0]);
      wsData.push(['Total Marks', reportData.total_marks || 0]);
      wsData.push(['Percentage', reportData.percentage ? reportData.percentage.toFixed(2) + '%' : '0.00%']);
      wsData.push(['Overall Grade', totalGrade]);
      wsData.push(['']);
      wsData.push(['Generated on', new Date().toLocaleDateString()]);
      wsData.push(['Institution Name', collegeData?.college_name || 'N/A']);

      const ws = XLSX.utils.aoa_to_sheet(wsData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Report Card');
      XLSX.writeFile(wb, `Report_Card_${student.student_name || 'Student'}.xlsx`);
      setShowExportOptions(false);
    } catch (err) {
      console.error('Excel Export Error:', err);
      alert('Failed to export Excel. Please ensure xlsx is installed.');
    }
  };

  if (loadingReport) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div style={{ border: '4px solid #3498db', borderTop: '4px solid transparent', borderRadius: '50%', width: '48px', height: '48px', animation: 'spin 1s linear infinite' }}></div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div style={{ color: '#e74c3c', fontSize: '1.25rem' }}>{error}</div>
      </div>
    );
  }

  if (!reportData || !collegeData) {
    return null;
  }

  const student = reportData.marks[0]?.student || {};
  const course = student.course || {};
  const totalGrade = calculateGrade(reportData.percentage || 0);

  return (
    <div style={{ maxWidth: '896px', margin: '0 auto', padding: '24px', backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <button
          onClick={() => navigate(-1)}
          style={{ padding: '8px 16px', backgroundColor: '#3498db', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          onMouseOver={(e) => (e.target.style.backgroundColor = '#2980b9')}
          onMouseOut={(e) => (e.target.style.backgroundColor = '#3498db')}
        >
          Back to Student List
        </button>
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setShowExportOptions(!showExportOptions)}
            style={{ padding: '6px 12px', backgroundColor: '#2ecc71', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.875rem' }}
            onMouseOver={(e) => (e.target.style.backgroundColor = '#27ae60')}
            onMouseOut={(e) => (e.target.style.backgroundColor = '#2ecc71')}
          >
            Export
          </button>
          {showExportOptions && (
            <div style={{ position: 'absolute', top: '100%', right: '0', marginTop: '8px', backgroundColor: '#fff', border: '1px solid #d0d0d0', borderRadius: '4px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', zIndex: 10 }}>
              <button
                onClick={handleExportPDF}
                style={{ display: 'block', padding: '8px 16px', backgroundColor: '#fff', border: 'none', cursor: 'pointer', width: '100px', textAlign: 'left' }}
                onMouseOver={(e) => (e.target.style.backgroundColor = '#f0f0f0')}
                onMouseOut={(e) => (e.target.style.backgroundColor = '#fff')}
              >
                PDF
              </button>
              <button
                onClick={handleExportExcel}
                style={{ display: 'block', padding: '8px 16px', backgroundColor: '#fff', border: 'none', cursor: 'pointer', width: '100px', textAlign: 'left' }}
                onMouseOver={(e) => (e.target.style.backgroundColor = '#f0f0f0')}
                onMouseOut={(e) => (e.target.style.backgroundColor = '#fff')}
              >
                Excel
              </button>
            </div>
          )}
        </div>
      </div>
      <div style={{ backgroundColor: '#fff', boxShadow: '0 4px 8px rgba(0,0,0,0.1)', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e0e0e0' }}>
        {/* College Name and Header */}
        <div style={{ backgroundColor: '#2c3e50', color: '#fff', padding: '16px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: '700' }}>{collegeData?.college_name || 'N/A'}</h1>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginTop: '4px' }}>Student Report Card</h2>
          <p style={{ fontSize: '0.875rem', marginTop: '4px' }}>Academic Year: {course.running_academic_year || 'N/A'}</p>
          <p style={{ fontSize: '0.875rem', marginTop: '4px' }}>Address: {collegeData?.address || 'N/A'}</p>
          <p style={{ fontSize: '0.875rem', marginTop: '4px' }}>Contact: {collegeData?.phone || 'N/A'}</p>
        </div>

        {/* Student Information: Two-Column Layout with Photo on Right */}
        <div style={{ padding: '16px', borderBottom: '1px solid #e0e0e0', display: 'flex', justifyContent: 'space-between', gap: '16px' }}>
          <div style={{ flex: '1' }}>
            <h2 style={{ fontSize: '1.125rem', fontWeight: '600', marginBottom: '2px', textAlign: 'center' }}>Student Information</h2>
            <div style={{ display: 'flex', flexDirection: 'row', gap: '2px' }}>
              <div style={{ flex: '1', display: 'flex', flexDirection: 'column', gap: '0px' }}>
                <p style={{ lineHeight: '1' }}><strong>Name:</strong> {student.student_name || 'N/A'}</p>
                <p style={{ lineHeight: '1' }}><strong>Guardian Name:</strong> {student.gardian_name || 'N/A'}</p>
                <p style={{ lineHeight: '1' }}><strong>Phone Number:</strong> {student.phone_number || 'N/A'}</p>
              </div>
              <div style={{ flex: '1', display: 'flex', flexDirection: 'column', gap: '0px' }}>
                <p style={{ lineHeight: '1' }}><strong>Course:</strong> {course.name || 'N/A'}</p>
                <p style={{ lineHeight: '1' }}><strong>Enrollment Number:</strong> {student.enrollment_number || 'N/A'}</p>
                <p style={{ lineHeight: '1' }}><strong>Joining Date:</strong> {student.joining_date || 'N/A'}</p>
              </div>
            </div>
            <p style={{ marginTop: '0px', lineHeight: '1' }}><strong>Address:</strong> {student.address || 'N/A'}</p>
          </div>
          <div style={{ flex: '0 0 auto' }}>
            {student.photo ? (
              <img
                src={student.photo}
                alt="Student"
                style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '8px',
                  objectFit: 'cover',
                  border: '1px solid #e0e0e0',
                }}
                onError={() => console.error('Failed to load student photo:', student.photo)}
              />
            ) : (
              <div
                style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '8px',
                  backgroundColor: '#f0f0f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                  color: '#666',
                  border: '1px solid #e0e0e0',
                }}
              >
                No Photo
              </div>
            )}
          </div>
        </div>

        {/* Centered Marks Table */}
        <div style={{ padding: '24px', display: 'flex', justifyContent: 'center' }}>
          <div style={{ width: '100%', maxWidth: '672px', border: '2px solid #d0d0d0', borderRadius: '8px', padding: '16px', backgroundColor: '#f9f9f9' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '16px', textAlign: 'center' }}>Subject-wise Performance</h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: 'rgba(224, 224, 224, 1)' }}>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: 'rgba(51, 51, 51, 1)' }}>Subject Code</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: 'rgba(51, 51, 51, 1)' }}>Subject Name</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: 'rgba(51, 51, 51, 1)' }}>Max Marks</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: 'rgba(51, 51, 51, 1)' }}>Marks Obtained</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: 'rgba(51, 51, 51, 1)' }}>Teacher</th>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: 'rgba(51, 51, 51, 1)' }}>Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.marks.map((mark) => {
                    const percentage = mark.exam.subject?.max_marks ? (mark.marks / mark.exam.subject.max_marks) * 100 : 0;
                    const grade = calculateGrade(percentage);

                    return (
                      <tr key={mark.id} style={{ borderBottom: '1px solid rgba(224, 224, 224, 1)' }}>
                        <td style={{ padding: '12px' }}>{mark.subject?.subject_code || 'N/A'}</td>
                        <td style={{ padding: '12px' }}>{mark.subject?.subject_name || 'N/A'}</td>
                        <td style={{ padding: '12px' }}>{mark.exam.subject?.max_marks || 'N/A'}</td>
                        <td style={{ padding: '12px' }}>{mark.marks || 'N/A'}</td>
                        <td style={{ padding: '12px' }}>{mark.teacher?.teacher_name || 'N/A'}</td>
                        <td style={{ padding: '12px' }}>{grade}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Academic Summary Below Table */}
        <div style={{ padding: '24px', borderTop: '1px solid rgba(224, 224, 224, 1)', display: 'flex', justifyContent: 'center' }}>
          <div style={{ width: '100%', maxWidth: '672px' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '16px', textAlign: 'center' }}>Academic Summary</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
              <div style={{ backgroundColor: 'rgba(249, 249, 249, 1)', padding: '16px', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(224, 224, 224, 1)' }}>
                <p style={{ fontSize: '0.875rem', color: 'rgba(102, 102, 102, 1)' }}>Total Subjects</p>
                <p style={{ fontSize: '1.125rem', fontWeight: '700' }}>{reportData.total_subjects || 0}</p>
              </div>
              <div style={{ backgroundColor: 'rgba(249, 249, 249, 1)', padding: '16px', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(224, 224, 224, 1)' }}>
                <p style={{ fontSize: '0.875rem', color: 'rgba(102, 102, 102, 1)' }}>Total Marks</p>
                <p style={{ fontSize: '1.125rem', fontWeight: '700' }}>{reportData.total_marks || 0}</p>
              </div>
              <div style={{ backgroundColor: 'rgba(249, 249, 249, 1)', padding: '16px', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(224, 224, 224, 1)' }}>
                <p style={{ fontSize: '0.875rem', color: 'rgba(102, 102, 102, 1)' }}>Percentage</p>
                <p style={{ fontSize: '1.125rem', fontWeight: '700' }}>{reportData.percentage ? reportData.percentage.toFixed(2) : '0.00'}%</p>
              </div>
              <div style={{ backgroundColor: 'rgba(249, 249, 249, 1)', padding: '16px', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(224, 224, 224, 1)' }}>
                <p style={{ fontSize: '0.875rem', color: 'rgba(102, 102, 102, 1)' }}>Overall Grade</p>
                <p style={{ fontSize: '1.125rem', fontWeight: '700' }}>{totalGrade}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ backgroundColor: 'rgba(245, 245, 245, 1)', padding: '24px', textAlign: 'center' }}>
          <p style={{ fontSize: '0.875rem', color: 'rgba(102, 102, 102, 1)' }}>Generated on: {new Date().toLocaleDateString()}</p>
          <p style={{ fontSize: '0.875rem', color: 'rgba(102, 102, 102, 1)' }}>Institution Name: {collegeData?.college_name || 'N/A'}</p>
          <p style={{ fontSize: '0.875rem', color: 'rgba(102, 102, 102, 1)' }}>Address: {collegeData?.address || 'N/A'}</p>
          <p style={{ fontSize: '0.875rem', color: 'rgba(102, 102, 102, 1)' }}>Contact: {collegeData?.phone || 'N/A'}</p>
        </div>
      </div>
    </div>
  );
};

export default StudentReportCard;