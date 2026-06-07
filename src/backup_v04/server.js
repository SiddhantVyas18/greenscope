import express from "express";
import cors from "cors";
import axios from "axios";


const app = express();

app.use(cors());


// aircraft memory
let aircraftCache = null;
let lastUpdate = 0;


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
    now - lastUpdate < 60000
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
      "https://opensky-network.org/api/states/all"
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
"abc123",
"AIC101",
"",
"",
"",
77.30,
28.70,
11000
],

[
"def456",
"UAE512",
"",
"",
"",
77.05,
28.50,
12000
],

[
"ghi789",
"IGO721",
"",
"",
"",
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