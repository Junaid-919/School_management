// src/components/FeePaymentsList.js
import React, { useContext, useEffect, useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { Paper, Typography, Box, IconButton, Tooltip } from "@mui/material";
import axios from "axios";
import dayjs from "dayjs";
import AuthContext from "../context/AuthContext";
import NavigationDrawer from './NavigationDrawer';
import AdminNavigationBar from './AdminNavigationBar';
import HomeIcon from '@mui/icons-material/Home';

const FeePaymentsList = () => {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const {auth} = useContext(AuthContext)
  const [role, setRole] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);

    const toggleDrawer = (open) => () => {
      setDrawerOpen(open);
    };
  
    const renderNavbar = () => {
      if (role === 'PR') return <NavigationDrawer drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
      if (role === 'AD') return <AdminNavigationBar drawerOpen={drawerOpen} toggleDrawer={toggleDrawer} />;
      return null;
    };
  
    const handleNavbarClick = () => {
      setDrawerOpen(!drawerOpen); // Toggle drawer open/close state
    };

  useEffect(() => {
    setRole(auth.role)
    axios.get("http://127.0.0.1:8000/college/api/get_fee_details/", {
      headers : {Authorization : `Bearer ${auth.access}`}
    })
      .then((response) => {
        
        setFees(response.data);
        alert("data = "+JSON.stringify(response.data))
        console.log("Dummy data: ",response)
        
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching fees:", error);
        setLoading(false);
      });
  }, []);

  const columns = [
    { field: "student", headerName: "Student Name", width: 180, headerClassName: "data-grid-header", cellClassName: "data-grid-cell",
      renderCell: (params) => { console.dir(params.row.student_name)
        return params.row.student_name}
     },
    { field: "course", headerName: "Course", width: 150, headerClassName: "data-grid-header", cellClassName: "data-grid-cell" },
    { field: "total_fee", headerName: "Total Fee", width: 120, headerClassName: "data-grid-header", cellClassName: "data-grid-cell", type: "number" },
    { field: "paid_amount", headerName: "Paid Amount", width: 130, headerClassName: "data-grid-header", cellClassName: "data-grid-cell", type: "number" },
    { field: "balance", headerName: "Balance", width: 120, headerClassName: "data-grid-header", cellClassName: "data-grid-cell", type: "number" },
    { field: "payment_date", headerName: "payment date", width: 120, headerClassName: "data-grid-header", cellClassName: "data-grid-cell", type: "Date" },
  ];

  const rowCount = 5;
  const rows = fees.length > 0
    ? fees.map((fee, index) => ({
        id: fee.id,
        student_name: fee.student?.student_name,
        course: fee.student?.course?.name,
        total_fee: fee.total_fee,
        paid_amount: fee.payment_amount,
        balance: fee.total_fee - fee.payment_amount,
        payment_date: fee.payment_date,
      }))
    : Array.from({ length: rowCount }).map((_, index) => ({
        id: `dummy-${index}`,
        student_name: "",
        course: "",
        total_fee: "",
        paid_amount: "",
        balance: "",
        payment_date: "",
      }));

  return (
    <Box sx={{ p: 3 }}>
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
      <Typography align="center" variant="h5" gutterBottom sx={{ fontWeight: "bold" }}>
        Fee Payments List
      </Typography>

      <Paper elevation={3} sx={{ p: 2 }}>
        <DataGrid
          autoHeight
          rows={rows}
          columns={columns}
          pageSize={rowCount}
          loading={loading}
          getRowId={(row) => row.id}
          getRowClassName={(params) =>
            params.indexRelativeToCurrentPage % 2 === 0 ? "odd-row" : "even-row"
          }
          sx={{
            "& .data-grid-header": {
              backgroundColor: "#FF6E00",
              color: "#000",
              fontWeight: "bold",
              fontSize: "0.9rem",
              borderBottom: "1px solid #ccc",
            },
            "& .data-grid-cell": {
              color: "#000",
              fontSize: "0.875rem",
            },
            "& .odd-row": {
              backgroundColor: "#FDAE44",
              "&:hover": {
                backgroundColor: "#FDAE44",
              },
            },
            "& .even-row": {
              backgroundColor: "#FAB972",
              "&:hover": {
                backgroundColor: "#FAB972",
              },
            },
          }}
        />
      </Paper>
    </Box>
  );
};

export default FeePaymentsList;
