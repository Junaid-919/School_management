import React, { useContext, useEffect, useState } from 'react';
import { Box, Typography,FormControl,InputLabel, Paper, Select, MenuItem, TextField, IconButton, Tooltip } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import axios from 'axios';
import moment from 'moment';
import AuthContext from '../context/AuthContext';
import NavigationDrawer from './NavigationDrawer';
import AdminNavigationBar from './AdminNavigationBar';
import SLNavBar from './SLNavBar';
import TeacherNavigationBar from './TeacherNavigationBar';
import HomeIcon from '@mui/icons-material/Home';

const AttendanceList = () => {
  const [grade, setGrade] = useState(null);
  const [section, setSection] = useState(null);
  const [course, setCourse] = useState(null);
  const [date, setDate] = useState(moment().format('YYYY-MM-DD'));
  
  const [search, setSearch] = useState('');
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [attendanceCounts, setAttendanceCounts] = useState({
    present: 0,
    absent: 0,
    leave: 0,
  });
  const [gradeOptions, setGradeOptions] = useState([]);
  const [sectionOptions, setSectionOptions] = useState([]);
  const [courseOptions, setCourseOptions] = useState([]);
   const today = moment().format('YYYY-MM-DD');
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
    setRole(auth.role);
    const fetchStudents = async () => {
      try {
        const response = await axios.get(
          `http://192.168.1.14:8000/college/api/get_attendance_by_course_section_grade/?section_id=${section}&grade_id=${grade}${date ? `&date=${date}` : ''}`, {
            headers: { Authorization: `Bearer ${auth.access}` }
          });
        const studentData = response.data;
        console.log("attendence data = "+JSON.stringify(studentData))

        // Calculate attendance counts
        const counts = studentData.reduce(
          (acc, student) => {
            if (student.attendance === 'present') acc.present += 1;
            else if (student.attendance === 'absent') acc.absent += 1;
            else if (student.attendance === 'leave') acc.leave += 1;
            return acc;
          },
          { present: 0, absent: 0, leave: 0 }
        );

        setStudents(studentData);
        setAttendanceCounts(counts);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching attendance data:', error);
        setLoading(false);
      }
    };

    fetchStudents();
  }, [grade, section, course, date]);
// const columns = [
//   {
//     field: 'student',
//     headerName: 'Roll No',
//     width: 150,
//     headerClassName: 'data-grid-header',
//     cellClassName: 'data-grid-cell',
//     renderCell: (params) => {
//       console.log('Enrollment params:', params);
//       return <strong>{params.value}</strong>;
//     },
//   },
//   {
//     field: 'student',
//     headerName: 'Student Name',
//     width: 180,
//     headerClassName: 'data-grid-header',
//     cellClassName: 'data-grid-cell',
//     renderCell: (params) => {
//       console.log('Student Name: ', params);
//       return <span>{params.value}</span>;
//     },
//   },
//   {
//     field: 'attendance',
//     headerName: 'Attendance',
//     width: 130,
//     headerClassName: 'data-grid-header',
//     cellClassName: 'data-grid-cell',
//     renderCell: (params) => {
//       console.log('Attendance Row:', params.row.attendance);
//       return (
//         <span style={{  }}>
//           {params.value}
//         </span>
//       );
//     },
//   },
// ];
 useEffect(() => {
    axios.get('http://192.168.1.14:8000/college/api/get_grade_data/', {
      headers: { Authorization: `Bearer ${auth.access}` }
    })
      .then(res => setGradeOptions(res.data))
      .catch(err => console.error('Error fetching grades:', err));

    axios.get('http://192.168.1.14:8000/college/api/get_section_data/', {
      headers: { Authorization: `Bearer ${auth.access}` }
    })
      .then(res => setSectionOptions(res.data))
      .catch(err => console.error('Error fetching sections:', err));

    axios.get('http://192.168.1.14:8000/college/api/get_course_data/', {
      headers: { Authorization: `Bearer ${auth.access}` }
    })
      .then(res => {
        console.log('Courses API response:', res.data);
        setCourseOptions(res.data);
      })
      .catch(err => console.error('Error fetching courses:', err));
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
    field: 'student',
    headerName: 'Student Name',
    width: 250,
    headerClassName: 'data-grid-header',
    cellClassName: 'data-grid-cell',
    renderCell: (params) => {
      console.log('Student Name value:', params.row.student_name);
      return <span>{params.row.student_name}</span>;  // Safely access nested data
    },
  },
  {
    field: 'attendance',
    headerName: 'Attendance',
    width: 270,
    headerClassName: 'data-grid-header',
    cellClassName: 'data-grid-cell',
    renderCell: (params) => {
      console.log('Attendance:', params.row.attendance);
      return (
        <span style={{ }}>
          {params.value}
        </span>
      );
    },
  },
];



  const rowCount = 5;
  const rows =

      students.map((student, index) => ({
          id: student.id,
          enrollment_number: student.student.enrollment_number,
          student_name: student.student.student_name,
          attendance: student.attendance || 'not_marked',
        }))
        console.log("rows" +JSON.stringify(rows))
    //   : Array.from({ length: rowCount }).map((_, index) => ({
    //       id: `dummy-${index}`,
    //       enrollment_number: '',
    //       student_name: '',
    //       attendance: '',
    //       rowIndex: index,
    //     }));
        // console.log("rows" +JSON.stringify(rows))



  return (
    <Box sx={{ p: 3 }}>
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
      <Typography align="center" variant="h5" gutterBottom sx={{ fontWeight: 'bold' }}>
        Attendance Summary
      </Typography>
<Typography  align="center" variant="h6" gutterBottom>
          Attendance fer:
          <FormControl sx={{ width: 100, mr: 1 }} size="small">
                     <InputLabel>Grade</InputLabel>

          <Select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            displayEmpty
            size="small"
          >
            <MenuItem value="">Grade</MenuItem>
            {gradeOptions.map((item) => (
              <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
            ))}
          </Select>
</FormControl>
         <FormControl sx={{ width: 100, mr: 1 }} size="small">
                     <InputLabel>Section</InputLabel>
                     <Select
                       value={section}
                       onChange={(e) => setSection(e.target.value)}
                       displayEmpty
                       variant="outlined"
                       size="small"
                     >
                       <MenuItem value="">Section</MenuItem>
                       {sectionOptions.map((item) => (
                         <MenuItem key={item.id} value={item.id}>
                           {item.name}
                         </MenuItem>
                       ))}
                     </Select>
                   </FormControl>
         <FormControl sx={{ width: 100, mr: 1 }} size="small">
            <InputLabel>course</InputLabel>
            <Select
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              displayEmpty
              variant="outlined"
              size="small"
            >
              <MenuItem value=""></MenuItem>
              {courseOptions.map((item) => (
                <MenuItem key={item.id} value={item.id}>
                  {item.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            type="date"
            size="small"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </Typography>

      <Typography align="center" variant="h6" gutterBottom>
        Present: {attendanceCounts.present} | Absent: {attendanceCounts.absent} | Leave: {attendanceCounts.leave}
      </Typography>
<Box
  sx={{
    width: '100%', // Full width of parent
    display: 'flex',
    justifyContent: 'center',
    mt: 4, // margin top
  }}
>
      <Paper elevation={3} sx={{ p: 2,width:700, maxWidth:'95%' }}>
        <DataGrid
          autoHeight
          rows={rows}
          columns={columns}
          pageSize={rowCount}
          loading={loading}
          getRowId={(row) => row.id}
          getRowClassName={(params) => (params.indexRelativeToCurrentPage % 2 === 0 ? 'even-row' : 'odd-row')}
          sx={{
            '& .data-grid-header': {
              backgroundColor: '#FF6E00',
              fontSize: '0.875rem',
              fontWeight: 'bold',
            },
            '& .odd-row': {
              backgroundColor: '#FDAE44',
              '&:hover': {
                backgroundColor: '#FDAE44 !important',
              },
            },
            '& .even-row': {
              backgroundColor: '#FAB972',
              '&:hover': {
                backgroundColor: '#FAB972 !important',
              },
            },
            '& .MuiDataGrid-row': {
              minHeight: '36px !important',
              maxHeight: '36px !important',
            },
            '& .MuiDataGrid-virtualScroller': {
              scrollbarWidth: 'thin',
              overflowX: 'hidden',
              '&::-webkit-scrollbar': {
                width: '6px',
                height: '6px',
              },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: '#888',
                borderRadius: '3px',
              },
              '&::-webkit-scrollbar-track': {
                backgroundColor: '#f1f1f1',
              },
            },
            '& .MuiDataGrid-virtualScrollerContent': {
              backgroundColor: '#fff',
            },
            height: 400,
            overflowX: 'hidden',
            boxSizing: 'border-box',
            width: '100%',
          }}
        />
      </Paper>
    </Box>
    </Box>
  );
};

export default AttendanceList;