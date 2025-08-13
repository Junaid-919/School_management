import React, { useContext, useState, useEffect } from 'react';
import {
  Box,
  Button,
  Typography,
  MenuItem,
  Select,
  TextField,
  InputLabel,
  FormControl,
  IconButton,
  Tooltip,
} from '@mui/material';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import SLNavBar from './SLNavBar';
import TeacherNavigationBar from './TeacherNavigationBar';
import HomeIcon from '@mui/icons-material/Home';

const UploadForm = () => {
  const [uploadedBy, setUploadedBy] = useState('');
  const [uploadType, setUploadType] = useState('');
  const [files, setFiles] = useState([]);
  const {auth} = useContext(AuthContext)
  const [role, setRole] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

  const toggleDrawer = (open) => () => {
    setDrawerOpen(open);
  };

  const renderNavbar = () => {
    if (role === 'SL') return <SLNavBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    if (role === 'JL') return <TeacherNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
    return null;
  };

  const handleNavbarClick = () => {
    setDrawerOpen(!drawerOpen); // Toggle drawer open/close state
  };

  useEffect(() =>{
    setRole(auth.role)
  })

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!uploadedBy || !uploadType || files.length === 0) {
      alert("Please fill in all fields and upload at least one file.");
      return;
    }

    const formData = new FormData();
    formData.append('uploaded_by', uploadedBy);
    formData.append('upload_type', uploadType);

    files.forEach((file, index) => {
      formData.append(`attachments[${index}][file]`, file);  
    });

    console.log("the upload data = "+JSON.stringify(formData))

    try {
      const response = await axios.post(
        'http://192.168.1.14:8000/college/api/create_upload_data/',
        formData,
        {
          headers: {
            Authorization: `Bearer ${auth.access}`,
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      console.log('✅ Upload successful:', response.data);
      alert('Upload successful!');
      setUploadedBy('');
      setUploadType('');
      setFiles([]);
    } catch (error) {
      console.error('❌ Upload failed:', error);
      alert('Upload failed.');
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{
        maxWidth: 500,
        mx: 'auto',
        p: 3,
        border: '1px solid #ccc',
        borderRadius: 2,
        mt: 5,
        boxShadow: 2,
        backgroundColor: '#fdfdfd'
      }}
    >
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
      <Typography variant="h6"  align='center'   sx={{ mb: 2, fontWeight: 'bold' }}>
        Upload Files
      </Typography>

      <TextField
        label="Uploaded By"
        value={uploadedBy}
        onChange={(e) => setUploadedBy(e.target.value)}
        fullWidth
        size="small"
        sx={{ mb: 2 }}
      />

      <FormControl fullWidth size="small" sx={{ mb: 2 }}>
        <InputLabel>Upload Type</InputLabel>
        <Select
          value={uploadType}
          onChange={(e) => setUploadType(e.target.value)}
          label="Upload Type"
        >
          <MenuItem value="Materials">Materials</MenuItem>
          <MenuItem value="pqp">pqp</MenuItem>
          <MenuItem value="Notes">Notes</MenuItem>
        </Select>
      </FormControl>

      <Button
        variant="outlined"
        component="label"
        sx={{ mb: 2, width: '100%' }}
      >
        Select Files
        <input
          type="file"
          hidden
          multiple
          onChange={handleFileChange}
        />
      </Button>

      {files.length > 0 && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            Selected Files:
          </Typography>
          {files.map((file, idx) => (
            <Typography key={idx} variant="body2">
              📄 {file.name}
            </Typography>
          ))}
        </Box>
      )}

      <Button
        type="submit"
        variant="contained"
        color="primary"
        fullWidth
      >
        Upload
      </Button>
    </Box>
  );
};

export default UploadForm;
