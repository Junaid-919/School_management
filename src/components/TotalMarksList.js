// import React, { useContext, useEffect, useState } from 'react';
// import { Box, Typography, Select, MenuItem, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Tooltip } from '@mui/material';
// import axios from 'axios';
// import AuthContext from '../context/AuthContext';
// import NavigationDrawer from './NavigationDrawer';
// import AdminNavigationBar from './AdminNavigationBar';
// import SLNavBar from './SLNavBar';
// import TeacherNavigationBar from './TeacherNavigationBar';
// import HomeIcon from '@mui/icons-material/Home';
// import { Delete, Edit } from '@mui/icons-material';

// const TotalMarksList = () => {
//   const [grade, setGrade] = useState('');
//   const [section, setSection] = useState('');
//   const [course, setCourse] = useState('');
//   const [courseOptions, setCourseOptions] = useState([]);
//   const [gradeOptions, setGradeOptions] = useState([]);
//   const [sectionOptions, setSectionOptions] = useState([]);
//   const [marksData, setMarksData] = useState([]);
//   const {auth} = useContext(AuthContext);
//   const [role, setRole] = useState('');
//   const [drawerOpen, setDrawerOpen] = useState(false);


//   const toggleDrawer = (open) => () => {
//     setDrawerOpen(open);
//   };

//   const renderNavbar = () => {
//     if (role === 'PR') return <NavigationDrawer drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
//     if (role === 'AD') return <AdminNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
//     if (role === 'SL') return <SLNavBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
//     if (role === 'JL') return <TeacherNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
//     return null;
//   };

//   const handleNavbarClick = () => {
//     setDrawerOpen(!drawerOpen); // Toggle drawer open/close state
//   };

//   useEffect(() => {
//     setRole(auth.role)
//     // Fetch grades
//     axios.get('http://127.0.0.1:8000/college/api/get_grade_data/', {
//       headers: { Authorization: `Bearer ${auth.access}` }
//     })
//       .then(res => setGradeOptions(res.data))
//       .catch(err => console.error('Error fetching grades:', err));

//     axios.get('http://127.0.0.1:8000/college/api/list_courses/', {
//       headers: { Authorization: `Bearer ${auth.access}` }
//     })
//         .then(res => setCourseOptions(res.data))
//         .catch(err => console.error('Error fetching grades:', err));
  
//     // Fetch sections
//     axios.get('http://127.0.0.1:8000/college/api/get_section_data/', {
//       headers: { Authorization: `Bearer ${auth.access}` }
//     })
//       .then(res => setSectionOptions(res.data))
//       .catch(err => console.error('Error fetching sections:', err));
//   }, []);

//   useEffect(() => {
//     const fetchMarks = async () => {
//       if (grade && section) {
//         try {
//           const response = await axios.get(`http://127.0.0.1:8000/college/api/get_marks_by_course_section_grade/?section_id=${section}&grade_id=${grade}&course_id=${course}`, {
//             headers: { Authorization: `Bearer ${auth.access}` }
//           })
//           alert("fetch marks = "+JSON.stringify(response.data))
//           // Aggregate marks by student
//           const aggregatedMarks = response.data.reduce((acc, curr) => {
//             const studentId = curr.student;
//             if (!acc[studentId]) {
//               acc[studentId] = {
//                 student_name: curr.student_name,
//                 enrollment_number: curr.enrollment_number,
//                 total_marks: 0,
//                 subject_count: 0
//               };
//             }
//             acc[studentId].total_marks += curr.marks;
//             acc[studentId].subject_count += 1;
//             return acc;
//           }, {});

//           // Convert to array for table display
//           const marksArray = Object.values(aggregatedMarks).map(student => ({
//             ...student,
//             average_marks: (student.total_marks / student.subject_count).toFixed(2)
//           }));
//           setMarksData(marksArray);
//         } catch (error) {
//           console.error('Error fetching marks:', error);
//         }
//       }
//     };

//     fetchMarks();
//   }, [grade, section]);

//   const columns = [

//   ]

//   return (
//     <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4, p: 2 }}>
//             <Box>
//               <Tooltip title="Open Navigation" arrow>
//                 <IconButton
//                   color="primary"
//                   onClick={handleNavbarClick}
//                 >
//                   <HomeIcon sx={{ fontSize: 32 }} />
//                 </IconButton>
//               </Tooltip>
//             </Box>
//             {renderNavbar()}
//       <Box sx={{ width: 700 }}>
//         <Typography variant="h4" align="center" fontWeight="bold" gutterBottom>
//           Total Marks List for Parents' Meeting
//         </Typography>

//         <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
//           <Select
//             value={grade}
//             onChange={(e) => setGrade(e.target.value)}
//             displayEmpty
//             size="small"
//             sx={{ width: 150 }}
//           >
//             <MenuItem value="">Select Grade</MenuItem>
//             {gradeOptions.map((item) => (
//               <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
//             ))}
//           </Select>

//           <Select
//             value={course}
//             onChange={(e) => setCourse(e.target.value)}
//             displayEmpty
//             size="small"
//             sx={{ width: 150 }}
//           >
//             <MenuItem value="">Select course</MenuItem>
//             {courseOptions.map((item) => (
//               <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
//             ))}
//           </Select>

//           <Select
//             value={section}
//             onChange={(e) => setSection(e.target.value)}
//             displayEmpty
//             size="small"
//             sx={{ width: 150 }}
//           >
//             <MenuItem value="">Select Section</MenuItem>
//             {sectionOptions.map((item) => (
//               <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
//             ))}
//           </Select>
//         </Box>

//         <TableContainer component={Paper} sx={{ boxShadow: 3 }}>
//           <Table>
//             <TableHead>
//               <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
//                 <TableCell sx={{ fontWeight: 'bold' }}>Roll No</TableCell>
//                 <TableCell sx={{ fontWeight: 'bold' }}>Student Name</TableCell>
//                 <TableCell sx={{ fontWeight: 'bold' }}>Total Marks</TableCell>
//                 <TableCell sx={{ fontWeight: 'bold' }}>Average Marks</TableCell>
//               </TableRow>
//             </TableHead>
//             <TableBody>
//               {marksData.map((row, index) => (
//                 <TableRow key={index} sx={{ '&:nth-of-type(odd)': { backgroundColor: '#fafafa' } }}>
//                   <TableCell>{row.enrollment_number}</TableCell>
//                   <TableCell>{row.student_name}</TableCell>
//                   <TableCell>{row.total_marks}</TableCell>
//                   <TableCell>{row.average_marks}</TableCell>
//                 </TableRow>
//               ))}
//             </TableBody>
//           </Table>
//         </TableContainer>
//       </Box>
//     </Box>
//   );
// };

// export default TotalMarksList;

import React, { useContext, useEffect, useState } from 'react';
import { Box, Typography, Select, MenuItem, Paper, Tooltip, IconButton } from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import NavigationDrawer from './NavigationDrawer';
import AdminNavigationBar from './AdminNavigationBar';
import SLNavBar from './SLNavBar';
import TeacherNavigationBar from './TeacherNavigationBar';
import HomeIcon from '@mui/icons-material/Home';

const TotalMarksList = () => {
  const [grade, setGrade] = useState('');
  const [section, setSection] = useState('');
  const [course, setCourse] = useState('');
  const [exam, setExam] = useState('');
  const [examOptions, setExamOptions] = useState([]);
  const [courseOptions, setCourseOptions] = useState([]);
  const [gradeOptions, setGradeOptions] = useState([]);
  const [sectionOptions, setSectionOptions] = useState([]);
  const [marksData, setMarksData] = useState([]);
  const {auth} = useContext(AuthContext);
  const [role, setRole] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const toggleDrawer = (open) => () => {
    setDrawerOpen(open);
  };

  const renderNavbar = () => {
    if (role === 'PR') return <NavigationDrawer drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    if (role === 'AD') return <AdminNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    if (role === 'SL') return <SLNavBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    if (role === 'JL') return <TeacherNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    return null;
  };

  const handleNavbarClick = () => {
    setDrawerOpen(!drawerOpen); // Toggle drawer open/close state
  };

  useEffect(() => {
    setRole(auth.role)
    // Fetch grades
    axios.get('http://127.0.0.1:8000/college/api/get_grade_data/', {
      headers: { Authorization: `Bearer ${auth.access}` }
    })
      .then(res => setGradeOptions(res.data))
      .catch(err => console.error('Error fetching grades:', err));

    axios.get('http://127.0.0.1:8000/college/api/list_courses/', {
      headers: { Authorization: `Bearer ${auth.access}` }
    })
        .then(res => setCourseOptions(res.data))
        .catch(err => console.error('Error fetching grades:', err));
  
    // Fetch sections
    axios.get('http://127.0.0.1:8000/college/api/get_section_data/', {
      headers: { Authorization: `Bearer ${auth.access}` }
    })
      .then(res => setSectionOptions(res.data))
      .catch(err => console.error('Error fetching sections:', err));


      axios.get('http://127.0.0.1:8000/college/api/get_exam_data/', {
        headers: { Authorization: `Bearer ${auth.access}` }
      })
        .then(res => setExamOptions(res.data))
        .catch(err => console.error('Error fetching sections:', err));
  }, []);

  useEffect(() => {
    const fetchMarks = async () => {
      if (grade && section) {
        try {
          const response = await axios.get(`http://127.0.0.1:8000/college/api/get_marks_by_course_section_grade/?exam_id${exam}`, {
            headers: { Authorization: `Bearer ${auth.access}` }
          })
          alert("fetch marks = "+JSON.stringify(response.data))
          // Aggregate marks by student
          const aggregatedMarks = response.data.reduce((acc, curr) => {
            const studentId = curr.student;
            if (!acc[studentId]) {
              acc[studentId] = {
                student_name: curr.student_name,
                enrollment_number: curr.enrollment_number,
                total_marks: 0,
                subject_count: 0
              };
            }
            acc[studentId].total_marks += curr.marks;
            acc[studentId].subject_count += 1;
            return acc;
          }, {});
          alert("aggregatedmarks = "+ JSON.stringify(aggregatedMarks))

          // Convert to array for table display
          const marksArray = Object.values(aggregatedMarks).map(student => ({
            ...student,
            average_marks: (student.total_marks / student.subject_count).toFixed(2)
          }));
          console.log("marks array = "+JSON.stringify(marksArray))
          setMarksData(marksArray);
        } catch (error) {
          console.error('Error fetching marks:', error);
        }
      }
    };

    fetchMarks();
  }, [grade, section, course, auth.access]);

  const columns = [
    {
      field: 'enrollment_number',
      headerName: 'Roll No',
      width: 180,
      headerClassName: 'data-grid-header',
      cellClassName: 'data-grid-cell',
      renderCell: (params) => {console.log("params = ", params)
        return params},
    },
    {
      field: 'student_name',
      headerName: 'Student Name',
      width: 250,
      headerClassName: 'data-grid-header',
      cellClassName: 'data-grid-cell',
      renderCell: (params) => <span>{params.value}</span>,
    },
    {
      field: 'total_marks',
      headerName: 'Total Marks',
      width: 150,
      headerClassName: 'data-grid-header',
      cellClassName: 'data-grid-cell',
      renderCell: (params) => <span>{params.value}</span>,
    },
    {
      field: 'average_marks',
      headerName: 'Average Marks',
      width: 150,
      headerClassName: 'data-grid-header',
      cellClassName: 'data-grid-cell',
      renderCell: (params) => <span>{params.value}</span>,
    },
  ];

  const displayRows = marksData.map((row, index) => ({
    id: index,
    enrollment_number: row.enrollment_number,
    student_name: row.student_name,
    total_marks: row.total_marks,
    average_marks: row.average_marks,
    rowIndex: index,
  }));
  console.log("datagrid = "+JSON.stringify( marksData))

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4, p: 2 }}>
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
      <Box sx={{ width: 700 }}>
        <Typography variant="h4" align="center" fontWeight="bold" gutterBottom>
          Total Marks List for Parents' Meeting
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <Select
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            displayEmpty
            size="small"
            sx={{ width: 150 }}
          >
            <MenuItem value="">Select Grade</MenuItem>
            {gradeOptions.map((item) => (
              <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
            ))}
          </Select>

          <Select
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            displayEmpty
            size="small"
            sx={{ width: 150 }}
          >
            <MenuItem value="">Select course</MenuItem>
            {courseOptions.map((item) => (
              <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
            ))}
          </Select>

          <Select
            value={section}
            onChange={(e) => setExam(e.target.value)}
            displayEmpty
            size="small"
            sx={{ width: 150 }}
          >
            <MenuItem value="">Select Exam</MenuItem>
            {examOptions.map((item) => (
              <MenuItem key={item.id} value={item.id}>{item.exam_type +" - "}{item.subject.subject_name}</MenuItem>
            ))}
          </Select>

          <Select
            value={section}
            onChange={(e) => setSection(e.target.value)}
            displayEmpty
            size="small"
            sx={{ width: 150 }}
          >
            <MenuItem value="">Select Section</MenuItem>
            {sectionOptions.map((item) => (
              <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
            ))}
          </Select>
        </Box>

        <Paper elevation={3} sx={{ p: 2, width: 700, maxWidth: '95%' }}>
          <DataGrid
            autoHeight
            rows={displayRows}
            columns={columns}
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

export default TotalMarksList;