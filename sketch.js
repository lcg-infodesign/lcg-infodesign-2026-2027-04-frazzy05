// Variabili condivise
let data; // La tabella CSV caricata da loadTable
let maxLength = 0; // Il fiume più lungo (lunghezza barre)
let maxDischarge = 0; // La portata più alta (spessore barre)
let hoveredRow; // Il numero di riga del fiume sotto il mouse (vuoto se il mouse non è su un fiume).
let selectedId; // L'id del fiume sotto il mouse, da passare alla pagina del dettaglio.

// ordine fasce
let continents = ['Asia', 'Europe', 'Africa', 'North America', 'South America', 'Oceania'];

// Tot fiumi per ogni continente
let riversPerContinent = {};

// Misure  layout (in pixel)
let margin = 20; // Margine attorno al grafico
let topSpace = 90; // Spazio in alto per titolo
let bottomSpace = 140; // Spazio in fondo per legenda
let labelWidth = 140; // Spazio a sinistra per continente
let rowHeight = 14; // Altezza di ogni fiume per ogni riga
let bandPadding = 8; // Spazio sopra e sotto le righe dentro una fascia
let bandGap = 6; // Spazio tra le fasce
let nameSpace = 170; // Spazio a destra delle barre per il nome del fiume
let minThickness = 3; // Spessore fiume con la portata più bassa
let maxThickness = 12; // Spessore fiume con la portata più alta 


// Colori sfondo e fasce
let backgroundColor = '#437968';
let bandColors = ['#13312b', '#18382f', '#1e4036', '#24483d', '#2a5144', '#31594c'];

// Colori temperatura 
let tempColors = ['#cdecff', '#8ccaf8', '#5eaaf2', '#3f86ee'];
let tempLabels = ['< 0 °C', '0–10 °C', '10–20 °C', '≥ 20 °C'];



//caricamento degli asset 
async function setup() {
  data = await loadTable("assets/rivers_modificata.csv", ",", "header");

  // Parte da zero per ogni continente.
  for (let i = 0; i < continents.length; i++) {
    riversPerContinent[continents[i]] = 0;
  }

  // Conta i fiumi per continente e trova i valori massimi di lunghezza e portata
  for (let rowNumber = 0; rowNumber < data.getRowCount(); rowNumber++) {
    let length = data.getNum(rowNumber, "length");
    let discharge = data.getNum(rowNumber, "discharge");
    let continent = data.getString(rowNumber, "continent");

    // Conserva i valori massimi (per riportare poi alla stessa scala)
    if (length > maxLength) {
      maxLength = length;
    }
    if (discharge > maxDischarge) {
      maxDischarge = discharge;
    }

    // Aggiunge un fiume al conteggio del suo continente
    riversPerContinent[continent] += 1;
  }

  // Calcola l'altezza totale della pagina sommando l'altezza di ogni fascia
  let totalHeight = topSpace + bottomSpace;
  for (let i = 0; i < continents.length; i++) {
    totalHeight += riversPerContinent[continents[i]] * rowHeight + 2 * bandPadding + bandGap;
  }
  createCanvas(windowWidth, totalHeight);
}  // Se il tot è più alto della finestra la pagina scorre





function draw() {
  background(backgroundColor);
  noStroke();

  // Se il mouse non è sopra nessun fiume i due valori restano vuoti e il click non fa nulla
  hoveredRow = undefined;
  selectedId = undefined;

  // Le barre partono a destra del nome del continente
  let barsX = margin + labelWidth;

  // Lunghezza della barra del fiume più lungo
  let maxBarLength = width - barsX - margin - nameSpace;

  // bandY per capire dove iniziare la prossima fascia
  let bandY = topSpace;

  // Ogni continente diventa una fascia
  for (let b = 0; b < continents.length; b++) {
    let continent = continents[b];

    // Altezza della fascia = numero di fiumi x altezza della riga + spazio sopra e sotto
    let bandHeight = riversPerContinent[continent] * rowHeight + 2 * bandPadding;

    // Sfondo della fascia
    fill(bandColors[b]);
    rect(margin, bandY, width - 2 * margin, bandHeight, 6);

    // posizione nome continente
    fill(255);
    textSize(14);
    textAlign(LEFT, CENTER);
    text(continent, margin + 14, bandY + bandHeight / 2);

    // position conta quanti fiumi di questa fascia sono già disegnati
    let position = 0;

    // Ogni riga del CSV che appartiene a questo continente diventa una barra.
    // Le righe del CSV sono già ordinate dal fiume più lungo al più corto.
    for (let rowNumber = 0; rowNumber < data.getRowCount(); rowNumber++) {
      if (data.getString(rowNumber, "continent") == continent) {
        // split("–")[0] prende solo la prima parte del nome (es. "Nile" da "Nile–White Nile–Blue Nile").
        let name = data.getString(rowNumber, "name").split("–")[0];
        let length = data.getNum(rowNumber, "length");
        let discharge = data.getNum(rowNumber, "discharge");
        let avgTemp = data.getNum(rowNumber, "avg_temp");

        // map() trasforma i dati in dimensioni visive: lunghezza -> lunghezza, portata -> spessore.
        // sqrt() riduce la differenza tra fiumi enormi (Rio delle Amazzoni) e fiumi piccoli.
        let barLength = map(length, 0, maxLength, 0, maxBarLength);
        let barThickness = map(sqrt(discharge), 0, sqrt(maxDischarge), minThickness, maxThickness);

        // La barra è centrata verticalmente dentro la sua riga
        let rowY = bandY + bandPadding + position * rowHeight;
        let barY = rowY + (rowHeight - barThickness) / 2;

        // Il nome sta subito dopo la fine della barra
        let nameX = barsX + barLength + 8;
        textSize(11);

        // Il colore dipende dalla temperatura media
        let barColor;
        if (avgTemp < 0) {
          barColor = tempColors[0];
        } else if (avgTemp < 10) {
          barColor = tempColors[1];
        } else if (avgTemp < 20) {
          barColor = tempColors[2];
        } else {
          barColor = tempColors[3];
        }

        // Verifica se il puntatore si trova su questa riga (dalla barra alla fine del nome).
        let isHover =
          mouseX >= barsX &&
          mouseX <= nameX + textWidth(name) &&
          mouseY >= rowY &&
          mouseY < rowY + rowHeight;

        if (isHover) {
          hoveredRow = rowNumber;
          selectedId = data.getString(rowNumber, "id");
          fill('#ffffff'); // la barra sotto il mouse diventa bianca
        } else {
          fill(barColor);
        }
        rect(barsX, barY, barLength, barThickness, 2);

        // Nome del fiume, alla fine della barra.
        if (isHover) {
          fill('#ffffff');
        } else {
          fill('#d8efe8');
        }
        textAlign(LEFT, CENTER);
        text(name, nameX, rowY + rowHeight / 2);

        // Passa alla riga successiva della fascia.
        position++;
      }
    }

    // Sposta la prossima fascia sotto quella corrente, lasciando il gap tra le due.
    bandY += bandHeight + bandGap;
  }

  drawTitle();
  drawLegend();
  drawTooltip();

  // metto il cursore a  manina quando il mouse è sopra un fiume
  if (hoveredRow !== undefined) {
    cursor(HAND);
  } else {
    cursor(ARROW);
  }
}



function drawTitle() {
  noStroke();
  fill(255);
  textStyle(BOLD);
  textSize(30);
  textAlign(LEFT, BASELINE);
  text("Rivers of the world", margin, 55);
  textStyle(NORMAL);
}



// posizione legenda
function drawLegend() {
  let legendX = width - margin - 300;
  let legendY = height - bottomSpace + 10;

  noStroke();
  textAlign(LEFT, CENTER);

  fill(255);
  textStyle(BOLD);
  textSize(13);
  text("Legend", legendX, legendY + 8);
  textStyle(NORMAL);

  // Riga 1 = lunghezza barra
  fill(tempColors[2]);
  rect(legendX, legendY + 33, 60, 6, 2);
  fill(220);
  textSize(12);
  text("Bar length = river length", legendX + 72, legendY + 36);

  // Riga 2= spessore
  let centerY = legendY + 62; // la linea su cui sono centrate le due barre di esempio
  fill(tempColors[2]);
  rect(legendX, centerY - minThickness / 2, 28, minThickness, 2);
  rect(legendX + 34, centerY - maxThickness / 2, 28, maxThickness, 2);
  fill(220);
  text("Thickness = discharge (m³/s)", legendX + 72, centerY);

  // Riga 3= i colori della temperatura media.
  fill(220);
  text("Colour = average temperature", legendX, legendY + 88);
  for (let i = 0; i < tempColors.length; i++) {
    let swatchX = legendX + i * 75;
    fill(tempColors[i]);
    rect(swatchX, legendY + 100, 14, 14, 2);
    fill(220);
    textSize(11);
    text(tempLabels[i], swatchX + 19, legendY + 107);
  }
}



// tabellina hover con le info
function drawTooltip() {
  if (hoveredRow === undefined) {
    return;
  }

  // Legge dalla tabella i valori del fiume sotto il mouse
  let name = data.getString(hoveredRow, "name").split("–")[0];
  let length = data.getNum(hoveredRow, "length");
  let discharge = data.getNum(hoveredRow, "discharge");
  let avgTemp = data.getNum(hoveredRow, "avg_temp");

  let boxWidth = 230;
  let boxHeight = 92;

  // min() evita che la tabellina esca dal bordo destro o da quello in basso.
  let boxX = min(mouseX + 16, width - boxWidth - 10);
  let boxY = min(mouseY + 16, height - boxHeight - 10);

  stroke('#4d8a77');
  strokeWeight(1);
  fill(7, 21, 19, 240);
  rect(boxX, boxY, boxWidth, boxHeight, 6);

  noStroke();
  textAlign(LEFT, TOP);
  fill(255);
  textStyle(BOLD);
  textSize(14);
  text(name, boxX + 12, boxY + 10);
  textStyle(NORMAL);

 
  textSize(12);
  fill(220);
  text("Length: " + length.toLocaleString('en-US') + " km", boxX + 12, boxY + 36);
  text("Discharge: " + discharge.toLocaleString('en-US') + " m³/s", boxX + 12, boxY + 55);
  text("Avg. temperature: " + avgTemp + " °C", boxX + 12, boxY + 74);
}



function mousePressed() { // Quando si clicca su un fiume si passa alla pagina di dettaglio con l'id.
  if (selectedId !== undefined) {
    let myUrl = "detail.html?id=" + selectedId;

    window.location.href = myUrl;
  }
}