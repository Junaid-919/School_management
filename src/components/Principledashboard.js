import React, { useState, useEffect, useContext } from 'react';
import {
  Box, Grid, Typography, Paper, Stack, Button, Accordion, AccordionSummary, AccordionDetails,
  Tabs, Tab, Table, TableHead, TableRow, TableCell, TableBody, FormControl, InputLabel,
  Select, MenuItem, CircularProgress, AppBar, Toolbar, IconButton, Dialog, DialogTitle,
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
import NavigationDrawer from './NavigationDrawer';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend);

const Principledashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { auth } = useContext(AuthContext);

  const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getDateRange = (fromDate, toDate) => {
    const dates = [];
    const start = new Date(fromDate);
    const end = new Date(toDate);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      dates.push(`${year}-${month}-${day}`);
    }
    return dates;
  };

  const formatEventDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  };

  const formatChartDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
  };

  const [fromDate, setFromDate] = useState(getCurrentDate());
  const [toDate, setToDate] = useState(getCurrentDate());
  const [chartFromDate, setChartFromDate] = useState(getCurrentDate());
  const [chartToDate, setChartToDate] = useState(getCurrentDate());
  const [rangeType, setRangeType] = useState(''); // New state for rangeType (weekly/monthly)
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
  const [teacherChartDataArray, setTeacherChartDataArray] = useState([]);
  const [feesData, setFeesData] = useState({
    total_fee_assigned: 0,
    total_fee_paid: 0,
    total_fee_due: 0,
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

  const getYearName = () => {
    const grade = gradeData.find((item) => item.id === parseInt(gradeId));
    return grade ? grade.name : 'All Years';
  };

  useEffect(() => {
    setLoading(true);
    setError(null);

    const fetchData = async () => {
      try {
        const courseRes = await axios.get(`http://127.0.0.1:8000/college/api/list_courses/`, {
          headers: { Authorization: `Bearer ${auth.access}` },
        });
        setCourseData(courseRes.data);

        const gradeRes = await axios.get(`http://127.0.0.1:8000/college/api/get_grade_data/`, {
          headers: { Authorization: `Bearer ${auth.access}` },
        });
        setGradeData(gradeRes.data);

        const sectionRes = await axios.get(`http://127.0.0.1:8000/college/api/get_section_data/`, {
          headers: { Authorization: `Bearer ${auth.access}` },
        });
        setSectionData(sectionRes.data);

        // Fetch student data for chart
        const studentQueryParams = new URLSearchParams();
        if (rangeType) {
          studentQueryParams.append('rangeType', rangeType);
        } else {
          studentQueryParams.append('fromDate', chartFromDate);
          studentQueryParams.append('toDate', chartToDate);
        }
        if (courseId) studentQueryParams.append('course_id', courseId);
        if (gradeId) studentQueryParams.append('grade_id', gradeId);
        if (sectionId) studentQueryParams.append('section_id', sectionId);
        const studentQueryString = studentQueryParams.toString();

        const studentRes = await axios.get(
          `http://127.0.0.1:8000/college/api/get_all_students_summary/?${studentQueryString}`,
          {
            headers: { Authorization: `Bearer ${auth.access}` },
          }
        );
        if (studentRes.data.error) throw new Error(studentRes.data.error);

        // Assuming studentRes.data is an array of daily summaries
        const studentDataArray = studentRes.data.map((item, index) => ({
          date: item.Date,
          totalStrength: item.totalStrength,
          present: item.present,
          absents: item.absent,
          onLeave: item.onLeave,
          studentList: item.studentList || [],
          day: index + 1,
        }));

        // Fetch teacher data for chart
        const teacherQueryParams = new URLSearchParams();
        if (rangeType) {
          teacherQueryParams.append('rangeType', rangeType);
        } else {
          teacherQueryParams.append('fromDate', chartFromDate);
          teacherQueryParams.append('toDate', chartToDate);
        }
        if (courseId) teacherQueryParams.append('course_id', courseId);
        if (gradeId) teacherQueryParams.append('grade_id', gradeId);
        if (sectionId) teacherQueryParams.append('section_id', sectionId);
        const teacherQueryString = teacherQueryParams.toString();

        const teacherRes = await axios.get(
          `http://127.0.0.1:8000/college/api/teacher_attendance_summary/?${teacherQueryString}`,
          {
            headers: { Authorization: `Bearer ${auth.access}` },
          }
        );
        if (teacherRes.data.error) throw new Error(teacherRes.data.error);

        // Map teacher data to match the provided sample format
        const teacherDataArray = teacherRes.data.map((item, index) => ({
          date: item.Date,
          totalStaff: item.totalStaff,
          present: item.present,
          absents: item.absent,
          onLeave: item.onLeave,
          day: index + 1,
        }));

        // Fetch latest data for summaries (using toDate)
        const summaryQueryParams = new URLSearchParams();
        summaryQueryParams.append('date', toDate);
        if (courseId) summaryQueryParams.append('course_id', courseId);
        if (gradeId) summaryQueryParams.append('grade_id', gradeId);
        if (sectionId) summaryQueryParams.append('section_id', sectionId);
        const summaryQueryString = summaryQueryParams.toString();

        const latestStudentRes = await axios.get(
          `http://127.0.0.1:8000/college/api/get_all_students_summary/${summaryQueryString ? `?${summaryQueryString}` : ''}`,
          {
            headers: { Authorization: `Bearer ${auth.access}` },
          }
        );
        if (latestStudentRes.data.error) throw new Error(latestStudentRes.data.error);

        const latestTeacherRes = await axios.get(
          `http://127.0.0.1:8000/college/api/teacher_attendance_summary/${summaryQueryString ? `?${summaryQueryString}` : ''}`,
          {
            headers: { Authorization: `Bearer ${auth.access}` },
          }
        );
        if (latestTeacherRes.data.error) throw new Error(latestTeacherRes.data.error);

        const feeRes = await axios.get(
          `http://127.0.0.1:8000/college/api/fees_summary_view/${summaryQueryString ? `?${summaryQueryString}` : ''}`,
          {
            headers: { Authorization: `Bearer ${auth.access}` },
          }
        );
        if (feeRes.data.error) throw new Error(feeRes.data.error);

        const announcementsRes = await axios.get(
          `http://127.0.0.1:8000/college/api/get_announcement_data/`,
          {
            headers: { Authorization: `Bearer ${auth.access}` },
          }
        );
        if (announcementsRes.data.error) throw new Error(announcementsRes.data.error);

        const upcomingEventsRes = await axios.get(
          `http://127.0.0.1:8000/college/api/get_upcoming_events/`,
          {
            headers: { Authorization: `Bearer ${auth.access}` },
          }
        );
        if (upcomingEventsRes.data.error) throw new Error(upcomingEventsRes.data.error);

        const actionRequiredRes = await axios.get(
          `http://127.0.0.1:8000/college/api/get_action_required/${summaryQueryString ? `?${summaryQueryString}` : ''}`,
          {
            headers: { Authorization: `Bearer ${auth.access}` },
          }
        );
        if (actionRequiredRes.data.error) throw new Error(actionRequiredRes.data.error);

        setStudentData({
          totalStrength: latestStudentRes.data.totalStrength,
          present: latestStudentRes.data.present,
          absents: latestStudentRes.data.absent,
          onLeave: latestStudentRes.data.onLeave,
        });
        setStudentChartDataArray(studentDataArray);
        setTeacherChartDataArray(teacherDataArray);
        setStudents(latestStudentRes.data.studentList || []);
        setTeacherData({
          totalStaff: latestTeacherRes.data.totalStaff,
          present: latestTeacherRes.data.present,
          absents: latestTeacherRes.data.absents,
          onLeave: latestTeacherRes.data.onLeave,
        });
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
  }, [chartFromDate, chartToDate, rangeType, courseId, gradeId, sectionId, toDate, location]);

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

  const handleRangeTypeChange = (type) => {
    setRangeType(type);
    // Reset date fields when rangeType is set to ensure API uses rangeType
    setChartFromDate(getCurrentDate());
    setChartToDate(getCurrentDate());
  };

  const handleDateChange = () => {
    // Clear rangeType when dates are changed to ensure API uses fromDate/toDate
    setRangeType('');
  };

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
          headers: { Authorization: `Bearer ${auth.access}` },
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
    labels: studentChartDataArray.map(data => `Day ${data.day} (${formatChartDate(data.date)})`),
    datasets: [
      {
        label: 'Total Strength',
        data: studentChartDataArray.map(data => data.totalStrength),
        backgroundColor: '#2196f3',
      },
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
        title: { display: true, text: 'Day' },
      },
      y: {
        beginAtZero: true,
        title: { display: true, text: 'Count' },
        ticks: { callback: (value) => value?.toLocaleString('en-IN') },
      },
    },
  };

  const teacherChartData = {
    labels: teacherChartDataArray.map(data => `Day ${data.day} (${formatChartDate(data.date)})`),
    datasets: [
      {
        label: 'Total Staff',
        data: teacherChartDataArray.map(data => data.totalStaff),
        backgroundColor: '#2196f3',
      },
      {
        label: 'Present',
        data: teacherChartDataArray.map(data => data.present),
        backgroundColor: '#4caf50',
      },
      {
        label: 'Absent',
        data: teacherChartDataArray.map(data => data.absents),
        backgroundColor: '#f44336',
      },
      {
        label: 'On Leave',
        data: teacherChartDataArray.map(data => data.onLeave),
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
        title: { display: true, text: 'Day' },
      },
      y: {
        beginAtZero: true,
        title: { display: true, text: 'Count' },
        ticks: { callback: (value) => value?.toLocaleString('en-IN') },
      },
    },
  };

  const feesChartData = {
    labels: [toDate || 'Selected Date'],
    datasets: [
      {
        label: 'Expected Fees (₹)',
        data: [feesData.total_fee_assigned],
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
        data: [feesData.total_fee_paid],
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
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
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
        <Stack direction="row" spacing={1} flexWrap="wrap" sx={{ gap: 1 }}>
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
          <Grid item xs={12} md={4} sx={{ maxWidth: 300 }}>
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
                  totalFees={feesData.total_fee_assigned}
                  totalPaid={feesData.total_fee_paid}
                  pendingFees={feesData.total_fee_due}
                />
              </AccordionDetails>
            </Accordion>
          </Grid>
          <Grid item xs={12} md={4} sx={{ maxWidth: 300 }}>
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
          <Grid item xs={12} md={4} sx={{ maxWidth: 250 }}>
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
        <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
          <TextField
            sx={{ width: 150 }}
            size="small"
            type="date"
            value={chartFromDate}
            onChange={(e) => { setChartFromDate(e.target.value); handleDateChange(); }}
            InputLabelProps={{ shrink: true }}
            label="From Date"
          />
          <TextField
            sx={{ width: 150 }}
            size="small"
            type="date"
            value={chartToDate}
            onChange={(e) => { setChartToDate(e.target.value); handleDateChange(); }}
            InputLabelProps={{ shrink: true }}
            label="To Date"
          />
          <Button
            variant={rangeType === 'weekly' ? 'contained' : 'outlined'}
            size="small"
            onClick={() => handleRangeTypeChange('weekly')}
          >
            Weekly
          </Button>
          <Button
            variant={rangeType === 'monthly' ? 'contained' : 'outlined'}
            size="small"
            onClick={() => handleRangeTypeChange('monthly')}
          >
            Monthly
          </Button>
        </Box>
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
      <NavigationDrawer drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />
      <AnnouncementForm open={openAnnouncementForm} onClose={handleCloseAnnouncementForm} />
      <StudentListDialog open={openStudentList} onClose={handleCloseStudentList} students={studentsData} year={getYearName()} />
      <ActionRequiredDialog open={openActionDialog} onClose={handleCloseActionDialog} action={selectedAction} />
    </Box>
  );
};

export default Principledashboard;