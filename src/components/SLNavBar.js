// src/components/NavigationDrawer.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Drawer, Box, Typography, List, ListItem, ListItemText } from '@mui/material';

const SLNavBar = ({ drawerOpen, toggleDrawer }) => {
  // Define navigation items with labels and paths
  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Add leave', path: '/riseleave' },
    { label: 'leave approval list', path: '/approveleave' },
    { label: 'students marks', path: '/MarksList' },
    { label: 'upload materials', path: '/upload' },
    { label: 'students attendence', path: '/AttendanceList' },
    
  ];

  return (
    <Drawer anchor="left" open={drawerOpen} onClose={toggleDrawer(false)}>
      <Box sx={{ width: 200, p: 1 }} role="presentation">
        <Typography variant="h6" gutterBottom>SL Navigation</Typography>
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

export default SLNavBar;