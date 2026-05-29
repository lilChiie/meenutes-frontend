import { Card, CardHeader, CardContent, styled } from "@mui/material";

const CardRoot = styled(Card)({
  height: "100%",
  padding: "0" // padding dipindah ke CardContent supaya header rapi
});

const MainCard = ({ title, secondary, children }) => {
  return (
    <CardRoot elevation={6}>
      {(title || secondary) && (
        <CardHeader
          title={title}
          action={secondary}
          sx={{ pb: 0 }} // biar header nggak nambah padding berlebihan
        />
      )}
      <CardContent sx={{ p: 2 }}>{children}</CardContent>
    </CardRoot>
  );
};

export default MainCard;
