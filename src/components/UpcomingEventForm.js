// import React, { useState, useEffect, useContext } from 'react';
// import { Button, Grid, TextField, Container, IconButton, Tooltip, Box } from '@mui/material';
// import { useNavigate, useLocation } from 'react-router-dom';
// import axios from 'axios';
// import AuthContext from '../context/AuthContext';
// import NavigationDrawer from './NavigationDrawer';
// import AdminNavigationBar from './AdminNavigationBar';
// import SLNavBar from './SLNavBar';
// import TeacherNavigationBar from './TeacherNavigationBar';
// import HomeIcon from '@mui/icons-material/Home';

// const UpcomingEventForm = () => {
//   const { auth } = useContext(AuthContext);
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [role, setRole] = useState('');
//   const [drawerOpen, setDrawerOpen] = useState(false);

//   const [formData, setFormData] = useState({
//     title: '',
//     description: '',
//     event_date: ''
//   });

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
//     if (location.state?.event) {
//       setFormData({
//         id: location.state.event.id,
//         title: location.state.event.title,
//         description: location.state.event.description,
//         event_date: location.state.event.event_date
//       });
//     }
//   }, [location.state]);

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData({ ...formData, [name]: value });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const config = {
//         headers: { Authorization: `Bearer ${auth.access}` }
//       };
//       if (location.state?.event?.id) {
//         await axios.put('http://127.0.0.1:8000/college/api/create_upcoming_events/', formData, config);
//       } else {
//         await axios.post('http://127.0.0.1:8000/college/api/create_upcoming_events/', formData, config);
//       }
//       setFormData({ title: '', description: '', event_date: '' });
//       navigate('/dashboard'); // Navigate back to dashboard
//     } catch (error) {
//       console.error('Error saving event:', error);
//     }
//   };

//   return (
//     <Container className="container">
//       <Box>
//         <Tooltip title="Open Navigation" arrow>
//           <IconButton
//             color="primary"
//             onClick={handleNavbarClick}
//             sx={{ left: -50, top: 13 }}
//           >
//             <HomeIcon sx={{ fontSize: 32 }} />
//           </IconButton>
//         </Tooltip>
//       </Box>
//       {renderNavbar()}
//       <h1>{location.state?.event ? 'Edit Event' : 'Add Event'}</h1>
//       <form onSubmit={handleSubmit}>
//         <Grid container spacing={2} alignItems="flex-end">
//           <Grid item>
//             <TextField
//               size="small"
//               className="small-input"
//               label="Event Title"
//               variant="standard"
//               name="title"
//               value={formData.title}
//               onChange={handleInputChange}
//               required
//             />
//           </Grid>
//           <Grid item>
//             <TextField
//               size="small"
//               className="small-input"
//               label="Description"
//               variant="standard"
//               name="description"
//               value={formData.description}
//               onChange={handleInputChange}
//               multiline
//               rows={4}
//             />
//           </Grid>
//           <Grid item>
//             <TextField
//               size="small"
//               className="small-input"
//               label="Event Date"
//               variant="standard"
//               name="event_date"
//               type="date"
//               value={formData.event_date}
//               onChange={handleInputChange}
//               InputLabelProps={{ shrink: true }}
//               required
//             />
//           </Grid>
//           <Grid item>
//             <Button
//               type="submit"
//               variant="contained"
//               color="primary"
//               className="small-input"
//             >
//               {location.state?.event ? 'Update' : 'Submit'}
//             </Button>
//           </Grid>
//           <Grid item>
//             <Button
//               variant="outlined"
//               className="small-input"
//               onClick={() => navigate('/dashboard')}
//             >
//               Cancel
//             </Button>
//           </Grid>
//         </Grid>
//       </form>
//     </Container>
//   );
// };

// export default UpcomingEventForm;

import React, { useState, useEffect, useContext } from 'react';
import { Button, Grid, TextField, Container, IconButton, Tooltip, Box, Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import NavigationDrawer from './NavigationDrawer';
import AdminNavigationBar from './AdminNavigationBar';
import SLNavBar from './SLNavBar';
import TeacherNavigationBar from './TeacherNavigationBar';
import HomeIcon from '@mui/icons-material/Home';

import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const localizer = momentLocalizer(moment);

const UpcomingEventForm = () => {
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();
  const [role, setRole] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [events, setEvents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [formData, setFormData] = useState({
    id: null,
    title: '',
    description: '',
    event_date: ''
  });
  const [openDialog, setOpenDialog] = useState(false);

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
    setDrawerOpen(!drawerOpen);
  };

  // Fetch events from API
  const fetchEvents = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${auth.access}` } };
      const res = await axios.get('http://127.0.0.1:8000/college/api/get_upcoming_events/', config);
      const formattedEvents = res.data.map(ev => ({
        id: ev.id,
        title: ev.title,
        description: ev.description,
        start: new Date(ev.event_date),
        end: new Date(ev.event_date),
        allDay: true,
      }));
      setEvents(formattedEvents);
    } catch (err) {
      console.error('Error fetching events:', err);
    }
  };

  useEffect(() => {
    setRole(auth.role);
    fetchEvents();
  }, []);

  // Open popup when date clicked
  const handleSelectSlot = (slotInfo) => {
    const dateStr = moment(slotInfo.start).format('YYYY-MM-DD');
    const existingEvent = events.find(ev => moment(ev.start).format('YYYY-MM-DD') === dateStr);

    if (existingEvent) {
      // Editing existing event
      setFormData({
        id: existingEvent.id,
        title: existingEvent.title,
        description: existingEvent.description,
        event_date: dateStr
      });
    } else {
      // Creating new event
      setFormData({ id: null, title: '', description: '', event_date: dateStr });
    }
    setSelectedDate(slotInfo.start);
    setOpenDialog(true);
  };

  // Handle input changes in popup
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Save event (POST or PUT)
  const handleSave = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${auth.access}` } };

      if (formData.id) {
        await axios.put(`http://127.0.0.1:8000/college/api/create_upcoming_events/${formData.id}/`, formData, config);
      } else {
        await axios.post('http://127.0.0.1:8000/college/api/create_upcoming_events/', formData, config);
      }

      setOpenDialog(false);
      fetchEvents(); // refresh calendar
    } catch (err) {
      console.error('Error saving event:', err);
    }
  };

  return (
    <Container className="container">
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
      <h1>Upcoming Events Calendar</h1>

      <Calendar
        localizer={localizer}
        events={events}
        selectable
        startAccessor="start"
        endAccessor="end"
        style={{ height: 500 }}
        onSelectSlot={handleSelectSlot}
      />

      {/* Popup Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{formData.id ? 'Edit Event' : 'Add Event'}</DialogTitle>
        <DialogContent>
          <TextField
            margin="dense"
            label="Event Title"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            fullWidth
          />
          <TextField
            margin="dense"
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            fullWidth
            multiline
            rows={3}
          />
          <TextField
            margin="dense"
            label="Event Date"
            name="event_date"
            type="date"
            value={formData.event_date}
            onChange={handleInputChange}
            fullWidth
            InputLabelProps={{ shrink: true }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleSave} variant="contained" color="primary">
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default UpcomingEventForm;
