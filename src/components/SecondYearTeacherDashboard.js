import { useState, useEffect, useContext } from 'react';
import { 
  Card, CardContent, Typography, Grid, Select, MenuItem, FormControl, InputLabel, 
  CircularProgress, Box, IconButton, AppBar, Toolbar, Button, Dialog, DialogContent, 
  DialogTitle, TextField, Drawer, List, ListItem, ListItemText 
} from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import TeacherNavigationBar from './TeacherNavigationBar';

// Register Chart.js components for bar chart functionality
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const SecondYearTeacherDashboard = () => {
  const getCurrentDate = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const [selectedDate, setSelectedDate] = useState(getCurrentDate());
  const [courseId, setCourseId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [gradeId, setGradeId] = useState('');
  const [studentData, setStudentData] = useState({
    totalStrength: 0,
    absents: 0,
    onLeave: 0,
    present: 0,
  });
  const { auth } = useContext(AuthContext);
  const [courseData, setCourseData] = useState([]);
  const [sectionData, setSectionData] = useState([]);
  const [gradeData, setGradeData] = useState([]);
  const [teacherData, setTeacherData] = useState({
    totalLogins: 0,
    totalLeaves: 0,
    totalAbsents: 0,
  });
  const [studentsData, setStudents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openAnnouncementForm, setOpenAnnouncementForm] = useState(false);
  const [openStudentList, setOpenStudentList] = useState(false);
  const [teacherId, setTeacherId] = useState(null);

  const getYearName = () => {
    const grade = gradeData.find((item) => item.id === 2);
    return grade ? grade.name : '2nd Year';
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
            headers: { Authorization: `Bearer ${auth.access}` }
          });
        setTeacherId(authRes.data.id);
        setGradeId(authRes.data.grade.id);

        const courseRes = await axios.get('http://127.0.0.1:8000/college/api/list_courses/',
          {
            headers: { Authorization: `Bearer ${auth.access}` }
          });
        setCourseData(courseRes.data);
        if (courseRes.data.length > 0 && !courseId) {
          setCourseId(courseRes.data[0].id);
        }

        const gradeRes = await axios.get('http://127.0.0.1:8000/college/api/get_grade_data/',
          {
            headers: { Authorization: `Bearer ${auth.access}` }
          });
        setGradeData(gradeRes.data);

        const sectionRes = await axios.get('http://127.0.0.1:8000/college/api/get_section_data/',
          {
            headers: { Authorization: `Bearer ${auth.access}` }
          });
        setSectionData(sectionRes.data);

        const teacherMonthlyRes = await axios.get('http://127.0.0.1:8000/college/api/get_monthly_login_summary/',
          {
            headers: { Authorization: `Bearer ${auth.access}` }
          });
        if (teacherMonthlyRes.data.error) throw new Error(teacherMonthlyRes.data.error);
        setTeacherData({
          totalLogins: teacherMonthlyRes.data.total_logins,
          totalLeaves: teacherMonthlyRes.data.total_leaves,
          totalAbsents: teacherMonthlyRes.data.total_absents,
        });

        if (!courseId) return;

        const totalStrengthRes = await axios.get(
          `http://127.0.0.1:8000/college/api/total_strength_by_grade/?grade_id=${gradeId}&course_id=${courseId}${sectionId ? `&section_id=${sectionId}` : ''}`,
          {
            headers: { Authorization: `Bearer ${auth.access}` }
          });
        if (totalStrengthRes.data.error) throw new Error(totalStrengthRes.data.error);
        const totalStrength = totalStrengthRes.data || 0;

        const presentRes = await axios.get(
          `http://127.0.0.1:8000/college/api/get_students_count_by_attendance_present/?date=${selectedDate}&grade_id=2&course_id=${courseId}${sectionId ? `&section_id=${sectionId}` : ''}`,
          {
            headers: { Authorization: `Bearer ${auth.access}` }
          });
        if (presentRes.data.error) throw new Error(presentRes.data.error);
        const present = presentRes.data.length || 0;

        const absentRes = await axios.get(
          `http://127.0.0.1:8000/college/api/get_students_count_by_attendance_absent/?date=${selectedDate}&grade_id=2&course_id=${courseId}${sectionId ? `&section_id=${sectionId}` : ''}`,
          {
            headers: { Authorization: `Bearer ${auth.access}` }
          });
        if (absentRes.data.error) throw new Error(absentRes.data.error);
        const absents = absentRes.data.length || 0;

        const leaveRes = await axios.get(
          `http://127.0.0.1:8000/college/api/get_students_count_by_attendance_leave/?date=${selectedDate}&grade_id=2&course_id=${courseId}${sectionId ? `&section_id=${sectionId}` : ''}`,
          {
            headers: { Authorization: `Bearer ${auth.access}` }
          });
        if (leaveRes.data.error) throw new Error(leaveRes.data.error);
        const onLeave = leaveRes.data.length || 0;

        const studRes = await axios.get(
          `http://127.0.0.1:8000/college/api/get_attendance_by_course_section_grade_json/?date=${selectedDate}&course_id=${courseId}&grade_id=2${sectionId ? `&section_id=${sectionId}` : ''}`,
          {
            headers: { Authorization: `Bearer ${auth.access}` }
          });
        if (studRes.data.error) throw new Error(studRes.data.error);

        const announcementsRes = await axios.get(
          'http://127.0.0.1:8000/college/api/get_announcement_data/',
          {
            headers: { Authorization: `Bearer ${auth.access}` }
          });
        if (announcementsRes.data.error) throw new Error(announcementsRes.data.error);

        const studData = studRes.data.studentList || [];

        const studentMockData = {
          totalStrength: totalStrength,
          absents: absents,
          onLeave: onLeave,
          present: present,
        };

        setStudentData(studentMockData);
        setStudents(studData);
        setAnnouncements(announcementsRes.data);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setError(error.message || 'Failed to load data. Please try again later.');
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedDate, courseId, sectionId, auth.access]);

  const toggleDrawer = (open) => () => setDrawerOpen(open);
  const handleLogout = () => console.log('Logout clicked');
  const handleOpenAnnouncementForm = () => setOpenAnnouncementForm(true);
  const handleCloseAnnouncementForm = () => setOpenAnnouncementForm(false);
  const handleOpenStudentList = () => setOpenStudentList(true);
  const handleCloseStudentList = () => setOpenStudentList(false);

  const studentChartData = {
    labels: [getYearName()],
    datasets: [
      { label: 'Total Strength', data: [studentData.totalStrength], backgroundColor: '#FFC107' },
      { label: 'Present', data: [studentData.present], backgroundColor: '#4CAF50' },
      { label: 'Absent', data: [studentData.absents], backgroundColor: '#F44336' },
      { label: 'On Leave', data: [studentData.onLeave], backgroundColor: '#2196F3' },
    ],
  };

  const studentChartOptions = {
    indexAxis: 'y',
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Student Statistics' },
    },
    scales: {
      x: { beginAtZero: true, title: { display: true, text: 'Count' } },
      y: { title: { display: true, text: 'Group' } },
    },
    barPercentage: 0.95,
    categoryPercentage: 0.85,
  };

  const teacherChartData = {
    labels: ['Teachers'],
    datasets: [
      { label: 'Total Logins', data: [teacherData.totalLogins], backgroundColor: '#FFC107' },
      { label: 'Leaves', data: [teacherData.totalLeaves], backgroundColor: '#2196F3' },
      { label: 'Absents', data: [teacherData.totalAbsents], backgroundColor: '#F44336' },
    ],
  };

  const teacherChartOptions = {
    indexAxis: 'y',
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Teacher Statistics' },
    },
    scales: {
      x: { beginAtZero: true, title: { display: true, text: 'Count' } },
      y: { title: { display: true, text: 'Category' } },
    },
    barPercentage: 0.95,
    categoryPercentage: 0.85,
  };

  const StudentStatsCard = ({ totalStrength, absents, onLeave, present }) => (
    <Card sx={{ width: 250, textAlign: 'center', boxShadow: 3, marginLeft: '-320px' }}>
      <CardContent sx={{ padding: 1 }}>
        <Typography variant="subtitle2" component="h2" gutterBottom sx={{ lineHeight: 1.2 }}>
          Student Statistics
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '100px 10px 1fr',
            rowGap: 0.2,
            textAlign: 'left',
            marginTop: 0.5
          }}
        >
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>Total Strength</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>:</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>{totalStrength}</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>Absents</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>:</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>{absents}</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>On Leave</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>:</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>{onLeave}</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>Present</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>:</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>{present}</Typography>
        </Box>
      </CardContent>
    </Card>
  );

  const TeacherStatsCard = ({ totalLogins, totalLeaves, totalAbsents }) => (
    <Card sx={{ width: 250, textAlign: 'center', boxShadow: 3, marginLeft: '-80px' }}>
      <CardContent sx={{ padding: 1 }}>
        <Typography variant="subtitle2" component="h2" gutterBottom sx={{ lineHeight: 1.2 }}>
          Teacher Statistics
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: '100px 10px 1fr',
            rowGap: 0.2,
            textAlign: 'left',
            marginTop: 0.5
          }}
        >
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>Total Logins</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>:</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>{totalLogins}</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>Leaves</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>:</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>{totalLeaves}</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>Absents</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>:</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ lineHeight: 1.2 }}>{totalAbsents}</Typography>
        </Box>
      </CardContent>
    </Card>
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
        await axios.post('/api/announcements/', formData,
          {
            headers: { Authorization: `Bearer ${auth.access}` }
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
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid item xs={12} md={6}>
                <Grid container direction="column" spacing={3}>
                  <Grid item>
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
                  </Grid>
                  <Grid item>
                    <TextField
                      fullWidth
                      size="small"
                      label="Headline"
                      variant="standard"
                      name="announcement_headline"
                      value={formData.announcement_headline}
                      onChange={handleInputChange}
                      required
                    />
                  </Grid>
                </Grid>
              </Grid>
              <Grid item xs={12} md={6}>
                <Grid container direction="column" spacing={3}>
                  <Grid item>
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
                  </Grid>
                  <Grid item>
                    <Grid container spacing={2}>
                      <Grid item>
                        <Button type="submit" variant="contained" color="primary">Submit</Button>
                      </Grid>
                      <Grid item>
                        <Button variant="outlined" onClick={onClose}>Cancel</Button>
                      </Grid>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </form>
        </DialogContent>
      </Dialog>
    );
  };

  const StudentListDialog = ({ open, onClose, students }) => {
    const [filter, setFilter] = useState('totalStrength');

    const filteredStudents = students.filter(student => 
      filter === 'totalStrength' || student.status.toLowerCase() === filter
    );

    return (
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle>Student List</DialogTitle>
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
          <List>
            {filteredStudents.length > 0 ? (
              filteredStudents.map((student, index) => (
                <ListItem key={index}>
                  <ListItemText
                    primary={`${student.name} (${student.group})`}
                    secondary={`Status: ${student.status}`}
                  />
                </ListItem>
              ))
            ) : (
              <Typography>No students found for this filter.</Typography>
            )}
          </List>
          <Button variant="outlined" onClick={onClose} sx={{ mt: 2 }}>Close</Button>
        </DialogContent>
      </Dialog>
    );
  };

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f5f5f5', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="static">
        <Toolbar>
          <IconButton color="inherit" onClick={toggleDrawer(true)} sx={{ mr: 2 }}>
            <HomeIcon />
          </IconButton>
          <Typography variant="h6" sx={{ mr: 2 }}>Teacher Dashboard</Typography>
          <FormControl sx={{ minWidth: 120, mr: 2 }} size="small">
            <InputLabel id="course-label">Select Course</InputLabel>
            <Select
              labelId="course-label"
              id="course"
              value={courseId}
              label="Select Course"
              onChange={(e) => setCourseId(e.target.value)}
            >
              <MenuItem value="">Select Course</MenuItem>
              {courseData?.map((item) => (
                <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <FormControl sx={{ minWidth: 120, mr: 2 }} size="small">
            <InputLabel id="section-label">Select Section</InputLabel>
            <Select
              labelId="section-label"
              id="section"
              value={sectionId}
              label="Select Section"
              onChange={(e) => setSectionId(e.target.value)}
            >
              <MenuItem value="">All Sections</MenuItem>
              {sectionData?.map((item) => (
                <MenuItem key={item.id} value={item.id}>{item.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            sx={{ mr: 2, width: 150 }}
            size="small"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            InputLabelProps={{ shrink: true }}
            label="Select Date"
          />
          <Box sx={{ flexGrow: 1 }} />
          <CheckInOut teacherId={teacherId} />
          <Button color="inherit" onClick={handleOpenStudentList} sx={{ mr: 2 }}>
            View Students
          </Button>
          <Button color="inherit" onClick={handleOpenAnnouncementForm} sx={{ mr: 2 }}>
            Add Announcement
          </Button>
          <IconButton color="inherit" onClick={handleLogout} sx={{ ml: 2 }}>
            <PowerSettingsNewIcon />
          </IconButton>
        </Toolbar>
      </AppBar>
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', p: 2 }}>
        {loading ? (
          <CircularProgress />
        ) : error ? (
          <Typography color="error" variant="body1">{error}</Typography>
        ) : (
          <Grid container spacing={2} direction="column" alignItems="center">
            <Grid item xs={12}>
              <Grid container spacing={2} justifyContent="center">
                <Grid item xs={12} sm={6}>
                  <StudentStatsCard
                    totalStrength={studentData.totalStrength}
                    absents={studentData.absents}
                    onLeave={studentData.onLeave}
                    present={studentData.present}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TeacherStatsCard
                    totalLogins={teacherData.totalLogins}
                    totalLeaves={teacherData.totalLeaves}
                    totalAbsents={teacherData.totalAbsents}
                  />
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={12}>
              <Grid container spacing={2} justifyContent="center">
                <Grid item xs={12} sm={6}>
                  <Card sx={{ width: 400, p: 2, boxShadow: 3 }}>
                    <Bar data={studentChartData} options={studentChartOptions} />
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Card sx={{ width: 400, p: 2, boxShadow: 3 }}>
                    <Bar data={teacherChartData} options={teacherChartOptions} />
                  </Card>
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={12}>
              <Card sx={{ width: 800, p: 2, boxShadow: 3 }}>
                <Typography variant="h6" gutterBottom>Announcements</Typography>
                <List>
                  {announcements.length > 0 ? (
                    announcements.map((announcement, index) => (
                      <ListItem key={index}>
                        <ListItemText
                          primary={announcement.announcement_headline}
                          secondary={
                            <>
                              <Typography variant="body2" color="textSecondary">
                                {announcement.announcement_description}
                              </Typography>
                              <Typography variant="caption" color="textSecondary">
                                By: {announcement.announcement_creator}
                              </Typography>
                            </>
                          }
                        />
                      </ListItem>
                    ))
                  ) : (
                    <Typography>No announcements available.</Typography>
                  )}
                </List>
              </Card>
            </Grid>
          </Grid>
        )}
      </Box>
      <TeacherNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />
      <AnnouncementForm open={openAnnouncementForm} onClose={handleCloseAnnouncementForm} />
      <StudentListDialog open={openStudentList} onClose={handleCloseStudentList} students={studentsData} />
    </Box>
  );
};

export default SecondYearTeacherDashboard;