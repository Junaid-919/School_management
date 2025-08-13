// src/components/NavigationDrawer.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Drawer, Box, Typography, List, ListItem, ListItemText } from '@mui/material';

const AdminNavigationBar = ({ drawerOpen, toggleDrawer }) => {
  // Define navigation items with labels and paths
  const navItems = [
    { label: 'Home', path: '/administrationdashboard' },
    { label: 'Teacher List', path: '/teacherlist' },
    { label: 'Students List', path: '/studentlist' },
    { label: 'fee structure form', path: '/createfeestructure' },
    { label: 'fee structure List', path: '/feestructurelist' },
    { label: 'announcements List', path: '/announcementlist' },
    { label: 'Teacher List', path: '/fee_details' },
    
  ];

  return (
    <Drawer anchor="left" open={drawerOpen} onClose={toggleDrawer(false)}>
      <Box sx={{ width: 200, p: 1 }} role="presentation">
        <Typography variant="h6" gutterBottom>Administration Navigation</Typography>
        <List>
          {navItems.map((item) => (
            <ListItem 
              key={item.label} 
              component={Link} 
              to={item.path}
              onClick={toggleDrawer(false)}
            >
              <ListItemText primary={item.label} />
            </ListItem>
          ))}
        </List>
      </Box>
    </Drawer>
  );
};

export default AdminNavigationBar;