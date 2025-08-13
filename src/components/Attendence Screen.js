import React, { useContext, useEffect, useState } from 'react';
import { Box, Button, MenuItem, Select, Autocomplete, TextField, Typography } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import axios from 'axios';
import SearchIcon from '@mui/icons-material/Search';
import moment from "moment";
import AuthContext from '../context/AuthContext';
import {IconButton, Tooltip} from '@mui/material';
import TeacherNavigationBar from './TeacherNavigationBar';
import HomeIcon from '@mui/icons-material/Home';


const AttendanceScreen = () => {
  const [grade, setGrade] = useState('');
  const [section, setSection] = useState('');
  const [date, setDate] = useState(moment().format('YYYY-MM-DD'));

  const [students, setStudents] = useState([]);
  const [originalStudents, setOriginalStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [rows, setRows] = useState([]);
  const [gradeoptions, setGradeOptions] = useState([]);
  const [courseoptions, setCourseOptions] = useState([]);
  const [sectionoptions, setSectionOptions] = useState([]);
  const [course, setCourse] = useState('');
  const [query, setQuery] = useState('');
    const today = moment().format('YYYY-MM-DD');

  const { auth } = useContext(AuthContext);
    const [role, setRole] = useState('');
    const [drawerOpen, setDrawerOpen] = useState(false);

  console.log("the selected grade = " + JSON.stringify(grade) + " and the section = " + JSON.stringify(section));

    const toggleDrawer = (open) => () => {
      setDrawerOpen(open);
    };
  
    const renderNavbar = () => {
      if (role === 'JL') return <TeacherNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
      return null;
    };
  
    const handleNavbarClick = () => {
      setDrawerOpen(!drawerOpen); // Toggle drawer open/close state
    };

  useEffect(() => {
    setRole(auth.role);
    const fetchStudents = async () => {
      try {
        console.log("when the students method is called");
        const response = await axios.get(`http://192.168.1.14:8000/college/api/get_students_by_section_and_grade/?section_id=${section}&grade_id=${grade}&course_id=${course}`,
            {
            headers: {
              Authorization: `Bearer ${auth?.access}`, // ✅ safe usage
            },
          }
        );       
         console.log("students with data = ", response.data);
        setStudents(response.data);
        setOriginalStudents(response.data);
      } catch (error) {
        console.error("Error fetching student data:", error);
      }
    };

    if (grade && section && course) {
      fetchStudents();
    }
  }, [section, grade, course]);

  useEffect(() => {
    axios.get('http://192.168.1.14:8000/college/api/get_grade_data/',
            { 
              headers:
               { Authorization: `Bearer ${auth.access}` }
               }
              )
      .then(res => setGradeOptions(res.data))
      .catch(err => console.error('Error fetching grades:', err));

    axios.get('http://192.168.1.14:8000/college/api/get_section_data/',
         {
           headers: 
           { Authorization: `Bearer ${auth.access}` }
           }
          )
      .then(res => setSectionOptions(res.data))
      .catch(err => console.error('Error fetching sections:', err));

    axios.get('http://192.168.1.14:8000/college/api/get_course_data/',
            {
               headers: 
               { Authorization: `Bearer ${auth.access}` }
               }
              )
      .then(res => {
        console.log('Courses API response:', res.data);
        setCourseOptions(res.data);
      })
      .catch(err => console.error('Error fetching courses:', err));
  }, []);

  const handleSave = async () => {
    const payload = {
      grade: grade,
      section: section,
      date: today,
      attendance: students.map(s => ({
        student_id: s.id,
        attendance: s.status || 'not_marked'
      }))
    };

    const zak="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzU0MTQ0OTcwLCJpYXQiOjE3NTQwNTg1NzAsImp0aSI6IjU1YzUxMGNhYTc0YzQxNzc5M2RjZWMzZmI1NGQzOGI5IiwidXNlcl9pZCI6IjEifQ.SUY2F0RmWsDuL09Xd7_m1A-saXHhfEs_VycXbIOd9m4"
    console.log("yalahelahela" + JSON.stringify(payload));
    try {
      const response = await axios.post('http://192.168.1.14:8000/college/api/create_student_attendence_data/', payload, 
        { headers: { Authorization: `Bearer ${auth.access}` } }
      );
      alert('Attendance saved successfully!');
      console.log(response.data);
    } catch (error) {
      console.error('Error saving attendance:', error);
      alert('Failed to save attendance.');
    }
  };

  const handleMarkAll = (status) => {
    const updated = students.map(s => ({ ...s, status }));
    setStudents(updated);
  };

  const handleCancel = () => {
    setStudents(originalStudents);
  };

  const StatusSelector = ({ value, onChange }) => {
    const options = ['present', 'absent', 'leave'];
    const colors = {
      present: 'green',
      absent: 'red',
      leave: 'orange'
    };
    return (
      <Box display="flex" gap={1} sx={{ py: 1 }}>
        {options.map((option) => (
          <Box
            key={option}
            onClick={(e) => {
              e.stopPropagation();
              onChange(option);
            }}
            sx={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              border: '2px solid #999',
              backgroundColor: value === option ? colors[option] : '#fff',             
              cursor: 'pointer',
              transition: '0.1s',
              '&:hover': {
                transform: 'scale(1.1)',
              }
            }}
            title={option.charAt(0).toUpperCase() + option.slice(1)}
          />
        ))}
      </Box>
    );
  };

  const columns = [
    { field: 'enrollment_number', headerName: 'Roll No', width: 100, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell' },
    { field: 'student_name', headerName: 'Student', flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell' },
    {
      field: 'status',
      headerName: 'Status',
      width: 180,
      headerClassName: 'data-grid-header',
      cellClassName: 'data-grid-cell',
      renderCell: (params) => (
        <StatusSelector
          value={params.row.status}
          onChange={(newStatus) => {
            const updated = students.map((student) =>
              student.id === params.row.id ? { ...student, status: newStatus } : student
            );
            setStudents(updated);
          }}
        />
      )
    }
  ];

  const rowCount = 5;
  const filteredRows = students.length > 0
    ? students
        .filter(
          (student) =>
            student.student_name.toLowerCase().includes(search.toLowerCase()) ||
            student.enrollment_number.includes(search)
        )
        .map((student, index) => ({
          id: student.id,
          enrollment_number: student.enrollment_number,
          student_name: student.student_name,
          status: student.status || '',
          rowIndex: index,
        }))
    : Array.from({ length: rowCount }).map((_, index) => ({
        id: `dummy-${index}`,
        enrollment_number: '',
        student_name: '',
        status: '',
        rowIndex: index,
      }));

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', gap: '1', mt: 2 }}>
                    <Box>
                <Tooltip title="Open Navigation" arrow>
                  <IconButton
                    color="primary"
                    onClick={handleNavbarClick}
                  >
                    <HomeIcon sx={{ fontSize: 32 }} />
                  </IconButton>
                </Tooltip>
              </Box>
              {renderNavbar()}
      <Box sx={{ width: 600 }}>
        <Typography
          variant="h4"
          align="center"
          fontWeight="bold"
          gutterBottom
        >
          Attendance Screen
        </Typography>
        <Typography variant="h6" gutterBottom>
          Attendance for:
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'nowrap',
              gap: 0.5,
              mb: 2,
              overflowX: 'auto',
            }}
          >
             <Select
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              displayEmpty
              variant="outlined"
              size="small"
              sx={{ width: 100, mr: 1 }}
            >
              <MenuItem value="">Course</MenuItem>
              {courseoptions.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </Select>

            <Select
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              displayEmpty
              variant="outlined"
              size="small"
              sx={{ width: 140 }}
            >
              <MenuItem value="">Grade</MenuItem>
              {gradeoptions.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </Select>

            <Select
              value={section}
              onChange={(e) => setSection(e.target.value)}
              displayEmpty
              variant="outlined"
              size="small"
              sx={{ width: 100, mr: 1 }}
            >
              <MenuItem value="">Section</MenuItem>
              {sectionoptions.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </Select>

            

            <TextField
              type="date"
              size="small"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              sx={{ width: 160 }}
            />
          </Box>
        </Typography>

        <Box display="flex" justifyContent="space-between" mb={2}>
          <TextField
            placeholder="Search by name or roll"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ width: '430px' }}
            InputProps={{
              startAdornment: (
                <SearchIcon sx={{ mr: 1, color: 'gray' }} />
              ),
            }}
          />
          <Button variant="contained" color="primary" onClick={handleSave}>
            Save Attendance
          </Button>
        </Box>

        <DataGrid
          rows={filteredRows}
          columns={columns}
          autoHeight
          hideFooter
          disableColumnMenu
          getRowClassName={(params) =>
            params.row.rowIndex % 2 === 0 ? 'odd-row' : 'even-row'
          }
          sx={{
            border: 'none',
            '& .MuiDataGrid-row': { backgroundColor: 'transparent' },
            '& .data-grid-header': {
              backgroundColor: '#FF6E00',
              color: '#000',
              fontWeight: 'bold',
              fontSize: '0.9rem',
              borderBottom: '1px solid #ccc',
            },
            '& .data-grid-cell': {
              color: '#000',
              fontSize: '0.875rem',
            },
            '& .odd-row': {
              backgroundColor: '#FDAE44',
              '&:hover': {
                backgroundColor: '#de902aff',
              },
            },
            '& .even-row': {
              backgroundColor: '#FAB972',
              '&:hover': {
                backgroundColor: '#FAB972',
              },
            },
          }}
        />

        <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
          <Button variant="contained" color="success" onClick={() => handleMarkAll('present')}>
            Mark All Present
          </Button>
          <Button variant="contained" color="error" onClick={() => handleMarkAll('absent')}>
            Mark All Absent
          </Button>
          <Button variant="outlined" onClick={handleCancel}>
            Cancel
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default AttendanceScreen;