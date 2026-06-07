import express from "express";
import cors from "cors";
import axios from "axios";


const app = express();

app.use(cors());


// aircraft memory
let aircraftCache = null;
let lastUpdate = 0;


app.get("/aircraft", async (req, res) => {


const userLat = Number(req.query.lat);

const userLon = Number(req.query.lon);


console.log(
"Radar position:",
userLat,
userLon
);


const now = Date.now();


  // use stored aircraft for 60 seconds

  if (
    aircraftCache &&
    now - lastUpdate < 300000
  ) {

    return res.json(
      aircraftCache
    );

  }


  try {


    console.log(
      "Downloading fresh aircraft..."
    );


    const response = await axios.get(

"https://opensky-network.org/api/states/all",

{

params: {

lamin: userLat - 3,

lamax: userLat + 3,

lomin: userLon - 3,

lomax: userLon + 3

}

}

);


    aircraftCache = response.data;

    lastUpdate = now;


    res.json(
      aircraftCache
    );


  } catch (error) {


    console.log(
      "Aircraft API error:",
      error.message
    );


    if (aircraftCache) {

      res.json(
        aircraftCache
      );

    } else {

res.json({

states:[

[
"sim001",
"SIM001",
"",
"",
90,
77.30,
28.70,
11000
],

[
"sim002",
"SIM002",
"",
"",
220,
77.05,
28.50,
12000
],

[
"sim003",
"SIM003",
"",
"",
45,
77.40,
28.65,
9000
]

]

});

}

  }

});


app.listen(4000, () => {

  console.log(
    "GreenScope server running on port 4000"
  );

});