
let data; // La tabella CSV caricata da loadTable
let selezionata; // L'id del fiume da mostrare

// Valori massimi di del dataset:
let maxLength = 0;
let maxDischarge = 0;
let maxArea = 0;
let maxTributaries = 0;

// Misure e colori
let margin = 40;
let backgroundColor = '#0d221e';

// Gli stessi quattro toni di azzurro-blu 
let tempColors = ['#cdecff', '#5eaaf2', '#8ccaf8', '#3f86ee'];

// La striscia del range della temperatura 
let tempScaleMin = -20;
let tempScaleMax = 30;

// Spessore barra del discharge del fiume
let minThickness = 4;
let maxThickness = 36;

// Raggio max del cerchio per la foce
let maxMouthRadius = 40;



async function setup() {
  data = await loadTable("assets/rivers_modificata.csv", ",", "header");

  createCanvas(windowWidth, max(windowHeight, 600));

  selezionata = new URLSearchParams(window.location.search).get("id");

  // x calcolare i max su tutte le righe
  for (let rowNumber = 0; rowNumber < data.getRowCount(); rowNumber++) {
    let length = data.getNum(rowNumber, "length");
    let discharge = data.getNum(rowNumber, "discharge");
    let area = data.getNum(rowNumber, "area");
    let tributaries = data.getNum(rowNumber, "tributaries");

    if (length > maxLength) {
      maxLength = length;
    }
    if (discharge > maxDischarge) {
      maxDischarge = discharge;
    }
    if (area > maxArea) {
      maxArea = area;
    }
    if (tributaries > maxTributaries) {
      maxTributaries = tributaries;
    }
  }
}



function draw() {
  background(backgroundColor);
  noStroke();
  textAlign(LEFT, BASELINE);
  textStyle(NORMAL);

  // per cercare nella tabella la riga con quell'id
  let riga;
  for (let rowNumber = 0; rowNumber < data.getRowCount(); rowNumber++) {
    if (data.getString(rowNumber, "id") == selezionata) {
      riga = rowNumber;
    }
  }


  //valori del fiume
  let nome = data.getString(riga, "name");
  let continente = data.getString(riga, "continent");
  let paesi = data.getString(riga, "countries").replaceAll(";", ", ");
  let foce = data.getString(riga, "outflow");
  let length = data.getNum(riga, "length");
  let discharge = data.getNum(riga, "discharge");
  let area = data.getNum(riga, "area");
  let tributaries = data.getNum(riga, "tributaries");
  let tempMin = data.getNum(riga, "min_temp");
  let tempMax = data.getNum(riga, "max_temp");
  let tempAvg = data.getNum(riga, "avg_temp");

  // Colore della classe di temperatura
  let riverColor;
  if (tempAvg < 0) {
    riverColor = tempColors[0];
  } else if (tempAvg < 10) {
    riverColor = tempColors[1];
  } else if (tempAvg < 20) {
    riverColor = tempColors[2];
  } else {
    riverColor = tempColors[3];
  }

  // Titolo
  fill(255);
  textStyle(BOLD);
  textSize(26);
  text(nome.split("–")[0], margin, 54);  // split("–")[0] prende solo la prima parte del nome pk a volte il nome su excel è lungo o stano

//scritta per tornare indietro cliccando
  fill(140);
  textSize(11);
  textAlign(RIGHT, BASELINE);
  text("Click anywhere to go back", width - margin, 40);
  textAlign(LEFT, BASELINE);



  // Glifo barra del fiume 
  let cy = 170; // la linea su cui è centrata la barra
  let rulerWidth = min(width - 2 * margin - 100, 800); // lunghezza del fiume più lungo in pixel
  let barLength = map(length, 0, maxLength, 0, rulerWidth);
  let thickness = map(sqrt(discharge), 0, sqrt(maxDischarge), minThickness, maxThickness);
  let branches = round(map(log(tributaries), 0, log(maxTributaries), 1, 6));
  let mouthRadius = map(sqrt(area), 0, sqrt(maxArea), 0, maxMouthRadius);
  let barEnd = margin + barLength;

  // Rami affluenti
  stroke(riverColor);
  strokeWeight(1.5);
  strokeCap(ROUND);
  for (let b = 0; b < branches; b++) {
    let x = margin + barLength * (b + 1) / (branches + 1);
    let side = (b % 2 == 0) ? -1 : 1; // -1 = sopra, 1 = sotto
    line(x, cy, x + 12, cy + side * (thickness / 2 + 20));
  }

  // La barra 
  noStroke();
  fill(riverColor);
  rect(margin, cy - thickness / 2, barLength, thickness, 2);

  // Cerchio foce 
  stroke('#cdecff');
  strokeWeight(1.5);
  fill("205, 236, 255, 56");
  circle(barEnd, cy, mouthRadius * 2);

  // Nome foce
  noStroke();
  fill(255);
  textSize(12);
  if (barEnd + mouthRadius + 10 + textWidth(foce) < width - margin) {
    textAlign(LEFT, BASELINE);
    text(foce, barEnd + mouthRadius + 10, cy + 4);
  } else {
    textAlign(CENTER, BASELINE);
    text(foce, barEnd, cy + mouthRadius + 18);
    textAlign(LEFT, BASELINE);
  }

  // righello
  let rulerY = 225;
  stroke('#2f5a4d');
  strokeWeight(1.5);
  line(margin, rulerY, margin + rulerWidth, rulerY);

  strokeWeight(1);
  for (let km = 0; km <= 6000; km += 1000) {
    let x = margin + map(km, 0, maxLength, 0, rulerWidth);
    line(x, rulerY - 4, x, rulerY + 4);

    // Sul righello più stretto l'etichetta 6.000 si sovrapporrebbe a quella finale quindi skippo
    if (km < 6000 || rulerWidth >= 700) {
      noStroke();
      fill(138);
      textSize(11);
      textAlign(CENTER, BASELINE);
      text(km.toLocaleString('en-US'), x, rulerY + 19);
      stroke('#2f5a4d');
    }
  }
  line(margin + rulerWidth, rulerY - 4, margin + rulerWidth, rulerY + 4);
  noStroke();
  fill(138);
  textSize(11);
  textAlign(RIGHT, BASELINE);
  text(maxLength.toLocaleString('en-US') + " km", margin + rulerWidth, rulerY + 19);

  // Il tratto del righello lungo quanto questo fiume
  stroke(riverColor);
  strokeWeight(3.5);
  line(margin, rulerY, barEnd, rulerY);

    // Riga valori reali
  noStroke();
  fill("white");
  textSize(14);
  textAlign(LEFT, BASELINE);
  text(
    length.toLocaleString('en-US') + " km · " +
    discharge.toLocaleString('en-US') + " m³/s · basin " +
    area.toLocaleString('en-US') + " km² · " +
    tributaries.toLocaleString('en-US') + " tributaries",
    margin, 450
  );



  //Striscia della temperatura
  let stripWidth = 300;
  fill(255);
  textStyle(BOLD);
  textSize(12);
  text("Temperature: average " + tempAvg + " °C, range " + tempMin + " to " + tempMax + " °C", margin, 300);
  textStyle(NORMAL);

  // Le quattro classi come zone colorate 
  let zoneStarts = [-20, 0, 10, 20];
  let zoneEnds = [0, 10, 20, 30];
  for (let i = 0; i < 4; i++) {
    let zx1 = margin + map(zoneStarts[i], tempScaleMin, tempScaleMax, 0, stripWidth);
    let zx2 = margin + map(zoneEnds[i], tempScaleMin, tempScaleMax, 0, stripWidth);
    fill(tempColors[i] + '59');
    rect(zx1, 312, zx2 - zx1, 10);
  }

  // temperatura media corrispondente cerchio
  let rangeX1 = margin + map(tempMin, tempScaleMin, tempScaleMax, 0, stripWidth);
  let rangeX2 = margin + map(tempMax, tempScaleMin, tempScaleMax, 0, stripWidth);
  let avgX = margin + map(tempAvg, tempScaleMin, tempScaleMax, 0, stripWidth);
  fill(riverColor);
  rect(rangeX1, 310, rangeX2 - rangeX1, 14, 3);
  stroke(255);
  strokeWeight(2);
  fill(riverColor);
  circle(avgX, 317, 12);

  // Numeri striscia temperatura
  noStroke();
  fill(138);
  textSize(11);
  textAlign(CENTER, BASELINE);
  for (let t = tempScaleMin; t <= tempScaleMax; t += 10) {
    let tx = margin + map(t, tempScaleMin, tempScaleMax, 0, stripWidth);
    if (t == tempScaleMax) {
      text(t + " °C", tx, 341);
    } else {
      text(t, tx, 341);
    }
  }
  textAlign(LEFT, BASELINE);



  //Spessori di riferimento discharge
  let refX = margin + stripWidth + 60;
  fill(255);
  textStyle(BOLD);
  textSize(12);
  text("Discharge reference", refX, 300);
  textStyle(NORMAL);

  let refValues = [1000, 10000, 100000];
  let refYs = [315, 332, 358]; // centro verticale di ogni barra
  for (let i = 0; i < 3; i++) {
    let refThickness = map(sqrt(refValues[i]), 0, sqrt(maxDischarge), minThickness, maxThickness);
    fill(riverColor);
    rect(refX, refYs[i] - refThickness / 2, 50, refThickness, 2);
    fill(180);
    textSize(11);
    text(refValues[i].toLocaleString('en-US') + " m³/s", refX + 66, refYs[i] + 4);
  }

   
  
  // Elenco paesi attraversati
  noStroke();
  fill("white");
  textSize(14);
  textAlign(LEFT, BASELINE);
  text("Countries: " + paesi, margin, 480, width - 2 * margin);
  
}

function mousePressed() {
  window.location.href = "index.html";
}