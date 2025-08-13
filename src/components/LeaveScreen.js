import React, { useEffect, useState } from 'react';
import { Box, Button, MenuItem, Select, TextField, Typography } from '@mui/material';
import axios from 'axios';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs from 'dayjs';

const LeaveScreen = () => {
  const [leaveRaiserType, setLeaveRaiserType] = useState('');
  const [grade, setGrade] = useState('');
  const [section, setSection] = useState('');
  const [leaveRaiseId, setLeaveRaiseId] = useState('');
  const [reason, setReason] = useState('');
  const [dateOfLeave, setDateOfLeave] = useState(null);
  const [returnDate, setReturnDate] = useState(null);
  const [approvalBy, setApprovalBy] = useState('');
  const [gradeOptions, setGradeOptions] = useState([]);
  const [sectionOptions, setSectionOptions] = useState([]);
  const [names, setNames] = useState([]);

  useEffect(() => {
    // Fetch grades
    axios.get('http://192.168.1.14:8000/college/api/get_grade_data/')
      .then(res => setGradeOptions(res.data))
      .catch(err => console.error('Error fetching grades:', err));

    // Fetch sections
    axios.get('http://192.168.1.14:8000/college/api/get_section_data/')
      .then(res => setSectionOptions(res.data))
      .catch(err => console.error('Error fetching sections:', err));
  }, []);

  useEffect(() => {
    const fetchNames = async () => {
      if (leaveRaiserType === 'student' && grade && section) {
        try {
          console.log('Fetching students for grade:', grade, 'section:', section);
          const response = await axios.get(
            `http://192.168.1.14:8000/college/api/get_students_by_section_and_grade/?section_id=${section}&grade_id=${grade}`
          );
          console.log('Students data:', +JSON.stringify (response.data));
          setNames(response.data);
        } catch (error) {
          console.error('Error fetching student data:', error);
          setNames([]);
        }
      } else if (leaveRaiserType === 'teacher') {
        try {
          const response = await axios.get('http://192.168.1.14:8000/college/api/get_teacher_data/');
          console.log('Teachers data:' +JSON.stringify (response.data));
          setNames(response.data);
        } catch (error) {
          console.error('Error fetching teacher data:', error);
          setNames([]);
        }
      } else {
        setNames([]);
        setLeaveRaiseId('');
      }
    };

    fetchNames();
  }, [leaveRaiserType, grade, section]);

  const handleSubmit = async () => {
    const payload = {
      leave_raiser_type: leaveRaiserType,
      // grade: leaveRaiserType === 'student' ? grade : null,
      // section: leaveRaiserType === 'student' ? section : null,
      leave_raiser_id: leaveRaiseId,
      reason_for_leave: reason,
      date_of_leave: dateOfLeave ? dayjs(dateOfLeave).format('YYYY-MM-DD') : null,
      return_date: returnDate ? dayjs(returnDate).format('YYYY-MM-DD') : null,
      approval_by: approvalBy,
    };
    console.log('Payload = ' + JSON.stringify(payload));
    try {
      const response = await axios.post('http://192.168.1.14:8000/college/api/create_leave_data/', payload);
      alert('Leave request saved successfully!');
      console.log(response.data);
    } catch (error) {
      console.error('Error saving leave request:', error);
      alert('Failed to save leave request.');
    }
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
      <Box sx={{ width: 600 }}>
        <Typography variant="h4" align="center" fontWeight="bold" gutterBottom>
          Leave Request Screen
        </Typography>

        <Typography variant="h6" gutterBottom>
          Leave Request:
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Typography sx={{ mr: 1 }}>Type:</Typography>
            <Select
              value={leaveRaiserType}
              onChange={(e) => setLeaveRaiserType(e.target.value)}
              displayEmpty
              size="small"
              sx={{ width: 150 }}
            >
              <MenuItem value="">Select Type</MenuItem>
              <MenuItem value="student">Student</MenuItem>
              <MenuItem value="teacher">Teacher</MenuItem>
            </Select>
          </Box>

          {leaveRaiserType === 'student' && (
            <>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography sx={{ mr: 1 }}>Grade:</Typography>
                <Select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  displayEmpty
                  size="small"
                  sx={{ width: 130 }}
                >
                  <MenuItem value="">Select Grade</MenuItem>
                  {gradeOptions.map((item) => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.name}
                    </MenuItem>
                  ))}
                </Select>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Typography sx={{ mr: 1 }}>Section:</Typography>
                <Select
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                  displayEmpty
                  size="small"
                  sx={{ width: 130 }}
                >
                  <MenuItem value="">Select Section</MenuItem>
                  {sectionOptions.map((item) => (
                    <MenuItem key={item.id} value={item.id}>
                      {item.name}
                    </MenuItem>
                  ))}
                </Select>
              </Box>
            </>
          )}
        </Box>

        <Box sx={{ mb: 2 }}>
          <Typography sx={{ mb: 1 }}>Name:</Typography>
          <Select
            value={leaveRaiseId}
            onChange={(e) => setLeaveRaiseId(e.target.value)}
            displayEmpty
            size="small"
            sx={{ width: 200 }}
          >
            <MenuItem value="">Select Name</MenuItem>
            {names.map((item) => (
              <MenuItem key={item.id} value={item.id}>
               {item.id} {item.student_name || item.teacher_name} 
              </MenuItem>
            ))}
          </Select>
        </Box>

        {/* {leaveRaiseId && (
          <Box sx={{ mb: 2 }}>
            <Box
              sx={{
                p: 1,
                border: '1px solid #ccc',
                borderRadius: 1,
                display: 'inline-block',
              }}
            >
              <Typography variant="body2">{leaveRaiseId}</Typography>
            </Box>
          </Box>
        )} */}

        <Box sx={{ mb: 2 }}>
          <TextField
            label="Reason for Leave"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            fullWidth
            size="small"
            multiline
            rows={3}
          />
        </Box>

        <Box sx={{ mb: 2 }}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              label="Date of Leave"
              value={dateOfLeave}
              onChange={(newValue) => setDateOfLeave(newValue)}
              slotProps={{ textField: { size: 'small' } }}
            />
          </LocalizationProvider>
        </Box>

        <Box sx={{ mb: 2 }}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
              label="Return Date"
              value={returnDate}
              onChange={(newValue) => setReturnDate(newValue)}
              slotProps={{ textField: { size: 'small' } }}
            />
          </LocalizationProvider>
        </Box>

        <Box sx={{ mb: 2 }}>
          <TextField
            label="Approval By"
            value={approvalBy}
            onChange={(e) => setApprovalBy(e.target.value)}
            fullWidth
            size="small"
          />
        </Box>

        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="contained" color="primary" onClick={handleSubmit}>
            Submit Leave Request
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default LeaveScreen;