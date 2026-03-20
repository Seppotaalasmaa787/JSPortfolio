const express = require("express");
const cors = require("cors");

const app = express();
const port = 3000;

app.use(cors());
app.use(express.json());

let data = [
  { id: 1, nimi: "Matti", puhelin: "050-1234323" },
  { id: 2, nimi: "Liisa", puhelin: "040-5432343" },
  { id: 3, nimi: "Osmo", puhelin: "044-2354334" },
];

app.get("/", (req, res) => {
  res.send("Puhelinluettelo API toimii.");
});

app.get("/data", (req, res) => {
  res.json(data);
});

app.get("/data/:nimi", (req, res) => {
  const nimi = req.params.nimi.toLowerCase();

  const loydettyHenkilo = data.find((item) => item.nimi.toLowerCase() === nimi);

  res.json(loydettyHenkilo || null);
});

app.post("/data", (req, res) => {
  const uusiHenkilo = req.body;

  if (!uusiHenkilo.nimi || !uusiHenkilo.puhelin) {
    return res.status(400).json({
      virhe: "Nimi ja puhelin ovat pakollisia.",
    });
  }

  const uusiId =
    data.length > 0 ? Math.max(...data.map((item) => item.id)) + 1 : 1;

  const lisattavaHenkilo = {
    id: uusiId,
    nimi: uusiHenkilo.nimi,
    puhelin: uusiHenkilo.puhelin,
  };

  data.push(lisattavaHenkilo);
  res.status(201).json(lisattavaHenkilo);
});

app.listen(port, () => {
  console.log(`Palvelin käynnissä osoitteessa http://localhost:${port}`);
});
