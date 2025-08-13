import React, { useState, useEffect, useContext } from 'react';
import {
  Box, Grid, Typography, Paper, Stack, Button, Accordion, AccordionSummary, AccordionDetails,
  Tabs, Tab, Table, TableHead, TableRow, TableCell, TableBody, FormControl, InputLabel,
  Select, MenuItem, CircularProgress, AppBar, Toolbar, IconButton, Drawer, List, ListItem, Dialog, DialogTitle,
  DialogContent, TextField
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import HomeIcon from '@mui/icons-material/Home';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import { PersonAdd, EventNote, AssignmentTurnedIn, Email, Edit, Visibility, AddTask } from '@mui/icons-material';
import { Bar, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend } from 'chart.js';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import TabPanel from './TabPanel';
import AuthContext from '../context/AuthContext';
import AdminNavigationBar from './AdminNavigationBar';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend);

const AdministrationDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [teacherId, setTeacherId] = useState(null);


  const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getPreviousDates = (date, days) => {
    const dates = [];
    const currentDate = new Date(date);
    for (let i = 0; i < days; i++) {
      const prevDate = new Date(currentDate);
      prevDate.setDate(currentDate.getDate() - i);
      const year = prevDate.getFullYear();
      const month = String(prevDate.getMonth() + 1).padStart(2, '0');
      const day = String(prevDate.getDate()).padStart(2, '0');
      dates.push(`${year}-${month}-${day}`);
    }
    return dates.reverse(); // Reverse to show oldest to newest
  };

  const formatEventDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  };

  const formatChartDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  };

  const [selectedDate, setSelectedDate] = useState(getCurrentDate());
  const [courseId, setCourseId] = useState('');
  const [gradeId, setGradeId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [studentData, setStudentData] = useState({
    totalStrength: 0,
    absents: 0,
    onLeave: 0,
    present: 0,
  });
  const [studentChartDataArray, setStudentChartDataArray] = useState([]);
  const [courseData, setCourseData] = useState([]);
  const [gradeData, setGradeData] = useState([]);
  const [sectionData, setSectionData] = useState([]);
  const [teacherData, setTeacherData] = useState({
    totalStaff: 0,
    absents: 0,
    onLeave: 0,
    present: 0,
  });
  const [feesData, setFeesData] = useState({
    totalFees: 0,
    totalPaid: 0,
    pendingFees: 0,
  });
  const [studentsData, setStudents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  const [actionRequired, setActionRequired] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openAnnouncementForm, setOpenAnnouncementForm] = useState(false);
  const [openStudentList, setOpenStudentList] = useState(false);
  const [openActionDialog, setOpenActionDialog] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);
  const [tabIndex, setTabIndex] = useState(0);
  const {auth} = useContext(AuthContext);

  const getYearName = () => {
    const grade = gradeData.find((item) => item.id === parseInt(gradeId));
    return grade ? grade.name : 'All Years';
  };

  const CheckInOut = ({ teacherId }) => {
    const [isCheckedIn, setIsCheckedIn] = useState(
      () => JSON.parse(localStorage.getItem('isCheckedIn')) || false
    );
    const [dailyLoginId, setDailyLoginId] = useState(
      () => localStorage.getItem('dailyLoginId') || null
    );
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    
      // Save state changes to localStorage
    useEffect(() => {
      localStorage.setItem('isCheckedIn', JSON.stringify(isCheckedIn));
    }, [isCheckedIn]);
    
    useEffect(() => {
      if (dailyLoginId) {
        localStorage.setItem('dailyLoginId', dailyLoginId);
      } else {
        localStorage.removeItem('dailyLoginId');
      }
    }, [dailyLoginId]);
    
    const handleCheckIn = async () => {
      setLoading(true);
      setError(null);
      try {
        const now = new Date();
        const date = now.toISOString().split('T')[0];
        const time = now.toTimeString().split(' ')[0];
    
        const response = await axios.post(
          'http://127.0.0.1:8000/college/api/create_login_data/',
          {
            login_date: date,
            login_time: time,
            user: teacherId
          },
          {
            headers: { Authorization: `Bearer ${auth.access}` }
          }
        );
        setDailyLoginId(response.data.id);
        setIsCheckedIn(true);
      } catch (err) {
        setError('Failed to record check-in. Please try again.');
        console.error('Check-in error:', err);
      } finally {
        setLoading(false);
      }
    };
    
    const handleCheckOut = async () => {
      setLoading(true);
      setError(null);
      try {
        const now = new Date();
        const time = now.toTimeString().split(' ')[0];
  
        await axios.put(
          `http://127.0.0.1:8000/college/api/update_login_data/${dailyLoginId}/`,
          {
            logout_time: time,
            user: teacherId
          },
          {
            headers: { Authorization: `Bearer ${auth.access}` }
          }
        );
        setIsCheckedIn(false);
        setDailyLoginId(null);
      } catch (err) {
        setError('Failed to record check-out. Please try again.');
        console.error('Check-out error:', err);
      } finally {
        setLoading(false);
      }
    };
    
    return (
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
        <Button
          variant="contained"
          color="primary"
          onClick={handleCheckIn}
          disabled={isCheckedIn || loading}
        >
          {loading && isCheckedIn === false ? (
            <CircularProgress size={24} />
          ) : (
            'Check In'
          )}
        </Button>
        <Button
          variant="contained"
          color="secondary"
          onClick={handleCheckOut}
          disabled={!isCheckedIn || loading}
        >
          {loading && isCheckedIn === true ? (
            <CircularProgress size={24} />
          ) : (
            'Check Out'
          )}
        </Button>
        {error && <Typography color="error">{error}</Typography>}
      </Box>
    );
  };

  useEffect(() => {
    setLoading(true);
    setError(null);

    const fetchData = async () => {
      try {
                const authRes = await axios.get('http://127.0.0.1:8000/college/api/LoggedinprofileView/', 
                  {
                    headers : {Authorization: `Bearer ${auth.access}`}
                  });
                setTeacherId(authRes.data.id);
        const courseRes = await axios.get(`http://127.0.0.1:8000/college/api/list_courses/`,
          {
            headers: {Authorization: `Bearer ${auth.access}`}
          })
        setCourseData(courseRes.data);

        const gradeRes = await axios.get(`http://127.0.0.1:8000/college/api/get_grade_data/`,
          {
            headers: {Authorization: `Bearer ${auth.access}`}
          });
        setGradeData(gradeRes.data);

        const sectionRes = await axios.get(`http://127.0.0.1:8000/college/api/get_section_data/`,
          {
            headers: {Authorization: `Bearer ${auth.access}`}
          });
        setSectionData(sectionRes.data);

        const dates = getPreviousDates(selectedDate, 4);
        const studentDataArray = [];
        let latestStudentData = null;

        for (const date of dates) {
          const queryParams = new URLSearchParams();
          queryParams.append('date', date);
          if (courseId) queryParams.append('course_id', courseId);
          if (gradeId) queryParams.append('grade_id', gradeId);
          if (sectionId) queryParams.append('section_id', sectionId);
          const queryString = queryParams.toString();

          const studentRes = await axios.get(
            `http://127.0.0.1:8000/college/api/get_all_students_summary/${queryString ? `?${queryString}` : ''}`
            ,
            {
              headers: {Authorization: `Bearer ${auth.access}`}
            });
          if (studentRes.data.error) throw new Error(studentRes.data.error);

          studentDataArray.push({
            date,
            totalStrength: studentRes.data.totalStrength,
            present: studentRes.data.present,
            absents: studentRes.data.absent,
            onLeave: studentRes.data.onLeave,
            studentList: studentRes.data.studentList || [],
          });

          if (date === selectedDate) {
            latestStudentData = {
              totalStrength: studentRes.data.totalStrength,
              present: studentRes.data.present,
              absents: studentRes.data.absent,
              onLeave: studentRes.data.onLeave,
              studentList: studentRes.data.studentList || [],
            };
          }
        }

        const queryParams = new URLSearchParams();
        if (selectedDate) queryParams.append('date', selectedDate);
        if (courseId) queryParams.append('course_id', courseId);
        if (gradeId) queryParams.append('grade_id', gradeId);
        if (sectionId) queryParams.append('section_id', sectionId);
        const queryString = queryParams.toString();

        const teacherRes = await axios.get(
          `http://127.0.0.1:8000/college/api/teacher_attendance_summary/${queryString ? `?${queryString}` : ''}`,
          {
            headers: {Authorization: `Bearer ${auth.access}`}
          });
        if (teacherRes.data.error) throw new Error(teacherRes.data.error);

        const feeRes = await axios.get(
          `http://127.0.0.1:8000/college/api/fees_summary_view/${queryString ? `?${queryString}` : ''}`
          ,
          {
            headers: {Authorization: `Bearer ${auth.access}`}
          });
        if (feeRes.data.error) throw new Error(feeRes.data.error);

        const announcementsRes = await axios.get(
          `http://127.0.0.1:8000/college/api/get_announcement_data/`
          ,
          {
            headers: {Authorization: `Bearer ${auth.access}`}
          });
        if (announcementsRes.data.error) throw new Error(announcementsRes.data.error);

        const upcomingEventsRes = await axios.get(
          `http://127.0.0.1:8000/college/api/get_upcoming_events/`
          ,
          {
            headers: {Authorization: `Bearer ${auth.access}`}
          });
        if (upcomingEventsRes.data.error) throw new Error(upcomingEventsRes.data.error);

        const actionRequiredRes = await axios.get(
          `http://127.0.0.1:8000/college/api/get_action_required/${queryString ? `?${queryString}` : ''}`
          ,
          {
            headers: {Authorization: `Bearer ${auth.access}`}
          });
        if (actionRequiredRes.data.error) throw new Error(actionRequiredRes.data.error);

        setStudentData(latestStudentData || {
          totalStrength: 0,
          present: 0,
          absents: 0,
          onLeave: 0,
        });
        setStudentChartDataArray(studentDataArray);
        setStudents(latestStudentData ? latestStudentData.studentList : []);
        setTeacherData(teacherRes.data);
        setFeesData(feeRes.data);
        setAnnouncements(announcementsRes.data);
        setUpcomingEvents(upcomingEventsRes.data);
        setActionRequired(actionRequiredRes.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setError(error.message || 'Failed to load data. Please try again later.');
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedDate, courseId, gradeId, sectionId, location]);

  const toggleDrawer = (open) => () => setDrawerOpen(open);
  const handleLogout = () => console.log('Logout clicked');
  const handleOpenAnnouncementForm = () => setOpenAnnouncementForm(true);
  const handleCloseAnnouncementForm = () => setOpenAnnouncementForm(false);
  const handleOpenStudentList = () => setOpenStudentList(true);
  const handleCloseStudentList = () => setOpenStudentList(false);
  const handleOpenEventForm = (event = null) => navigate('/eventform', { state: { event } });
  const handleOpenActionDialog = (action) => {
    setSelectedAction(action);
    setOpenActionDialog(true);
  };
  const handleCloseActionDialog = () => {
    setSelectedAction(null);
    setOpenActionDialog(false);
  };
  const handleOpenActionForm = (action = null) => navigate('/actionform', { state: { action } });
  const handleTabChange = (event, newValue) => setTabIndex(newValue);

  const getActionIcon = (actionType) => {
    switch (actionType) {
      case 'TC_APPROVAL':
        return '🎓';
      case 'FEE_DUE':
        return '💰';
      case 'DISCIPLINARY':
        return '❌';
      default:
        return '🚨';
    }
  };

  const StudentStatsCard = ({ totalStrength, absents, onLeave, present }) => (
    <Box>
      <Typography variant="body2">✅ Present: {present}</Typography>
      <Typography variant="body2">❌ Absent: {absents}</Typography>
      <Typography variant="body2">🏖️ On Leave: {onLeave}</Typography>
      <Typography variant="body2">📊 Total Strength: {totalStrength}</Typography>
    </Box>
  );
  
  const TeacherStatsCard = ({ totalStaff, absents, onLeave, present }) => (
    <Box>
      <Typography variant="body2">✅ Present: {present}</Typography>
      <Typography variant="body2">❌ Absent: {absents}</Typography>
      <Typography variant="body2">🏖️ On Leave: {onLeave}</Typography>
      <Typography variant="body2">📊 Total Staff: {totalStaff}</Typography>
    </Box>
  );
  
  const FeesStatsCard = ({ totalFees, totalPaid, pendingFees }) => (
    <Box>
      <Typography variant="body2">💰 Total Fees: ₹{totalFees?.toLocaleString('en-IN')}</Typography>
      <Typography variant="body2">✅ Total Paid: ₹{totalPaid?.toLocaleString('en-IN')}</Typography>
      <Typography variant="body2">⏳ Pending Fees: ₹{pendingFees?.toLocaleString('en-IN')}</Typography>
    </Box>
  );
  
  const AnnouncementForm = ({ open, onClose }) => {
    const [formData, setFormData] = useState({
      announcement_creator: '',
      announcement_headline: '',
      announcement_description: ''
    });
  
    const handleInputChange = (e) => {
      const { name, value } = e.target;
      setFormData({ ...formData, [name]: value });
    };
  
    const handleSubmit = async (e) => {
      e.preventDefault();
      try {
        await axios.post('http://127.0.0.1:8000/college/api/create_announcement_data/', formData, {
          headers:{
            Authorization:`Bearer ${auth.access}`
          }
        });
        setFormData({ announcement_creator: '', announcement_headline: '', announcement_description: '' });
        onClose();
      } catch (error) {
        console.error('Error saving announcement:', error);
      }
    };
  
    return (
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle>Add Announcement</DialogTitle>
        <DialogContent>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  size="small"
                  label="Announcement Creator"
                  variant="standard"
                  name="announcement_creator"
                  value={formData.announcement_creator}
                  onChange={handleInputChange}
                  required
                />
                <TextField
                  fullWidth
                  size="small"
                  label="Headline"
                  variant="standard"
                  name="announcement_headline"
                  value={formData.announcement_headline}
                  onChange={handleInputChange}
                  required
                  sx={{ mt: 2 }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  size="small"
                  label="Description"
                  variant="standard"
                  name="announcement_description"
                  value={formData.announcement_description}
                  onChange={handleInputChange}
                  multiline
                  rows={4}
                  required
                />
                <Grid container spacing={2} sx={{ mt: 2 }}>
                  <Grid item>
                    <Button type="submit" variant="contained" color="primary">Submit</Button>
                  </Grid>
                  <Grid item>
                    <Button variant="outlined" onClick={onClose}>Cancel</Button>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </form>
        </DialogContent>
      </Dialog>
    );
  };
  
  const StudentListDialog = ({ open, onClose, students, year }) => {
    const [filter, setFilter] = useState('totalStrength');
    const filteredStudents = students.filter(student =>
      filter === 'totalStrength' || student.status.toLowerCase() === filter.toLowerCase()
    );
  
    return (
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle>Student List ({year})</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mb: 2 }}>
            <InputLabel id="filter-label">Filter By</InputLabel>
            <Select
              labelId="filter-label"
              value={filter}
              label="Filter By"
              onChange={(e) => setFilter(e.target.value)}
            >
              <MenuItem value="totalStrength">Total Strength</MenuItem>
              <MenuItem value="present">Present</MenuItem>
              <MenuItem value="absent">Absents</MenuItem>
              <MenuItem value="leave">On Leave</MenuItem>
            </Select>
          </FormControl>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Group</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student, index) => (
                  <TableRow key={index}>
                    <TableCell>{student.name}</TableCell>
                    <TableCell>{student.group}</TableCell>
                    <TableCell>{student.status}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3}>No students found for this filter.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          <Button variant="outlined" onClick={onClose} sx={{ mt: 2 }}>Close</Button>
        </DialogContent>
      </Dialog>
    );
  };
  
  const ActionRequiredDialog = ({ open, onClose, action }) => {
    if (!action) return null;
    return (
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle>Action Required Details</DialogTitle>
        <DialogContent>
          <Typography variant="body1">Student ID: {action.student.enrollment_number}</Typography>
          <Typography variant="body1">Name: {action.student.student_name}</Typography>
          <Typography variant="body1">Action: {action.action_type}</Typography>
          <Typography variant="body1">Details: {action.details}</Typography>
          {action.due_date && (
            <Typography variant="body1">
              Due Date: {new Date(action.due_date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
            </Typography>
          )}
          <Button variant="outlined" onClick={onClose} sx={{ mt: 2 }}>Close</Button>
        </DialogContent>
      </Dialog>
    );
  };
  

  const studentChartData = {
    labels: studentChartDataArray.map(data => formatChartDate(data.date)),
    datasets: [
      {
        label: 'Present',
        data: studentChartDataArray.map(data => data.present),
        backgroundColor: '#4caf50',
      },
      {
        label: 'Absent',
        data: studentChartDataArray.map(data => data.absents),
        backgroundColor: '#f44336',
      },
      {
        label: 'On Leave',
        data: studentChartDataArray.map(data => data.onLeave),
        backgroundColor: '#ff9800',
      },
    ],
  };

  const studentChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: `Student Statistics (${getYearName()})` },
    },
    scales: {
      x: {
        stacked: true,
        title: { display: true, text: 'Date' },
      },
      y: {
        stacked: true,
        beginAtZero: true,
        title: { display: true, text: 'Count' },
        ticks: { callback: (value) => value?.toLocaleString('en-IN') },
      },
    },
  };

  const teacherChartData = {
    labels: [selectedDate || 'Selected Date'],
    datasets: [
      {
        label: 'Present',
        data: [teacherData.present],
        backgroundColor: '#4caf50',
      },
      {
        label: 'Absent',
        data: [teacherData.absents],
        backgroundColor: '#f44336',
      },
      {
        label: 'On Leave',
        data: [teacherData.onLeave],
        backgroundColor: '#ff9800',
      },
    ],
  };

  const teacherChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: `Teacher Statistics (${getYearName()})` },
    },
    scales: {
      x: {
        stacked: true,
        title: { display: true, text: 'Date' },
      },
      y: {
        stacked: true,
        beginAtZero: true,
        title: { display: true, text: 'Count' },
        ticks: { callback: (value) => value?.toLocaleString('en-IN') },
      },
    },
  };

  const feesChartData = {
    labels: [selectedDate || 'Selected Date'],
    datasets: [
      {
        label: 'Expected Fees (₹)',
        data: [feesData.totalFees],
        borderColor: '#ff9800',
        backgroundColor: '#ff9800',
        borderDash: [5, 5],
        pointRadius: 6,
        pointHoverRadius: 8,
        fill: false,
        tension: 0.4,
      },
      {
        label: 'Collected Fees (₹)',
        data: [feesData.totalPaid],
        borderColor: '#3f51b5',
        backgroundColor: '#3f51b5',
        pointRadius: 6,
        pointHoverRadius: 8,
        fill: false,
        tension: 0.4,
      },
    ],
  };

  const feesChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: `Fee Collection Statistics (${getYearName()})` },
      tooltip: {
        callbacks: {
          label: (context) => `${context.dataset.label}: ₹${context.raw?.toLocaleString('en-IN')}`,
        },
      },
    },
    scales: {
      x: { title: { display: true, text: 'Date' } },
      y: {
        beginAtZero: true,
        title: { display: true, text: 'Amount (₹)' },
        ticks: { callback: (value) => `₹${value?.toLocaleString('en-IN')}` },
      },
    },
  };

  return (
    <Box sx={{ p: 1, maxWidth: '100vw', overflowX: 'hidden' }}>
      <AppBar position="static">
        <Toolbar sx={{ flexWrap: 'wrap', gap: 1 }}>
          <IconButton color="inherit" onClick={toggleDrawer(true)} sx={{ mr: 1 }}>
            <HomeIcon />
          </IconButton>
          <Typography variant="h6" sx={{ mr: 1, flexShrink: 0 }}>Welcome Principal</Typography>
          <FormControl sx={{ minWidth: 100, mr: 1 }} size="small">
            <InputLabel id="grade-label">Year</InputLabel>
            <Select
              labelId="grade-label"
              value={gradeId}
              label="Year"
              onChange={(e) => setGradeId(e.target.value)}
            >
              <MenuItem value="">All Years</MenuItem>
              {gradeData.map((item) => (
                <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: 100, mr: 1 }} size="small">
            <InputLabel id="course-label">Course</InputLabel>
            <Select
              labelId="course-label"
              value={courseId}
              label="Course"
              onChange={(e) => setCourseId(e.target.value)}
            >
              <MenuItem value="">All Courses</MenuItem>
              {courseData.map((item) => (
                <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: 100, mr: 1 }} size="small">
            <InputLabel id="section-label">Section</InputLabel>
            <Select
              labelId="section-label"
              value={sectionId}
              label="Section"
              onChange={(e) => setSectionId(e.target.value)}
            >
              <MenuItem value="">All Sections</MenuItem>
              {sectionData.map((item) => (
                <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            sx={{ mr: 1, width: 150 }}
            size="small"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            label="Date"
          />
          <Box sx={{ flexGrow: 1 }} />
          <IconButton color="inherit" onClick={handleLogout}>
            <PowerSettingsNewIcon />
          </IconButton>
        </Toolbar>
      </AppBar>
      <Paper elevation={2} sx={{ p: 1, mb: 2 }}>
        {/* <Typography variant="subtitle1" gutterBottom>⚡ Quick Actions</Typography> */}
        <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
          <CheckInOut teacherId={teacherId} />
          <Button variant="outlined" startIcon={<PersonAdd />} onClick={handleOpenStudentList} size="small">
            View Students
          </Button>
          <Button variant="outlined" startIcon={<EventNote />} onClick={() => handleOpenEventForm()} size="small">
            Schedule Event
          </Button>
          <Button variant="outlined" startIcon={<AssignmentTurnedIn />} size="small">Mark Attendance</Button>
          <Button variant="outlined" startIcon={<Email />} onClick={handleOpenAnnouncementForm} size="small">
            Add Announcement
          </Button>
          <Button variant="outlined" startIcon={<AddTask />} onClick={() => handleOpenActionForm()} size="small">
            Create Action
          </Button>
        </Stack>
      </Paper>
      {loading ? (
        <CircularProgress sx={{ alignSelf: 'center', mt: 2 }} />
      ) : error ? (
        <Typography color="error" variant="body1" sx={{ textAlign: 'center', mt: 2 }}>
          {error}
        </Typography>
      ) : (
        <Grid container spacing={1}>
          <Grid item xs={12} md={4}sx={{ maxWidth: 300 }}>
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="subtitle1">📊 Student Summary</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <StudentStatsCard
                  totalStrength={studentData.totalStrength}
                  absents={studentData.absents}
                  onLeave={studentData.onLeave}
                  present={studentData.present}
                />
              </AccordionDetails>
            </Accordion>
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="subtitle1">👩‍🏫 Teachers Summary</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <TeacherStatsCard
                  totalStaff={teacherData.totalStaff}
                  absents={teacherData.absents}
                  onLeave={teacherData.onLeave}
                  present={teacherData.present}
                />
              </AccordionDetails>
            </Accordion>
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="subtitle1">💰 Fees Summary</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <FeesStatsCard
                  totalFees={feesData.totalFees}
                  totalPaid={feesData.totalPaid}
                  pendingFees={feesData.pendingFees}
                />
              </AccordionDetails>
            </Accordion>
            
            
          </Grid>
          <Grid item xs={12} md={4} maxWidth='300px'>
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="subtitle1">📋 Student List</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Name</TableCell>
                      <TableCell>Group</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {studentsData.length > 0 ? (
                      studentsData.slice(0, 5).map((student, index) => (
                        <TableRow key={index}>
                          <TableCell>{student.name}</TableCell>
                          <TableCell>{student.group}</TableCell>
                          <TableCell>{student.status}</TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={3}>No students available.</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </AccordionDetails>
            </Accordion>
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="subtitle1">📅 Upcoming</Typography>
              </AccordionSummary>
              <AccordionDetails>
                {upcomingEvents.length > 0 ? (
                  upcomingEvents.map((event, index) => (
                    <Box key={index} display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="body2">
                        📅 {event.title} | {formatEventDate(event.event_date)}
                      </Typography>
                      <IconButton size="small" onClick={() => handleOpenEventForm(event)}>
                        <Edit fontSize="small" />
                      </IconButton>
                    </Box>
                  ))
                ) : (
                  <Typography variant="body2">No upcoming events available.</Typography>
                )}
              </AccordionDetails>
            </Accordion>
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="subtitle1">🚨 Action Required</Typography>
              </AccordionSummary>
              <AccordionDetails>
                {actionRequired.length > 0 ? (
                  actionRequired.map((action, index) => (
                    <Box key={index} display="flex" justifyContent="space-between" alignItems="center">
                      <Typography variant="body2">
                        {getActionIcon(action.action_type)} {action.student.enrollment_number}: {action.details}
                      </Typography>
                      <Box>
                        <IconButton size="small" onClick={() => handleOpenActionDialog(action)}>
                          <Visibility fontSize="small" />
                        </IconButton>
                        <IconButton size="small" onClick={() => handleOpenActionForm(action)}>
                          <Edit fontSize="small" />
                        </IconButton>
                      </Box>
                    </Box>
                  ))
                ) : (
                  <Typography variant="body2">No actions required.</Typography>
                )}
              </AccordionDetails>
            </Accordion>
          </Grid>
          <Grid item xs={12} md={4} maxWidth='250px'>
            <Accordion>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="subtitle1">🛎️ Announcements</Typography>
              </AccordionSummary>
              <AccordionDetails>
                {announcements.length > 0 ? (
                  announcements.map((announcement, index) => (
                    <Typography key={index} variant="body2">
                      📣 {announcement.announcement_headline}: {announcement.announcement_description} (By: {announcement.announcement_creator})
                    </Typography>
                  ))
                ) : (
                  <Typography variant="body2">No announcements available.</Typography>
                )}
              </AccordionDetails>
            </Accordion>
          </Grid>
        </Grid>
      )}
      <Paper elevation={3} sx={{ mt: 2, p: 1 }}>
        <Typography variant="h6" gutterBottom>📈 Charts</Typography>
        <Tabs value={tabIndex} onChange={handleTabChange} variant="scrollable" scrollButtons="auto">
          <Tab label="📊 Student Stats" />
          <Tab label="👩‍🏫 Teacher Stats" />
          <Tab label="💰 Fee Collection" />
        </Tabs>
        <Box sx={{ p: 1, maxWidth: '100%', overflow: 'hidden' }}>
          <TabPanel value={tabIndex} index={0}>
            <Box sx={{ width: '100%', maxWidth: '90vw', height: '30vh', minHeight: 200, maxHeight: 300 }}>
              <Bar data={studentChartData} options={studentChartOptions} />
            </Box>
          </TabPanel>
          <TabPanel value={tabIndex} index={1}>
            <Box sx={{ width: '100%', maxWidth: '90vw', height: '30vh', minHeight: 200, maxHeight: 300 }}>
              <Bar data={teacherChartData} options={teacherChartOptions} />
            </Box>
          </TabPanel>
          <TabPanel value={tabIndex} index={2}>
            <Box sx={{ width: '100%', maxWidth: '90vw', height: '30vh', minHeight: 200, maxHeight: 300 }}>
              <Line data={feesChartData} options={feesChartOptions} />
            </Box>
          </TabPanel>
        </Box>
      </Paper>
      <AdminNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer}/>
      <AnnouncementForm open={openAnnouncementForm} onClose={handleCloseAnnouncementForm} />
      <StudentListDialog open={openStudentList} onClose={handleCloseStudentList} students={studentsData} year={getYearName()} />
      <ActionRequiredDialog open={openActionDialog} onClose={handleCloseActionDialog} action={selectedAction} />
    </Box>
  );
};

export default AdministrationDashboard;