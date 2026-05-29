import {
  Box,
  Button,
  Icon,
  Modal,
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
  InputLabel,
  Select,
  MenuItem,
  TextField,
  InputAdornment,
  Chip,
  Popover,
  List,
  ListItem,
  ListItemButton,
  ListItemText
} from "@mui/material";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  useReactTable
} from "@tanstack/react-table";
import { Breadcrumb } from "app/components";
import MainCard from "app/components/MainCard";
import dayjs from "dayjs";
import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { useConfirm } from "material-ui-confirm";
import { Search, FilterList, Check } from "@mui/icons-material";
import { getMeetings } from "@api";
import { useNavigate } from "react-router-dom";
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

const MeetingManagementTable = () => {
  const confirm = useConfirm();
  const theme = useTheme();
  const isMdScreen = useMediaQuery(theme.breakpoints.up("lg"));

  const [sorting, setSorting] = useState([{ id: "start_date_time", desc: false }]);
  const [filtering, setFiltering] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [roomFilter, setRoomFilter] = useState("");
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10
  });

  // Popover states
  const [statusFilterAnchor, setStatusFilterAnchor] = useState(null);
  const statusFilterOpen = Boolean(statusFilterAnchor);

  const [roomFilterAnchor, setRoomFilterAnchor] = useState(null);
  const roomFilterOpen = Boolean(roomFilterAnchor);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["meetings-data"],
    queryFn: getMeetings,
    retry: 1
  });

  const roomOptions = useMemo(() => {
    if (!data) return [];
    const uniqueRooms = Array.from(new Set(data.map((item) => item.room_id)));
    return uniqueRooms.map((id) => {
      const room = data.find((item) => item.room_id === id);
      return { value: id.toString(), label: room?.room_name || `Room ${id}` };
    });
  }, [data]);

  const navigate = useNavigate();

  const handleDoubleClick = (id) => {
    navigate(`/meeting/detail?id=${id}`);
  };

  const statusOptions = useMemo(() => {
    return [
      { value: "", label: "All Statuses" },
      { value: "1", label: "Scheduled" },
      { value: "2", label: "In Progress" },
      { value: "3", label: "Completed" },
      { value: "4", label: "Cancelled" }
    ];
  }, []);

  // Handlers for status filter
  const handleStatusFilterClick = (event) => {
    setStatusFilterAnchor(event.currentTarget);
  };
  const handleStatusFilterClose = () => {
    setStatusFilterAnchor(null);
  };
  const handleStatusFilterSelect = (value) => {
    setStatusFilter(value);
    handleStatusFilterClose();
  };
  const getStatusFilterLabel = () => {
    const selectedOption = statusOptions.find((option) => option.value === statusFilter);
    return selectedOption ? selectedOption.label : "All Statuses";
  };

  // Handlers for room filter
  const handleRoomFilterClick = (event) => {
    setRoomFilterAnchor(event.currentTarget);
  };
  const handleRoomFilterClose = () => {
    setRoomFilterAnchor(null);
  };
  const handleRoomFilterSelect = (value) => {
    setRoomFilter(value);
    handleRoomFilterClose();
  };
  const getRoomFilterLabel = () => {
    if (!roomFilter) return "All Rooms";
    const selectedRoom = roomOptions.find((option) => option.value === roomFilter);
    return selectedRoom ? selectedRoom.label : "All Rooms";
  };

  const columns = useMemo(
    () => [
      {
        header: "No",
        accessorKey: "index",
        size: 60,
        cell: (info) => info.row.index + 1 + pagination.pageIndex * pagination.pageSize
      },
      {
        header: "Meeting Title",
        accessorKey: "meeting_title",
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
        header: "Purpose",
        accessorKey: "meeting_purpose",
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
        header: "Start Date & Time",
        accessorKey: "start_date_time",
        size: 160,
        cell: (info) => {
          const value = info.getValue();
          if (!value) return "-";
          const formatted = dayjs.utc(value).format("DD MMM YYYY, HH:mm");

          return <Box sx={{ whiteSpace: "nowrap" }}>{formatted}</Box>;
        }
      },
      {
        header: "End Date & Time",
        accessorKey: "end_date_time",
        size: 160,
        cell: (info) => {
          const value = info.getValue();
          if (!value) return "-";
          const formatted = dayjs.utc(value).format("DD MMM YYYY, HH:mm");

          return <Box sx={{ whiteSpace: "nowrap" }}>{formatted}</Box>;
        }
      },
      {
        header: "Room",
        accessorKey: "room_name",
        size: 100,
        cell: (info) => info.getValue() || "-"
      },
      {
        header: "Author Name",
        accessorKey: "author_name",
        size: 130,
        cell: (info) => info.getValue() || "-"
      },
      {
        header: "Status",
        accessorKey: "status_id",
        size: 120,
        align: "center",
        cell: (info) => {
          const statusId = info.getValue();
          let color = "default";
          let label = "Unknown";

          switch (statusId) {
            case 1:
              color = "primary";
              label = "Scheduled";
              break;
            case 2:
              color = "warning";
              label = "In Progress";
              break;
            case 3:
              color = "success";
              label = "Completed";
              break;
            case 4:
              color = "error";
              label = "Cancelled";
              break;
          }

          return <Chip label={label} color={color} size="small" />;
        }
      }
    ],
    [pagination.pageIndex, pagination.pageSize]
  );

  // Apply filters
  const filteredData = useMemo(() => {
    if (!data) return [];
    return data.filter((item) => {
      const statusMatch = !statusFilter || item.status_id.toString() === statusFilter;
      const roomMatch = !roomFilter || item.room_id.toString() === roomFilter;
      return statusMatch && roomMatch;
    });
  }, [data, statusFilter, roomFilter]);

  const tableData = useMemo(() => filteredData || [], [filteredData]);

  const table = useReactTable({
    data: tableData,
    columns,
    state: {
      sorting,
      globalFilter: filtering,
      pagination
    },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onGlobalFilterChange: setFiltering
  });

  return (
    <Container>
      <Box className="breadcrumb">
        <Breadcrumb
          routeSegments={[
            { name: "Management", path: "/management/meetings" },
            { name: "Meeting Today" }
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
            onClick={() => {
              navigate("/booking/add");
            }}
          >
            Create Meeting
          </Button>

          <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
            {/* Status Filter */}
            <Button
              variant="outlined"
              startIcon={<FilterList />}
              onClick={handleStatusFilterClick}
              sx={{ minWidth: 150 }}
            >
              {getStatusFilterLabel()}
            </Button>
            <Popover
              open={statusFilterOpen}
              anchorEl={statusFilterAnchor}
              onClose={handleStatusFilterClose}
              anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
              transformOrigin={{ vertical: "top", horizontal: "left" }}
            >
              <List sx={{ minWidth: 200, py: 1 }}>
                {statusOptions.map((option) => (
                  <ListItem key={option.value} disablePadding>
                    <ListItemButton
                      onClick={() => handleStatusFilterSelect(option.value)}
                      selected={statusFilter === option.value}
                    >
                      <ListItemText primary={option.label} />
                      {statusFilter === option.value && <Check color="primary" sx={{ ml: 1 }} />}
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            </Popover>

            {/* Room Filter */}
            <Button
              variant="outlined"
              startIcon={<FilterList />}
              onClick={handleRoomFilterClick}
              sx={{ minWidth: 150 }}
            >
              {getRoomFilterLabel()}
            </Button>
            <Popover
              open={roomFilterOpen}
              anchorEl={roomFilterAnchor}
              onClose={handleRoomFilterClose}
              anchorOrigin={{ vertical: "bottom", horizontal: "left" }}
              transformOrigin={{ vertical: "top", horizontal: "left" }}
            >
              <List sx={{ minWidth: 200, py: 1 }}>
                <ListItem disablePadding>
                  <ListItemButton
                    onClick={() => handleRoomFilterSelect("")}
                    selected={roomFilter === ""}
                  >
                    <ListItemText primary="All Rooms" />
                    {roomFilter === "" && <Check color="primary" sx={{ ml: 1 }} />}
                  </ListItemButton>
                </ListItem>
                {roomOptions.map((room) => (
                  <ListItem key={room.value} disablePadding>
                    <ListItemButton
                      onClick={() => handleRoomFilterSelect(room.value)}
                      selected={roomFilter === room.value}
                    >
                      <ListItemText primary={room.label} />
                      {roomFilter === room.value && <Check color="primary" sx={{ ml: 1 }} />}
                    </ListItemButton>
                  </ListItem>
                ))}
              </List>
            </Popover>

            {/* Search */}
            <TextField
              size="small"
              placeholder="Search meetings..."
              value={filtering}
              onChange={(e) => setFiltering(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                )
              }}
              sx={{ minWidth: 250 }}
            />
          </Box>
        </Box>

        <TableContainer sx={{ maxHeight: 600, overflowX: "auto" }}>
          <Table stickyHeader aria-label="meetings table">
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
                    No meetings found.
                  </TableCell>
                </TableRow>
              ) : (
                table.getRowModel().rows.map((row) => (
                  <TableRow
                    hover
                    key={row.id}
                    onDoubleClick={() => handleDoubleClick(row.original.meeting_id)}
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
              <strong>{table.getFilteredRowModel().rows.length}</strong> entries
              {table.getFilteredRowModel().rows.length !== tableData.length && (
                <span>
                  {" "}
                  (filtered from <strong>{tableData.length}</strong> total)
                </span>
              )}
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
    </Container>
  );
};

export default MeetingManagementTable;
