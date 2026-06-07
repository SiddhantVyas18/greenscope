import { useEffect, useRef, useState } from "react";
import "./App.css";

function App() {
const [myLocation, setMyLocation] = useState({

  lat: 28.6139,

  lon: 77.2090

});
const planes = [

  {

    name:"AI302",

    lat:28.70,

    lon:77.30

  },


  {

    name:"EK512",

    lat:28.50,

    lon:77.05

  }

];
  const radar = useRef(null);

  useEffect(() => {

    const canvas = radar.current;
    const ctx = canvas.getContext("2d");

    let angle = 0;

    function drawRadar() {

      // dark background with fading effect
      ctx.fillStyle = "rgba(0, 15, 0, 0.2)";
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
      ctx.lineWidth = 1;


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


      // radar sweep arm

      let endX =
        centerX + 350 * Math.cos(angle);

      let endY =
        centerY + 350 * Math.sin(angle);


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


      angle += 0.02;


      // GPS aircraft

planes.forEach((plane)=>{


let position = convertToRadar(plane);


aircraft(

position.x,

position.y,

plane.name

);


});


      requestAnimationFrame(drawRadar);

    }


function convertToRadar(plane){

const kmPerDegree = 111;


let northSouth =

(plane.lat - myLocation.lat)

* kmPerDegree;


let eastWest =

(plane.lon - myLocation.lon)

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
    function aircraft(x, y, name) {

      ctx.fillStyle = "#00ff66";

      ctx.beginPath();

      ctx.font = "20px monospace";

ctx.fillText(
  "✈",
  x,
  y
);


      ctx.font = "15px monospace";

      ctx.fillText(
        name,
        x + 12,
        y
      );

    }


    drawRadar();


  }, []);


  return (

    <canvas

      ref={radar}

      width="800"

      height="800"

    />

  );

}


export default App;