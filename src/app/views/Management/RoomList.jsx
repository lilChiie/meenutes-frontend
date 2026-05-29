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
  useTheme,
  useMediaQuery,
  FormControl,
  Select,
  MenuItem,
  TextField,
  Chip,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  Grid2,
  DialogActions,
  Switch,
  FormControlLabel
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
import dayjs from "dayjs";
import React, { useState, useMemo, useCallback } from "react";
import { toast } from "react-toastify";
import { useConfirm } from "material-ui-confirm";
import { Edit, Delete, Close } from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useMeetingRooms } from "app/hooks/useMeetingRooms";
import { createMeetingRoom, updateMeetingRoom, deleteMeetingRoom } from "@api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);

const Container = styled("div")(({ theme }) => ({
  margin: "30px",
  [theme.breakpoints.down("sm")]: { margin: "16px" },
  "& .breadcrumb": {
    marginBottom: "30px",
    [theme.breakpoints.down("sm")]: { marginBottom: "16px" }
  }
}));

const MeetingRoomsTable = () => {
  const confirm = useConfirm();
  const theme = useTheme();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [sorting, setSorting] = useState([{ id: "room_name", desc: false }]);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10
  });

  // Modal states
  const [openModal, setOpenModal] = useState(false);
  const [modalMode, setModalMode] = useState("add"); // "add" or "edit"
  const [formData, setFormData] = useState({
    room_id: null,
    room_name: "",
    location: "",
    capacity: "",
    equipment: "",
    is_active: 1 // 1 = Active, 2 = Inactive
  });

  // Error states for validation
  const [errors, setErrors] = useState({
    room_name: false,
    location: false,
    capacity: false
  });

  const { data, isLoading, isError, error } = useMeetingRooms();

  // Mutations
  const createMutation = useMutation({
    mutationFn: createMeetingRoom,
    onSuccess: () => {
      queryClient.invalidateQueries(["meeting-rooms"]);
      toast.success("Meeting room added successfully");
      handleCloseModal();
    },
    onError: (error) => {
      console.error("Create error:", error.response?.data);
      toast.error(`Failed to add meeting room: ${error.response?.data?.message || error.message}`);
    }
  });

  const updateMutation = useMutation({
    mutationFn: updateMeetingRoom,
    onSuccess: () => {
      queryClient.invalidateQueries(["meeting-rooms"]);
      toast.success("Meeting room updated successfully");
      handleCloseModal();
    },
    onError: (error) => {
      console.error("Update error:", error.response?.data);
      toast.error(
        `Failed to update meeting room: ${error.response?.data?.message || error.message}`
      );
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteMeetingRoom,
    onSuccess: () => {
      queryClient.invalidateQueries(["meeting-rooms"]);
      toast.success("Meeting room deleted successfully");
    },
    onError: (error) => {
      console.error("Delete error:", error.response?.data);
      toast.error(
        `Failed to delete meeting room: ${error.response?.data?.message || error.message}`
      );
    }
  });

  const handleOpenAddModal = useCallback(() => {
    setModalMode("add");
    setFormData({
      room_id: null,
      room_name: "",
      location: "",
      capacity: "",
      equipment: "",
      is_active: 1
    });
    setErrors({
      room_name: false,
      location: false,
      capacity: false
    });
    setOpenModal(true);
  }, []);

  const handleOpenEditModal = useCallback((row, event) => {
    event.stopPropagation();
    setModalMode("edit");
    setFormData({
      room_id: row.room_id,
      room_name: row.room_name,
      location: row.location || "",
      capacity: row.capacity || "",
      equipment: row.equipment || "",
      is_active: row.is_active
    });
    setErrors({
      room_name: false,
      location: false,
      capacity: false
    });
    setOpenModal(true);
  }, []);

  const handleCloseModal = useCallback(() => {
    setOpenModal(false);
    setFormData({
      room_id: null,
      room_name: "",
      location: "",
      capacity: "",
      equipment: "",
      is_active: 1
    });
    setErrors({
      room_name: false,
      location: false,
      capacity: false
    });
  }, []);

  const handleInputChange = useCallback(
    (e) => {
      const { name, value } = e.target;
      setFormData((prev) => ({
        ...prev,
        [name]: value
      }));

      // Clear error when user starts typing
      if (errors[name]) {
        setErrors((prev) => ({
          ...prev,
          [name]: false
        }));
      }
    },
    [errors]
  );

  const handleSwitchChange = useCallback((e) => {
    setFormData((prev) => ({
      ...prev,
      is_active: e.target.checked ? 1 : 2
    }));
  }, []);

  const handleSubmit = useCallback(async () => {
    // Validation
    const newErrors = {
      room_name: !formData.room_name.trim(),
      location: !formData.location.trim(),
      capacity: !formData.capacity || Number(formData.capacity) <= 0
    };

    setErrors(newErrors);

    // Check if there are any errors
    if (Object.values(newErrors).some((error) => error)) {
      toast.error("Please fill in all required fields correctly");
      return;
    }

    const payload = {
      room_name: formData.room_name.trim(),
      location: formData.location.trim(),
      capacity: Number(formData.capacity),
      equipment: formData.equipment.trim() || "",
      is_active: formData.is_active
    };

    console.log("Payload being sent:", payload);

    if (modalMode === "add") {
      createMutation.mutate(payload);
    } else {
      updateMutation.mutate({
        id: formData.room_id,
        payload: payload
      });
    }
  }, [formData, modalMode, createMutation, updateMutation]);

  const handleDelete = useCallback(
    async (id, roomName, event) => {
      event.stopPropagation();
      try {
        await confirm({
          description: `Are you sure you want to delete "${roomName}"?`,
          title: "Delete Meeting Room",
          confirmationText: "Delete",
          cancellationText: "Cancel"
        });
        deleteMutation.mutate(id);
      } catch (error) {
        console.log("Delete cancelled");
      }
    },
    [confirm, deleteMutation]
  );

  const columns = useMemo(
    () => [
      {
        header: "No",
        accessorKey: "index",
        size: 60,
        enableSorting: false,
        cell: (info) => info.row.index + 1 + pagination.pageIndex * pagination.pageSize
      },
      {
        header: "Room Name",
        accessorKey: "room_name",
        size: 200,
        cell: (info) => (
          <Box
            sx={{
              maxWidth: 200,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis"
            }}
          >
            {info.getValue() || "-"}
          </Box>
        )
      },
      {
        header: "Location",
        accessorKey: "location",
        size: 180,
        cell: (info) => (
          <Box
            sx={{
              maxWidth: 180,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis"
            }}
          >
            {info.getValue() || "-"}
          </Box>
        )
      },
      {
        header: "Capacity",
        accessorKey: "capacity",
        size: 100,
        align: "center",
        cell: (info) => (
          <Box sx={{ textAlign: "center" }}>
            {info.getValue() ? `${info.getValue()} people` : "-"}
          </Box>
        )
      },
      {
        header: "Equipment",
        accessorKey: "equipment",
        size: 250,
        enableSorting: false,
        cell: (info) => (
          <Box
            sx={{
              maxWidth: 250,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis"
            }}
          >
            {info.getValue() || "-"}
          </Box>
        )
      },
      {
        header: "Status",
        accessorKey: "is_active",
        size: 120,
        align: "center",
        cell: (info) => {
          const isActive = info.getValue();
          return (
            <Chip
              label={isActive === 1 ? "Active" : "Inactive"}
              color={isActive === 1 ? "success" : "error"}
              size="small"
            />
          );
        }
      },
      {
        header: "Actions",
        accessorKey: "actions",
        size: 120,
        align: "center",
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
                  onClick={(e) => handleDelete(row.room_id, row.room_name, e)}
                >
                  <Delete fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          );
        }
      }
    ],
    [pagination.pageIndex, pagination.pageSize, handleOpenEditModal, handleDelete]
  );

  // Apply filters and map is_active
  const tableData = useMemo(() => {
    if (!data || !Array.isArray(data)) return [];
    return data.map((room) => ({
      ...room,
      is_active: room.is_active === true || room.is_active === 1 ? 1 : 2
    }));
  }, [data]);

  const table = useReactTable({
    data: tableData,
    columns,
    state: {
      sorting,
      pagination
    },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: false,
    pageCount: -1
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
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: 400 }}>
          <Typography color="error">
            Error loading meeting rooms: {error?.message || "Unknown error"}
          </Typography>
        </Box>
      </Container>
    );
  }

  return (
    <Container>
      <Box className="breadcrumb">
        <Breadcrumb
          routeSegments={[
            { name: "Management", path: "/management/meeting-rooms" },
            { name: "Meeting Rooms" }
          ]}
        />
      </Box>

      <MainCard>
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mb: 2,
            flexWrap: "wrap",
            gap: 2
          }}
        >
          <Button
            variant="contained"
            color="primary"
            startIcon={<Icon>add</Icon>}
            onClick={handleOpenAddModal}
          >
            Add Meeting Room
          </Button>
        </Box>

        <TableContainer sx={{ maxHeight: 600, overflowX: "auto" }}>
          <Table stickyHeader aria-label="meeting rooms table">
            <TableHead>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id} sx={{ backgroundColor: "grey.100" }}>
                  {headerGroup.headers.map((header) => (
                    <TableCell
                      key={header.id}
                      align={header.column.columnDef.align || "left"}
                      onClick={header.column.getToggleSortingHandler()}
                      sx={{
                        cursor: header.column.getCanSort() ? "pointer" : "default",
                        width: header.column.columnDef.size,
                        maxWidth: header.column.columnDef.size,
                        px: 2,
                        py: 1,
                        whiteSpace: "nowrap",
                        fontWeight: 600,
                        fontSize: 14
                      }}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {{
                        asc: <TableSortLabel active direction="asc" />,
                        desc: <TableSortLabel active direction="desc" />
                      }[header.column.getIsSorted()] ?? null}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableHead>

            <TableBody>
              {table.getRowModel().rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length} align="center" sx={{ py: 4 }}>
                    No meeting rooms found.
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    hover
                    key={row.id}
                    sx={{
                      cursor: "pointer",
                      "&:hover": { backgroundColor: "primary.50" }
                    }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell
                        key={cell.id}
                        align={cell.column.columnDef.align || "left"}
                        sx={{
                          width: cell.column.columnDef.size,
                          maxWidth: cell.column.columnDef.size,
                          px: 2,
                          py: 1.5,
                          whiteSpace: "normal",
                          wordBreak: "break-word",
                          borderBottom: "1px solid #eee",
                          fontSize: 13
                        }}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Pagination */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              px: 2,
              py: 2,
              borderTop: 1,
              borderColor: "divider",
              backgroundColor: "grey.50",
              flexWrap: "wrap",
              gap: 1
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Showing <strong>{table.getRowModel().rows.length}</strong> of{" "}
              <strong>{tableData.length}</strong> entries
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <Button
                variant="outlined"
                size="small"
                onClick={() => table.setPageIndex(0)}
                disabled={!table.getCanPreviousPage()}
              >
                First
              </Button>
              <Button
                variant="outlined"
                size="small"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
              >
                Prev
              </Button>
              <Typography variant="body2" sx={{ mx: 1 }}>
                Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
              </Typography>
              <Button
                variant="outlined"
                size="small"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
              >
                Next
              </Button>
              <Button
                variant="outlined"
                size="small"
                onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                disabled={!table.getCanNextPage()}
              >
                Last
              </Button>

              <FormControl size="small" sx={{ ml: 2, minWidth: 80 }}>
                <Select
                  value={table.getState().pagination.pageSize}
                  onChange={(e) => table.setPageSize(Number(e.target.value))}
                >
                  {[5, 10, 25, 50, 100].map((size) => (
                    <MenuItem key={size} value={size}>
                      {size} / page
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </Box>
        </TableContainer>
      </MainCard>

      {/* Add/Edit Modal */}
      <Dialog open={openModal} onClose={handleCloseModal} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography variant="h6">
              {modalMode === "add" ? "Add Meeting Room" : "Edit Meeting Room"}
            </Typography>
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
                label="Room Name"
                name="room_name"
                value={formData.room_name}
                onChange={handleInputChange}
                required
                error={errors.room_name}
                helperText={errors.room_name ? "Room name is required" : ""}
                placeholder="e.g., Conference Room A"
              />
            </Grid2>
            <Grid2 size={12}>
              <TextField
                fullWidth
                label="Location"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                required
                error={errors.location}
                helperText={errors.location ? "Location is required" : ""}
                placeholder="e.g., Floor 1, Building A"
              />
            </Grid2>
            <Grid2 size={12}>
              <TextField
                fullWidth
                label="Capacity"
                name="capacity"
                type="number"
                value={formData.capacity}
                onChange={handleInputChange}
                required
                error={errors.capacity}
                helperText={errors.capacity ? "Capacity must be greater than 0" : ""}
                placeholder="e.g., 10"
                inputProps={{ min: 1 }}
              />
            </Grid2>
            <Grid2 size={12}>
              <TextField
                fullWidth
                label="Equipment"
                name="equipment"
                value={formData.equipment}
                onChange={handleInputChange}
                multiline
                rows={3}
                placeholder="e.g., Projector, Whiteboard, Video Conference"
              />
            </Grid2>
            <Grid2 size={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.is_active === 1}
                    onChange={handleSwitchChange}
                    color="success"
                  />
                }
                label="Active"
              />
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

export default MeetingRoomsTable;
