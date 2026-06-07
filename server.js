import express from "express";
import cors from "cors";
import axios from "axios";


const app = express();

app.use(cors());


// aircraft memory
let aircraftCache = null;
let lastUpdate = 0;


app.get("/aircraft", async (req, res) => {


let userLat = Number(req.query.lat);

let userLon = Number(req.query.lon);


if(!userLat || !userLon){

userLat = 28.5562;

userLon = 77.1000;

}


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

"https://api.adsb.lol/v2/lat/"
+
userLat
+
"/lon/"
+
userLon
+
"/dist/50"

);


const converted = {

states:

response.data.ac.map(

plane => [

plane.hex,

plane.flight || "UNKNOWN",

"",

"",

plane.track,

plane.lon,

plane.lat,

plane.alt_baro

]

)

};


aircraftCache = converted;


lastUpdate = now;


return res.json(

converted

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


const PORT =
process.env.PORT || 4000;


app.listen(PORT, () => {

console.log(
"GreenScope server running on port "
+ PORT
);

});