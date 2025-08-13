import React, { useContext, useEffect, useState } from 'react';
import { Box, Typography, Paper, Select, MenuItem, TextField, Tooltip, IconButton } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import axios from 'axios';
import SearchIcon from '@mui/icons-material/Search';
import AuthContext from '../context/AuthContext';
import NavigationDrawer from './NavigationDrawer';
import SLNavBar from './SLNavBar';
import TeacherNavigationBar from './TeacherNavigationBar';
import HomeIcon from '@mui/icons-material/Home';

const MarksList = () => {
  const [grade, setGrade] = useState(null);
  const [section, setSection] = useState(null);
  const [subject, setSubject] = useState(null);
  const [course, setCourse] = useState('');
  const [exam, setExam] = useState('');
  const [date, setDate] = useState('');
  const [search, setSearch] = useState('');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marksCounts, setMarksCounts] = useState({
    passing: 0,
    failing: 0,
    not_marked: 0,
  });
  const [gradeOptions, setGradeOptions] = useState([]);
  const [sectionOptions, setSectionOptions] = useState([]);
  const [examOptions, setExamOptions] = useState([]);
  const [subjectOptions, setSubjectOptions] = useState([]);
  const [courseOptions, setCourseOptions] = useState([])
  const {auth} = useContext(AuthContext)
  const [role, setRole] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const toggleDrawer = (open) => () => {
    setDrawerOpen(open);
  };

  const renderNavbar = () => {
    if (role === 'PR') return <NavigationDrawer drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    if (role === 'SL') return <SLNavBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    if (role === 'JL') return <TeacherNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    return null;
  };

  const handleNavbarClick = () => {
    setDrawerOpen(!drawerOpen); // Toggle drawer open/close state
  };


  useEffect(() => {
    setRole(auth.role)
    const fetchStudents = async () => {
      if (grade && section && subject) {
        try {
          const response = await axios.get(
            `http://192.168.1.14:8000/college/api/get_marks_by_course_section_grade/?section_id=${section}&course_id=${course}&exam_id=${exam}&grade_id=${grade}&subject_id=${subject}${date ? `&date=${date}` : ''}`, 
            {
              headers: {
                Authorization: `Bearer ${auth.access}`, // Replace with your actual token variable
      }
            });
          const studentData = response.data;

          // Calculate marks counts
          const counts = studentData.reduce(
            (acc, student) => {
              if (student.marks === '' || student.marks === null) {
                acc.not_marked += 1;
              } else if (parseFloat(student.marks) >= 50) {
                acc.passing += 1;
              } else {
                acc.failing += 1;
              }
              return acc;
            },
            { passing: 0, failing: 0, not_marked: 0 }
          );

          setStudents(studentData);
          setMarksCounts(counts);
          setLoading(false);
        } catch (error) {
          console.error('Error fetching marks data:', error);
          setLoading(false);
        }
      }
    };

    fetchStudents();
  }, [grade, section, subject, date]);

  useEffect(() => {
    axios.get('http://192.168.1.14:8000/college/api/get_grade_data/',
      {
        headers:{
                  Authorization: `Bearer ${auth.access}`, // Replace with your actual token variable
        }
      })
      .then(res => setGradeOptions(res.data))
      .catch(err => console.error('Error fetching grades:', err));

    axios.get('http://192.168.1.14:8000/college/api/get_section_data/',
      {
        headers:{
                  Authorization: `Bearer ${auth.access}`, // Replace with your actual token variable
        }
      })
      .then(res => setSectionOptions(res.data))
      .catch(err => console.error('Error fetching sections:', err));



      axios.get('http://192.168.1.14:8000/college/api/get_exam_data/',
        {
          headers:{
                    Authorization: `Bearer ${auth.access}`, // Replace with your actual token variable
          }
        })
        .then(res => setExamOptions(res.data))
        .catch(err => console.error('Error fetching sections:', err));

      axios.get('http://192.168.1.14:8000/college/api/list_courses/',
        {
          headers:{
                    Authorization: `Bearer ${auth.access}`, // Replace with your actual token variable
          }
        })
        .then(res => setCourseOptions(res.data))
        .catch(err => console.error('Error fetching sections:', err));

    axios.get('http://192.168.1.14:8000/college/api/get_subject_data/',
      {
        headers:{
                  Authorization: `Bearer ${auth.access}`, // Replace with your actual token variable
        }
      })
      .then(res => {
        console.log('Subjects API response:', res.data);
        setSubjectOptions(res.data);
      })
      .catch(err => console.error('Error fetching subjects:', err));
  }, []);

  const columns = [
   {
    field: 'enrollment_number',
    headerName: 'Roll No',
    width: 180,
    headerClassName: 'data-grid-header',
    cellClassName: 'data-grid-cell',

    renderCell: (params) => {
      console.log('Roll No value:', params);
      console.log('Row data:', params.row.enrollment_number);  // ✅ This is safe to inspect
      return <strong>{params.row.enrollment_number}</strong>; // If student is an object
    },
  },
    {
      field: 'student_name',
      headerName: 'Student Name',
      width: 250,
      headerClassName: 'data-grid-header',
      cellClassName: 'data-grid-cell',
      renderCell: (params) => {
        console.log('Student Name params:', JSON.stringify({ row: params.row, value: params.value }));
        return <span>{params.value}</span>;
      },
    },
    {
      field: 'marks',
      headerName: 'Marks',
      width: 270,
      headerClassName: 'data-grid-header',
      cellClassName: 'data-grid-cell',
      renderCell: (params) => {
        console.log('Marks params:', JSON.stringify({ row: params.row, value: params.value }));
        return (
          <span style={{
            color: params.value === '' || params.value === null ? '' : parseFloat(params.value) >= 50 ? '' : ''
          }}>
            {params.value || 'Not Marked'}
          </span>
        );
      },
    },
  ];

  const rowCount = 5;
const filteredRows = students.length > 0
  ? students.filter((student) => {
      const name = student?.student_name?.toLowerCase() || '';
      const roll = student?.enrollment_number?.toString() || '';
      const query = search?.toLowerCase() || '';

      return name.includes(query) || roll.includes(query);
    })
  : [];

  const displayRows = filteredRows.length > 0
    ? filteredRows.map((student, index) => ({
        id: student.id,
        enrollment_number: student.student.enrollment_number,
        student_name: student.student.student_name,
        marks: student.marks,
      }))
    : Array.from({ length: rowCount }).map((_, index) => ({
        id: `dummy-${index}`,
        enrollment_number: '',
        student_name: '',
        marks: '',
        rowIndex: index,
      }));

  console.log('Rows:', JSON.stringify(displayRows));

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
            <Box>
              <Tooltip title="Open Navigation" arrow>
                <IconButton
                  color="primary"
                  onClick={handleNavbarClick}
                  sx={{ left: -50, top: 13 }}
                >
                  <HomeIcon sx={{ fontSize: 32 }} />
                </IconButton>
              </Tooltip>
            </Box>
            {renderNavbar()}
      <Box sx={{ width: 600 }}>
        <Typography align="center" variant="h4" fontWeight="bold" gutterBottom>
          Marks List
        </Typography>
        <Typography align="center" variant="h6" gutterBottom>
          {/* Marks fer: */}
          <Select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            displayEmpty
            size="small"
            sx={{ ml: 1, mr: 2, width: 150 }}
          >
            <MenuItem value="">Grade</MenuItem>
            {gradeOptions.map((item) => (
              <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
            ))}
          </Select>
          <Select
            value={section}
            onChange={(e) => setSection(e.target.value)}
            displayEmpty
            size="small"
            sx={{ mr: 2, width: 180 }}
          >
            <MenuItem value="section">Section</MenuItem>
            {sectionOptions.map((item) => (
              <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
            ))}
          </Select>
          <Select
            value={exam}
            onChange={(e) => setExam(e.target.value)}
            displayEmpty
            size="small"
            sx={{ mr: 2, width: 180 }}
          >
            <MenuItem value="section">Exam</MenuItem>
            {examOptions.map((item) => (
              <MenuItem key={item.id} value={item.id}>{item.exam_type +" - "}{item.subject.subject_name}</MenuItem>
            ))}
          </Select>
          <Select
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            displayEmpty
            size="small"
            sx={{ mr: 2, width: 180 }}
          >
            <MenuItem value="section">course</MenuItem>
            {courseOptions.map((item) => (
              <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
            ))}
          </Select>
          <Select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            displayEmpty
            size="small"
            sx={{ mr: 2, width: 190 }}
          >
            <MenuItem value="">Subject</MenuItem>
            {subjectOptions.map((item) => (
              <MenuItem key={item.id} value={item.id}>{item.subject_name}</MenuItem>
            ))}
          </Select>
          {/* <TextField
            type="date"
            size="small"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          /> */}
        </Typography>
        {/* <Typography align="center" variant="h6" gutterBottom>
          Passing (≥50): {marksCounts.passing} | Failing (&lt;50): {marksCounts.failing} | Not Marked: {marksCounts.not_marked}
        </Typography> */}
        <Box display="flex" justifyContent="space-between" mb={2}>
          <TextField
            placeholder="Search by name or roll"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ width: '570px' }}
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: 'gray' }} />,
            }}
          />
        </Box>
        <Paper elevation={3} sx={{ p: 2, width: 700, maxWidth: '95%' }}>
          <DataGrid
            autoHeight
            rows={displayRows}
            columns={columns}
            pageSize={rowCount}
            loading={loading}
            getRowId={(row) => row.id}
            getRowClassName={(params) =>
              params.row.rowIndex % 2 === 0 ? 'odd-row' : 'even-row'
            }
            sx={{
              maxWidth: '100%',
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
        </Paper>
      </Box>
    </Box>
  );
};

export default MarksList;