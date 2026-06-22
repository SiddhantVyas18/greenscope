import { useEffect, useRef } from "react";
import "./App.css";

function App() {
const myLocation = useRef({

  lat: 28.6139,

  lon: 77.2090

});

const radarRange = 50;

const planes = useRef([]);

const radar = useRef(null);

const selectedPlane = useRef(null);
const aircraftTrails = useRef({});
const audioContext = useRef(null);
const radarHum = useRef(null);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition(

(position) => {

  console.log("GPS CONNECTED");

  myLocation.current = {

    lat: position.coords.latitude,

    lon: position.coords.longitude

  };


},

(error) => {

  console.log("GPS FAILED");

  console.log(error);

}

);
async function getAircraft(){

try {

const response = await fetch(

import.meta.env.VITE_API_URL

+

"/aircraft?lat="

+ myLocation.current.lat

+ "&lon="

+ myLocation.current.lon

);


const data = await response.json();


planes.current = data.states

.filter(
plane => plane[5] && plane[6]
)

.map(

plane => ({

name:

plane[1]?.trim() || "UNKNOWN",


lon:

plane[5],


lat:

plane[6],


altitude:

Number(plane[7]),


heading:

plane[4],

speed:

plane[8],

registration:

plane[2],

type:

plane[3]

})

);





}

catch(error){

console.log(
"AIRCRAFT ERROR",
error
);

}

}



getAircraft();


setInterval(
getAircraft,
5000
);

    const canvas = radar.current;
    const ctx = canvas.getContext("2d");
    

    let angle = 0;

    function drawRadar() {

      // dark background with fading effect
      ctx.fillStyle = "rgba(0, 15, 0, 0.35)";
      ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
      );


      let centerX = canvas.width / 2;
      let centerY = canvas.height / 2;
      

// compass letters

ctx.fillStyle = "#00ff66";

ctx.font = "20px monospace";

ctx.fillText(
  "N",
  centerX - 5,
  40
);

ctx.fillText(
  "S",
  centerX - 5,
  canvas.height - 30
);

ctx.fillText(
  "W",
  30,
  centerY
);

ctx.fillText(
  "E",
  canvas.width - 40,
  centerY
);
// crosshair
ctx.strokeStyle = "#00ff66";

ctx.lineWidth = 2;
ctx.beginPath();

ctx.moveTo(
  centerX,
  50
);

ctx.lineTo(
  centerX,
  canvas.height - 50
);


ctx.moveTo(
  50,
  centerY
);


ctx.lineTo(
  canvas.width - 50,
  centerY
);


ctx.stroke();
      // radar circles
      ctx.strokeStyle = "#00ff66";
      ctx.lineWidth = 2;
      ctx.shadowBlur = 1;

ctx.shadowColor = "#99efbb";


      for (let radius = 100; radius <= 350; radius += 100) {

        ctx.beginPath();

        ctx.arc(
          centerX,
          centerY,
          radius,
          0,
          Math.PI * 2
        );

        ctx.stroke();

      }


      // radar sweep trail

for(let i = 0; i < 45; i++){


let trailAngle =
angle - i * 0.015;


let trailX =
centerX + 350 * Math.cos(trailAngle);


let trailY =
centerY + 350 * Math.sin(trailAngle);


ctx.beginPath();


ctx.moveTo(
centerX,
centerY
);


ctx.lineTo(
trailX,
trailY
);


ctx.strokeStyle =
"rgba(0,255,100," + (0.6 - i * 0.012) + ")";


ctx.lineWidth =
5;


ctx.stroke();


}


// main sweep line

let endX =
centerX + 350 * Math.cos(angle);


let endY =
centerY + 350 * Math.sin(angle);


ctx.strokeStyle = "#00ff66";

ctx.lineWidth = 3;


ctx.beginPath();


ctx.moveTo(
centerX,
centerY
);


ctx.lineTo(
endX,
endY
);


ctx.stroke();


angle += 0.01;


      // GPS aircraft

planes.current.forEach((plane)=>{
  let distance = getDistance(plane);


if(distance > radarRange){

return;

}


let position = convertToRadar(plane);

plane.screenX = position.x;

plane.screenY = position.y;

if(!aircraftTrails.current[plane.name]){

aircraftTrails.current[plane.name] = [];

}


aircraftTrails.current[plane.name].push({

x: position.x,

y: position.y

});


if(aircraftTrails.current[plane.name].length > 5){

aircraftTrails.current[plane.name].shift();

}
aircraftTrails.current[plane.name].forEach(
(point, index)=>{


ctx.fillStyle =
"rgba(255,255,255," + (index * 0.15) + ")";


ctx.beginPath();


ctx.arc(
point.x,
point.y,
2,
0,
Math.PI * 2
);


ctx.fill();


}

);
aircraft(

position.x,

position.y,

plane.name,

plane.altitude,

plane

);


});
// radar information display

ctx.fillStyle = "#00ff66";

ctx.font = "16px monospace";


ctx.fillText(
  "GREEN SCOPE",
  520,
  120
);


ctx.fillText(
  "LAT: " + myLocation.current.lat.toFixed(4),
  520,
  150
);


ctx.fillText(
  "LON: " + myLocation.current.lon.toFixed(4),
  520,
  180
);


ctx.fillText(
  "RANGE: " + radarRange + " NM",
  520,
  210
);

if(selectedPlane.current){


// information box

ctx.fillStyle = "rgba(0,0,0,0.3)";

ctx.fillRect(
170,
90,
135,
130
);


// border

ctx.strokeStyle = "#FFF000";
ctx.lineWidth = 1;
ctx.strokeRect(
170,
90,
135,
130
);


// text

ctx.fillStyle = "#FFF000";

ctx.font = "bold 11px monospace";


ctx.fillText(
"AIRCRAFT",
175,
100
);


ctx.font = "10px monospace";


ctx.fillText(
"CALLSIGN : " + selectedPlane.current.name,
175,
115
);

ctx.fillText(
"REG      : " + selectedPlane.current.registration,
175,
130
);


ctx.fillText(
"TYPE     : " + selectedPlane.current.type,
175,
145
);


ctx.fillText(
"ALT      : FL" + Math.round(selectedPlane.current.altitude / 100),
175,
160
);


ctx.fillText(
"HDG      : " + Math.round(selectedPlane.current.heading) + "°",
175,
175
);

ctx.fillText(
"SPD      : " + Math.round(selectedPlane.current.speed) + " KT",
175,
190
);

ctx.fillText(
"DIST     : " + getDistance(selectedPlane.current).toFixed(1) + " NM",
175,
205
);


}

      requestAnimationFrame(drawRadar);

    }

function getDistance(plane){

const kmPerDegree = 111;


let northSouth =

(plane.lat - myLocation.current.lat)

* kmPerDegree;


let eastWest =

(plane.lon - myLocation.current.lon)

* kmPerDegree;


let distanceKm = Math.sqrt(

northSouth * northSouth

+

eastWest * eastWest

);


return distanceKm * 0.539957;

}
function convertToRadar(plane){

const kmPerDegree = 111;


let northSouth =

(plane.lat - myLocation.current.lat)

* kmPerDegree;


let eastWest =

(plane.lon - myLocation.current.lon)

* kmPerDegree;


let scale = 5;


return {

x:

canvas.width/2

+ eastWest*scale,


y:

canvas.height/2

- northSouth*scale


};


}



   function aircraft(x, y, name, altitude, plane) {
    plane.screenX = x;

plane.screenY = y;

ctx.fillStyle = "#00ff66";


ctx.font = "20px monospace";

if(

selectedPlane.current &&

selectedPlane.current.name === name

){

ctx.fillStyle = "#FFF000";

}

else{

ctx.fillStyle = "#FFFFFF";

}

ctx.beginPath();

ctx.arc(
x,
y,
4,
0,
Math.PI * 2
);

ctx.fill();




/*
ctx.fillText(

"FL" + Math.round(Number(altitude) / 100),

x + 15,

y + 18

);
*/
}


    drawRadar();


  }, []);
function startRadarSound(){

if(radarHum.current){

return;

}


audioContext.current =
new AudioContext();


const oscillator =
audioContext.current.createOscillator();


const gain =
audioContext.current.createGain();


oscillator.type = "sawtooth";


oscillator.frequency.value = 55;


gain.gain.value = 0.015;


oscillator.connect(
gain
);


gain.connect(
audioContext.current.destination
);


oscillator.start();


radarHum.current = oscillator;


}
  function handleRadarClick(event){
    
let clickedPlane = null;
const rect = radar.current.getBoundingClientRect();

const mouseX =
(event.clientX - rect.left)
*
(radar.current.width / rect.width);


const mouseY =
(event.clientY - rect.top)
*
(radar.current.height / rect.height);




planes.current.forEach((plane)=>{

  


const distance = Math.sqrt(

(mouseX - plane.screenX) ** 2

+

(mouseY - plane.screenY) ** 2

);




if(distance < 30){

clickedPlane = plane;

}


});


if(clickedPlane){

selectedPlane.current = clickedPlane;




}

else{

selectedPlane.current = null;

}


}


  return (

    <canvas

    onClick={handleRadarClick}
    
      ref={radar}

      width="800"

      height="800"

    />

  );

}


export default App;