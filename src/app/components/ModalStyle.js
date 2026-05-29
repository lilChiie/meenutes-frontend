import { createStyles, useTheme } from '@mui/material';

export default function ModalStyle() {
  const theme = useTheme();
  return createStyles({
    root: {
      position: 'absolute',
      top: '30%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      width: '80%',
      height: 'auto',
      bgcolor: 'background.paper',
      border: '2px solid #000',
      boxShadow: 24,
      padding: theme.spacing(6),
      [theme.breakpoints.down('sm')]: {
        width: '90%',
        height: 'auto',
        padding: theme.spacing(2)
      },
      [theme.breakpoints.up('md')]: {
        width: '70%',
        height: 'auto',
        padding: theme.spacing(6)
      },
      [theme.breakpoints.up('lg')]: {
        width: '60%',
        height: 'auto',
        padding: theme.spacing(8)
      }
    }
  });
}
