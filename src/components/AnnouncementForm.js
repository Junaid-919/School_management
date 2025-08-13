// import React, { useState, useEffect, useContext } from 'react';
// import { Button, Grid, TextField, Container, Box, IconButton, Tooltip } from '@mui/material';
// import { useNavigate, useLocation } from 'react-router-dom';
// import axios from 'axios';
// import AuthContext from '../context/AuthContext';
// import NavigationDrawer from './NavigationDrawer';
// import AdminNavigationBar from './AdminNavigationBar';
// import HomeIcon from '@mui/icons-material/Home';

// const AnnouncementForm = () => {
//   const { auth } = useContext(AuthContext);
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [formData, setFormData] = useState({
//     announcement_creator: '',
//     announcement_headline: '',
//     announcement_description: ''
//   });
//   const [role, setRole] = useState('');
//   const [drawerOpen, setDrawerOpen] = useState(false);

//   const toggleDrawer = (open) => () => {
//     setDrawerOpen(open);
//   };

//   const renderNavbar = () => {
//     if (role === 'PR') return <NavigationDrawer drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
//     if (role === 'AD') return <AdminNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
//     return null;
//   };

//   const handleNavbarClick = () => {
//     setDrawerOpen(!drawerOpen); // Toggle drawer open/close state
//   };


//   useEffect(() => {
//     if (location.state?.announcement) {
//       setFormData({
//         announcement_creator: location.state.announcement.announcement_creator,
//         announcement_headline: location.state.announcement.announcement_headline,
//         announcement_description: location.state.announcement.announcement_description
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
//       if (location.state?.announcement?.id) {
//         await axios.put(`/api/announcements/${location.state.announcement.id}/`, formData, config);
//       } else {
//         await axios.post('http://127.0.0.1:8000/college/api/create_announcement_data/', formData, config);
//       }
//       setFormData({
//         announcement_creator: '',
//         announcement_headline: '',
//         announcement_description: ''
//       });
//       navigate('/announcementlist');
//     } catch (error) {
//       console.error('Error saving announcement:', error);
//     }
//   };

//   return (
//     <Box sx={{ display: 'flex', justifyContent: 'flex-end', minHeight: '100vh', padding: 2 }}>
//       <Container maxWidth="sm" className="container">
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

//         <h1>{location.state?.announcement ? 'Edit Announcement' : 'Add Announcement'}</h1>

//         <form onSubmit={handleSubmit}>
//           <Grid container spacing={3}>
//             <Grid item xs={12} md={6}>
//               <Grid container direction="column" spacing={3}>
//                 <Grid item>
//                   <TextField
//                     fullWidth
//                     size="small"
//                     label="Announcement Creator"
//                     variant="standard"
//                     name="announcement_creator"
//                     value={formData.announcement_creator}
//                     onChange={handleInputChange}
//                     required
//                   />
//                 </Grid>
//                 <Grid item>
//                   <TextField
//                     fullWidth
//                     size="small"
//                     label="Headline"
//                     variant="standard"
//                     name="announcement_headline"
//                     value={formData.announcement_headline}
//                     onChange={handleInputChange}
//                     required
//                   />
//                 </Grid>
//               </Grid>
//             </Grid>

//             <Grid item xs={12} md={6}>
//               <Grid container direction="column" spacing={3}>
//                 <Grid item>
//                   <TextField
//                     fullWidth
//                     size="small"
//                     label="Description"
//                     variant="standard"
//                     name="announcement_description"
//                     value={formData.announcement_description}
//                     onChange={handleInputChange}
//                     multiline
//                     rows={4}
//                     required
//                   />
//                 </Grid>
//                 <Grid item>
//                   <Grid container spacing={2}>
//                     <Grid item>
//                       <Button
//                         type="submit"
//                         variant="contained"
//                         color="primary"
//                       >
//                         {location.state?.announcement ? 'Update' : 'Submit'}
//                       </Button>
//                     </Grid>
//                     <Grid item>
//                       <Button
//                         variant="outlined"
//                         onClick={() => navigate('/announcementlist')}
//                       >
//                         Cancel
//                       </Button>
//                     </Grid>
//                   </Grid>
//                 </Grid>
//               </Grid>
//             </Grid>
//           </Grid>
//         </form>
//       </Container>
//     </Box>
//   );
// };

// export default AnnouncementForm;


import React, { useState, useEffect, useContext } from 'react';
import { Button, Grid, TextField, Container, Box, IconButton, Tooltip } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import NavigationDrawer from './NavigationDrawer';
import AdminNavigationBar from './AdminNavigationBar';
import HomeIcon from '@mui/icons-material/Home';

const AnnouncementForm = () => {
  const { auth } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [formData, setFormData] = useState({
    announcement_creator: '',
    announcement_headline: '',
    announcement_description: ''
  });
  const [role, setRole] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const toggleDrawer = (open) => () => {
    setDrawerOpen(open);
  };

  const renderNavbar = () => {
    if (!auth || !auth.role) return null; // Prevent rendering if auth or role is undefined
    if (role === 'PR') return <NavigationDrawer drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    if (role === 'AD') return <AdminNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    return null;
  };

  const handleNavbarClick = () => {
    setDrawerOpen(!drawerOpen); // Toggle drawer open/close state
  };

  useEffect(() => {
    if (auth && auth.role) {
      setRole(auth.role); // Set role from auth context
    }
    if (location.state?.announcement) {
      setFormData({
        announcement_creator: location.state.announcement.announcement_creator || '',
        announcement_headline: location.state.announcement.announcement_headline || '',
        announcement_description: location.state.announcement.announcement_description || ''
      });
    }
  }, [auth, location.state]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const config = {
        headers: { Authorization: `Bearer ${auth.access}` }
      };
      if (location.state?.announcement?.id) {
        await axios.put(`/api/announcements/${location.state.announcement.id}/`, formData, config);
      } else {
        await axios.post('http://127.0.0.1:8000/college/api/create_announcement_data/', formData, config);
      }
      setFormData({
        announcement_creator: '',
        announcement_headline: '',
        announcement_description: ''
      });
      navigate('/announcementlist');
    } catch (error) {
      console.error('Error saving announcement:', error);
    }
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', minHeight: '100vh', padding: 2 }}>
      <Container maxWidth="sm" className="container">
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Tooltip title="Open Navigation" arrow>
            <IconButton
              color="primary"
              onClick={handleNavbarClick}
              sx={{ mr: 2 }}
            >
              <HomeIcon sx={{ fontSize: 32 }} />
            </IconButton>
          </Tooltip>
          {renderNavbar()}
        </Box>
        <h1 style={{ textAlign: 'center' }}>{location.state?.announcement ? 'Edit Announcement' : 'Add Announcement'}</h1>

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>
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
                      <Button
                        type="submit"
                        variant="contained"
                        color="primary"
                      >
                        {location.state?.announcement ? 'Update' : 'Submit'}
                      </Button>
                    </Grid>
                    <Grid item>
                      <Button
                        variant="outlined"
                        onClick={() => navigate('/announcementlist')}
                      >
                        Cancel
                      </Button>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        </form>
      </Container>
    </Box>
  );
};

export default AnnouncementForm;