import {
  Box,
  Button,
  Icon,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  styled,
  Typography,
  TableSortLabel,
  CircularProgress,
  TextField,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  Grid2,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormHelperText
} from "@mui/material";
import {
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  useReactTable
} from "@tanstack/react-table";
import { Breadcrumb } from "app/components";
import MainCard from "app/components/MainCard";
import React, { useState, useMemo } from "react";
import { toast } from "react-toastify";
import { useConfirm } from "material-ui-confirm";
import { Edit, Delete, Close } from "@mui/icons-material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getUser, createUser, updateUser, deleteUser } from "@api";

const Container = styled("div")(({ theme }) => ({
  margin: "30px",
  [theme.breakpoints.down("sm")]: { margin: "16px" },
  "& .breadcrumb": {
    marginBottom: "30px",
    [theme.breakpoints.down("sm")]: { marginBottom: "16px" }
  }
}));

const UserTable = () => {
  const confirm = useConfirm();
  const queryClient = useQueryClient();

  const [sorting, setSorting] = useState([{ id: "username", desc: false }]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10
  });

  // Modal state
  const [openModal, setOpenModal] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // "add" or "edit"
  const [formData, setFormData] = useState({
    nik: "",
    user_id: "",
    username: "",
    email: "",
    role: "",
    password: ""
  });

  // Error states
  const [errors, setErrors] = useState({
    nik: "",
    user_id: "",
    username: "",
    email: "",
    password: "",
    role: ""
  });

  // GET users
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["users"],
    queryFn: getUser
  });

  // CREATE
  const createMutation = useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries(["users"]);
      toast.success("User registered successfully");
      handleCloseModal();
    },
    onError: (error) => {
      const errorMsg = error.response?.data?.msg || error.message || "Failed to add user";

      // Tampilkan pesan error dari stored procedure
      if (errorMsg.includes("sudah terdaftar") || errorMsg.includes("already registered")) {
        toast.error("User with this NIK, User ID, or Email is already registered");
      } else {
        toast.error(errorMsg);
      }
    }
  });

  // UPDATE
  const updateMutation = useMutation({
    mutationFn: ({ nik, payload }) => updateUser(nik, payload),
    onSuccess: () => {
      queryClient.invalidateQueries(["users"]);
      toast.success("User updated successfully");
      handleCloseModal();
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || "Failed to update user");
    }
  });

  // DELETE
  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries(["users"]);
      toast.success("User deleted successfully");
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || "Failed to delete user");
    }
  });

  // Open modals
  const handleOpenAddModal = () => {
    setModalMode("add");
    setFormData({
      nik: "",
      user_id: "",
      username: "",
      email: "",
      role: "",
      password: ""
    });
    setErrors({
      nik: "",
      user_id: "",
      username: "",
      email: "",
      password: "",
      role: ""
    });
    setOpenModal(true);
  };

  const handleOpenEditModal = (row, event) => {
    event.stopPropagation();
    setModalMode("edit");
    setFormData({
      nik: row.nik,
      user_id: row.userid,
      username: row.username || "",
      email: row.email,
      role: row.role || "",
      password: ""
    });
    setErrors({
      nik: "",
      user_id: "",
      username: "",
      email: "",
      password: "",
      role: ""
    });
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setFormData({
      nik: "",
      user_id: "",
      username: "",
      email: "",
      role: "",
      password: ""
    });
    setErrors({
      nik: "",
      user_id: "",
      username: "",
      email: "",
      password: "",
      role: ""
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    // Clear error ketika user mulai mengetik
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleSubmit = () => {
    // Helper function untuk validasi email
    const isValidEmail = (email) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    };

    if (modalMode === "add") {
      // Validasi untuk ADD
      const newErrors = {
        nik: "",
        user_id: "",
        email: "",
        password: "",
        role: ""
      };

      // Validasi NIK
      if (!formData.nik.trim()) {
        newErrors.nik = "NIK is required";
      }

      // Validasi User ID
      if (!formData.user_id.trim()) {
        newErrors.user_id = "User ID is required";
      }

      // Validasi Email
      if (!formData.email.trim()) {
        newErrors.email = "Email is required";
      } else if (!isValidEmail(formData.email.trim())) {
        newErrors.email = "Please ensure email is valid (e.g. user@example.com)";
      }

      // Validasi Password
      if (!formData.password.trim()) {
        newErrors.password = "Password is required";
      }

      // Validasi Role
      if (!formData.role) {
        newErrors.role = "Role is required";
      }

      setErrors(newErrors);

      // Check apakah ada error
      if (Object.values(newErrors).some((err) => err !== "")) {
        return;
      }

      // Submit ke stored procedure sp_register_user
      const payload = {
        nik: formData.nik,
        user_id: formData.user_id,
        email: formData.email,
        password: formData.password,
        role: String(formData.role) // SP expect CHAR(1)
      };
      createMutation.mutate(payload);
    } else {
      // Validasi untuk EDIT
      const newErrors = {
        user_id: "",
        username: "",
        email: "",
        role: ""
      };

      // Validasi User ID
      if (!formData.user_id.trim()) {
        newErrors.user_id = "User ID is required";
      }

      // Validasi Username
      if (!formData.username.trim()) {
        newErrors.username = "Username is required";
      }

      // Validasi Email
      if (!formData.email.trim()) {
        newErrors.email = "Email is required";
      } else if (!isValidEmail(formData.email.trim())) {
        newErrors.email = "Please ensure email is valid (e.g. user@example.com)";
      }

      // Validasi Role
      if (!formData.role) {
        newErrors.role = "Role is required";
      }

      setErrors(newErrors);

      // Check apakah ada error
      if (Object.values(newErrors).some((err) => err !== "")) {
        return;
      }

      const payload = {
        userid: formData.user_id,
        username: formData.username,
        email: formData.email,
        role: String(formData.role)
      };
      updateMutation.mutate({ nik: formData.nik, payload });
    }
  };

  const handleDelete = async (nik, username, event) => {
    event.stopPropagation();
    try {
      await confirm({
        description: `Are you sure you want to delete "${username}"?`,
        title: "Delete User",
        confirmationText: "Delete",
        cancellationText: "Cancel"
      });
      deleteMutation.mutate(nik);
    } catch {
      console.log("Delete cancelled");
    }
  };

  // Columns
  const columns = useMemo(
    () => [
      {
        header: "No",
        accessorKey: "index",
        size: 60,
        enableSorting: false,
        cell: (info) => info.row.index + 1 + pagination.pageIndex * pagination.pageSize
      },
      { header: "NIK", accessorKey: "nik", size: 150 },
      { header: "User ID", accessorKey: "userid", size: 150 },
      { header: "Username", accessorKey: "username", size: 180 },
      { header: "Email", accessorKey: "email", size: 200 },
      {
        header: "Role",
        accessorKey: "role",
        size: 120,
        cell: (info) => {
          const roleValue = Number(info.getValue());
          return roleValue === 1 ? "Admin" : roleValue === 2 ? "User" : "-";
        }
      },
      {
        header: "Actions",
        accessorKey: "actions",
        size: 120,
        enableSorting: false,
        cell: (info) => {
          const row = info.row.original;
          return (
            <Box sx={{ display: "flex", gap: 1, justifyContent: "center" }}>
              <Tooltip title="Edit">
                <IconButton
                  size="small"
                  color="primary"
                  onClick={(e) => handleOpenEditModal(row, e)}
                >
                  <Edit fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Delete">
                <IconButton
                  size="small"
                  color="error"
                  onClick={(e) => handleDelete(row.nik, row.username, e)}
                >
                  <Delete fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          );
        }
      }
    ],
    [pagination.pageIndex, pagination.pageSize]
  );

  const table = useReactTable({
    data: data || [],
    columns,
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel()
  });

  if (isLoading) {
    return (
      <Container>
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: 400 }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (isError) {
    return (
      <Container>
        <Typography color="error">
          Error loading users: {error?.message || "Unknown error"}
        </Typography>
      </Container>
    );
  }

  return (
    <Container>
      <Box className="breadcrumb">
        <Breadcrumb
          routeSegments={[{ name: "Management", path: "/management/users" }, { name: "Users" }]}
        />
      </Box>

      <MainCard>
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<Icon>add</Icon>}
            onClick={handleOpenAddModal}
          >
            Add User
          </Button>
        </Box>

        <TableContainer sx={{ maxHeight: 600 }}>
          <Table stickyHeader>
            <TableHead>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableCell
                      key={header.id}
                      align="left"
                      sx={{ fontWeight: 600, fontSize: 14 }}
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getIsSorted() && (
                        <TableSortLabel active direction={header.column.getIsSorted()} />
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableHead>
            <TableBody>
              {table.getRowModel().rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length} align="center">
                    No users found.
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow hover key={row.id}>
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id}>
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </MainCard>

      {/* Add/Edit Modal */}
      <Dialog open={openModal} onClose={handleCloseModal} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography variant="h6">{modalMode === "add" ? "Add User" : "Edit User"}</Typography>
            <IconButton onClick={handleCloseModal} size="small">
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent dividers>
          <Grid2 container spacing={2} sx={{ mt: 0.5 }}>
            <Grid2 size={12}>
              <TextField
                fullWidth
                label="NIK"
                name="nik"
                value={formData.nik}
                onChange={handleInputChange}
                required
                disabled={modalMode === "edit"}
                error={!!errors.nik}
                helperText={errors.nik || ""}
                placeholder="Enter NIK (Employee Code)"
                autoComplete="off"
              />
            </Grid2>
            <Grid2 size={12}>
              <TextField
                fullWidth
                label="User ID"
                name="user_id"
                value={formData.user_id}
                onChange={handleInputChange}
                required
                error={!!errors.user_id}
                helperText={errors.user_id || ""}
                placeholder="Enter User ID"
                autoComplete="off"
              />
            </Grid2>

            {/* Username field hanya untuk EDIT */}
            {modalMode === "edit" && (
              <Grid2 size={12}>
                <TextField
                  fullWidth
                  label="Username"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  required
                  disabled
                  error={!!errors.username}
                  placeholder="Enter username"
                  autoComplete="off"
                />
              </Grid2>
            )}

            <Grid2 size={12}>
              <TextField
                fullWidth
                label="Email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                error={!!errors.email}
                helperText={errors.email || ""}
                placeholder="Enter email address"
                autoComplete="off"
              />
            </Grid2>

            {/* Password field hanya untuk ADD */}
            {modalMode === "add" && (
              <Grid2 size={12}>
                <TextField
                  fullWidth
                  label="Password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter password"
                  autoComplete="new-password"
                />
              </Grid2>
            )}

            <Grid2 size={12}>
              <FormControl fullWidth required error={!!errors.role}>
                <InputLabel>Role</InputLabel>
                <Select name="role" value={formData.role} onChange={handleInputChange} label="Role">
                  <MenuItem value={1}>Admin</MenuItem>
                  <MenuItem value={2}>User</MenuItem>
                </Select>
                {errors.role && <FormHelperText>{errors.role}</FormHelperText>}
              </FormControl>
            </Grid2>
          </Grid2>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleCloseModal} variant="outlined" color="inherit">
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            color="primary"
            disabled={createMutation.isPending || updateMutation.isPending}
          >
            {createMutation.isPending || updateMutation.isPending ? (
              <CircularProgress size={20} color="inherit" />
            ) : modalMode === "add" ? (
              "Add"
            ) : (
              "Update"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default UserTable;
