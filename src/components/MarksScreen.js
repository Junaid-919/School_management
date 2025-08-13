import React, { useContext,useEffect, useState } from 'react';
import { Box, Button, MenuItem, Select, TextField, Typography, IconButton, Tooltip } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import axios from 'axios';
import SearchIcon from '@mui/icons-material/Search';
import { data } from 'react-router-dom';
import moment from 'moment';
import AuthContext from '../context/AuthContext';
import TeacherNavigationBar from './TeacherNavigationBar';
import HomeIcon from '@mui/icons-material/Home';

const MarksScreen = () => {
  const [grade, setGrade] = useState(null);
  const [section, setSection] = useState(null);
  const [subject, setSubject] = useState(null);
  const [course, setCourse] = useState('')
  const [search, setSearch] = useState('');
  const [exam, setExam] = useState('')
  const [students, setStudents] = useState([]);
  const [originalStudents, setOriginalStudents] = useState([]);
  const [gradeOptions, setGradeOptions] = useState([]);
  const [sectionOptions, setSectionOptions] = useState([]);
  const [subjectOptions, setSubjectOptions] = useState([]);
  const [courseOptions, setCourseOptions] = useState([]);
  const [date, setDate] = useState(moment().format('YYYY-MM-DD'));
  const [maxMarks, setMaxMarks] = useState('');
  const { auth } = useContext(AuthContext);
  const [examMaxMarks, setExamMaxMarks] = useState(null);
  const [examData, setExamData] = useState([]);
  const [role, setRole] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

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
    setRole(auth.role)
  const fetchStudents = async () => {
    if (grade && section && maxMarks !== '') {
      try {
        const token = localStorage.getItem('accessToken');
        const response = await axios.get(
          `http://192.168.1.14:8000/college/api/get_students_by_section_and_grade/?section_id=${section}&grade_id=${grade}&course_id=${course}`,
          {
            headers: {
              Authorization: `Bearer ${auth.access}`,
            },
          }
        );

        const studentsWithMarks = response.data.map((s) => ({
          ...s,
          marks: '',
          max_marks: maxMarks, // inject into each row
        }));

        setStudents(studentsWithMarks);
        setOriginalStudents(studentsWithMarks);
      } catch (error) {
        console.error('Error fetching students:', error);
      }
    }
  };

  fetchStudents();
}, [grade, section, maxMarks]);


 useEffect(() => {
  const fetchExamData = async () => {
    try {
      const response = await axios.get('http://192.168.1.14:8000/college/api/get_exam_data/',
        {
          headers: {
            Authorization: `Bearer ${auth.access}`,
          },
        });
      setExamData(response.data);
    } catch (error) {
      console.error('Error fetching exam data:', error);
    }
  };

  fetchExamData();
}, []);

    useEffect(() => {
    axios.get('http://192.168.1.14:8000/college/api/get_grade_data/',
            { 
              headers:
               { Authorization: `Bearer ${auth.access}` }
               }
              )
      .then(res => setGradeOptions(res.data))
      .catch(err => console.error('Error fetching grades:', err));


    axios.get('http://192.168.1.14:8000/college/api/get_course_data/',
      { 
        headers:
          { Authorization: `Bearer ${auth.access}` }
          }
        )
  .then(res => setCourseOptions(res.data))
  .catch(err => console.error('Error fetching grades:', err));

    axios.get('http://192.168.1.14:8000/college/api/get_section_data/',
         {
           headers: 
           { Authorization: `Bearer ${auth.access}` }
           }
          )
      .then(res => setSectionOptions(res.data))
      .catch(err => console.error('Error fetching sections:', err));
    axios.get('http://192.168.1.14:8000/college/api/get_subject_data/',
      {
           headers: 
           { Authorization: `Bearer ${auth.access}` }
           }
          )
      .then(res => {
        console.log("Subjects API response:", res.data);
        setSubjectOptions(res.data);
      })
      .catch(err => console.error('Error fetching subjects:', err));
  }, []);

  const handleSave = async () => {
    const payload = {
      grade,
      section,
      subject,
      date,
      exam,
      marks: students.map(s => ({
        student_id: s.id,
        marks: s.marks || 0
      }))
    };
    alert("Payload = " + JSON.stringify(payload));
    try {
      const response = await axios.post('http://192.168.1.14:8000/college/api/create_student_marks_data/', 
        payload,
        {
          headers:{
                    Authorization: `Bearer ${auth.access}`, // Replace with your actual token variable
          }
        }
      )
      alert('Marks saved successfully!');
      console.log(response.data);
    } catch (error) {
      console.error('Error saving marks:', error);
      alert('Failed to save marks.');
    }
  };

  const filteredRows = students.filter(
    (row) =>
      row.student_name.toLowerCase().includes(search.toLowerCase()) ||
      row.enrollment_number.includes(search)
  );

  const columns = [
  { field: 'enrollment_number', headerName: 'Roll No', width: 100, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell' },
  { field: 'student_name', headerName: 'Student', flex: 1, headerClassName: 'data-grid-header', cellClassName: 'data-grid-cell' },
  {
    field: 'max_marks',
    headerName: 'Max Marks',
    width: 130,
    headerClassName: 'data-grid-header',
    cellClassName: 'data-grid-cell',
  },
  {
    field: 'marks',
    headerName: 'Marks',
    width: 150,
    headerClassName: 'data-grid-header',
    cellClassName: 'data-grid-cell',
    renderCell: (params) => (
      console.log("student.data:", params.row),
      <TextField
        size="small"
        type="number"
        value={params.row.marks}
        onChange={(e) => {
          const updated = students.map((student) =>
            student.id === params.row.id ? { ...student, marks: e.target.value } : student
          
          );
          setStudents(updated);
        }}
      />
    )
  },
  
];


  const rowCount = 5; 
  const displayRows = students.map((student) => ({
  id: student.id,
  enrollment_number: student.enrollment_number,
  student_name: student.student_name,
  marks: student.marks || '',
  max_marks: maxMarks
}))
     Array.from({ length: rowCount }).map((_, index) => ({
        id: `dummy-${index}`,
        enrollment_number: '',
        student_name: '',
        marks: '',
        rowIndex: index,
      }));
      console.log("displays rows data " +JSON.stringify(displayRows))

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
        <Typography variant="h4" align="center" fontWeight="bold" gutterBottom>
          Marks Screen
        </Typography>

      <Typography variant="h6" gutterBottom>
  Marks fer:
</Typography>

   <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
  <Select
    value={grade}
    onChange={(e) => setGrade(e.target.value)}
    displayEmpty
    size="small"
    sx={{ width: 130 }}
     >
    <MenuItem value="">Grade</MenuItem>
    {gradeOptions.map((item) => (
      <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
    ))}
    </Select>



    <Select
    value={course}
    onChange={(e) => setCourse(e.target.value)}
    displayEmpty
    size="small"
    sx={{ width: 130 }}
     >
    <MenuItem value="">course</MenuItem>
    {courseOptions.map((item) => (
      <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
    ))}
    </Select>


    <Select
    value={exam}
    onChange={(e) => setExam(e.target.value)}
    displayEmpty
    size="small"
    sx={{ width: 130 }}
     >
    <MenuItem value="">exam</MenuItem>
    {examData.map((item) => (
      <MenuItem key={item.id} value={item.id}>{item.exam_type}-{item.subject.subject_name}</MenuItem>
    ))}
    </Select>



     <Select
    value={section}
    onChange={(e) => setSection(e.target.value)}
    displayEmpty
    size="small"
    sx={{ width: 150 }}
     >
    <MenuItem value="">Section</MenuItem>
    {sectionOptions.map((item) => (
      <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
    ))}
     </Select>

    <Select
    value={subject}
onChange={(e) => {
  const selectedId = e.target.value;
  setSubject(selectedId);

  const selectedSubject = subjectOptions.find(s => s.id === selectedId);
  if (selectedSubject) {
    setMaxMarks(selectedSubject.max_marks);
  }
}}
    displayEmpty
    size="small"
       sx={{ width: 185 }}
      >
       <MenuItem value="">Subject</MenuItem>
       {subjectOptions.map((item) => (
        <MenuItem key={item.id} value={item.id}>{item.subject_name}</MenuItem>
         ))}
        </Select>

          <TextField
          type="date"
           size="small"
           value={date}
           onChange={(e) => setDate(e.target.value)}
           sx={{ width: 160 }}
             InputProps={{ inputProps: { max: moment().format('YYYY-MM-DD') } }} // optional: disable future dates
         />
        </Box>


        <Box display="flex" justifyContent="space-between" mb={2}>
          <TextField
            placeholder="Search by name or roll"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ width: '470px' }}
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: 'gray' }} />
            }}
          />
          <Button variant="contained" color="primary" onClick={handleSave}>
            Save Marks
          </Button>
        </Box>

        <DataGrid
          rows={displayRows}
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
      </Box>
    </Box>
  );
};



export default MarksScreen;