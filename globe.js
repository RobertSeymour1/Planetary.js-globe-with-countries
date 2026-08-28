(function() {
  var canvas = document.getElementById('rotatingGlobe');
  var width = 400; 
  var height = 400;

  // Set the internal drawing resolution first
   canvas.width = width;
  canvas.height = height;

  // LOG HERE to verify the browser accepted the change
  console.log("Canvas Width set to:", canvas.width); 
  console.log("Canvas Height set to:", canvas.height);
  var globe = planetaryjs.planet();
  var clickedCountryId = null;
  d3.json('/scripts/planetary.js-1.1.2/dist/world-110m-withlakes.json', function(err, worldData) {
    if (err) return console.error(err);


      var countries = topojson.feature(worldData, worldData.objects.countries || worldData.objects.land).features;
      // 1. Get the list of IDs actually present in the Map File
      var mapIds = countries.map(f => parseInt(f.id));

      // 2. Identify which of your 103 countries were found
      var identifiedFromList = [];
      var missingFromList = [];

      countriesForLabels.forEach(function(countryEntry) {

      var id = parseInt(countryEntry[1], 10); // FIXED: Added [1] to grab 292
      var name = countryEntry[0];             // FIXED: Added [0] to grab "Gibraltar"
    
      if (mapIds.includes(id)) {
        identifiedFromList.push(name);
      } else {
        // These are the ones you are looking for
        missingFromList.push(name + " (ID: " + id + ")");
      }
    });

    // 3. Output the results
    console.log("--- 2026 GEOGRAPHIC DATA AUDIT ---");
    console.log("TOTAL IN YOUR LIST: 103");
    console.log("FOUND ON MAP: " + identifiedFromList.length);
    console.log("MISSING FROM MAP: " + missingFromList.length);
    console.log("LIST OF MISSING COUNTRIES:", missingFromList.sort());
    console.log("Canvas Width set to:", canvas.width); 
    console.log("Canvas Height set to:", canvas.height);
    console.log("----------------------------------");


    globe.loadPlugin(planetaryjs.plugins.topojson({ world: worldData }));

    // 1. Core Plugins
    globe.loadPlugin(planetaryjs.plugins.zoom({ scaleExtent: [100, 1500], initialScale: 200  })); // Some versions support this

    globe.loadPlugin(planetaryjs.plugins.drag({
      onDragStart: function() { this.plugins.autorotate.pause(); },
      onDragEnd: function() { this.plugins.autorotate.resume(); }
    }));

    // 2. Color Plugin - 2026 Master Visual Interceptor
    globe.loadPlugin(function(planet) {
      planet.onDraw(function() {
      planet.withSavedContext(function(context) {
      
      // A. DRAW OCEAN BACKGROUND
      context.beginPath();
      planet.path.context(context)({type: "Sphere"});
      context.fillStyle = '#000080'; 
      context.fill();

    countries.forEach(function(feature) {
      if (!feature.id) return;
      var featureId = parseInt(feature.id, 10);

      var isSelected = typeof redCountryIds !== 'undefined' && redCountryIds.some(function(id) {
      var parsedId = parseInt(id, 10);
        if (parsedId === 891 && featureId === 196) return true; 
         return parsedId === featureId; // FIXED: Put back inside the function
      }); // FIXED: Closed the .some() loop here properly
            
            // FRANCE / FRENCH GUIANA SPLITTER
            if (featureId === 250 && isSelected && feature.geometry.type === "MultiPolygon") {
              feature.geometry.coordinates.forEach(function(coords) {
                var subFeature = { type: "Polygon", coordinates: coords };
                var localCentroid = d3.geo.centroid(subFeature);
                context.beginPath();
                planet.path.context(context)(subFeature);
                context.fillStyle = (localCentroid < -20) ? '#339966' : '#FF0000';
                context.fill();
                context.strokeStyle = '#004400';
                context.lineWidth = 0.5;
                context.stroke();
              });
            } else {
              context.beginPath();
              planet.path.context(context)(feature);
              context.fillStyle = isSelected ? '#FF0000' : '#339966';
              context.fill();
              context.strokeStyle = '#004400';
              context.lineWidth = 0.5;
              context.stroke();
            }
          });

  // C. DRAW VIRTUAL POLYGON MICROSTATES (Monaco, 492 / Guam, 316)
  var isMonacoSelected = typeof redCountryIds !== 'undefined' && redCountryIds.some(id => parseInt(id, 10) === 492);
  var isGuamSelected = typeof redCountryIds !== 'undefined' && redCountryIds.some(id => parseInt(id, 10) === 316);


var isGibraltarSelected = typeof redCountryIds !== 'undefined' && redCountryIds.some(id => parseInt(id, 10) === 292);


  // Define a visible diamond-shaped bounding box polygon centered on Monaco
  var gibraltarPolygon  = {
    type: "Feature",
    id: 292,
    properties: { name: "Gibraltar" },
    geometry: {
      type: "Polygon",
      coordinates: [[
            [-5.50, 37.14], // Top-Left (Moved further left)
            [-5.20, 37.14], // Top-Right (Moved further right)
            [-5.20, 36.14], // Bottom-Right
            [-5.50, 36.14], // Bottom-Left
            [-5.50, 37.14]  // Close Polygon loop back to Top-Left
      ]]
    }
  };

  // Define a visible diamond-shaped bounding box polygon centered on Monaco
  var monacoPolygon = {
    type: "Feature",
    id: 492,
    properties: { name: "Monaco" },
    geometry: {
      type: "Polygon",
      coordinates: [[
        [7.42, 43.93], // Top Point
        [7.62, 43.73], // Right Point
        [7.42, 43.53], // Bottom Point
        [7.22, 43.73], // Left Point
        [7.42, 43.93]  // Close Polygon loop back to Top
      ]]
    }
  };

  // High-Precision MultiPolygon geometry definition for Guam
  var guamPolygon = {
    type: "Feature",
    id: 316,
    properties: { name: "Guam" },
    geometry: {
      type: "MultiPolygon",
      coordinates: [
        [ [[144.75, 13.70], [144.98, 13.45], [144.60, 13.20], [144.60, 13.45], [144.75, 13.70]] ],
        [ [[144.62, 13.20], [144.66, 13.20], [144.66, 13.13], [144.62, 13.13], [144.62, 13.20]] ]
      ]
    }
  };
          // =========================================================================
          // HIGH-PRECISION KOSOVO COLOR LAYER (Draws safely behind text labels)
          // =========================================================================
          var isKosovoSelected = typeof redCountryIds !== 'undefined' && redCountryIds.some(id => parseInt(id, 10) === 891);
          if (isKosovoSelected || clickedCountryId === 891) {
            var perimeter = [
//              [20.01, 42.25], [20.10, 42.65], [20.50, 42.90],
//              [20.80, 43.25], [21.05, 43.25], [21.50, 42.90],
//              [21.78, 42.55], [21.47, 42.25], [21.15, 42.25],
//              [20.65, 42.00], [20.01, 42.25]
            ];
            
            context.beginPath();
            var drawnPoints = 0;
            for (var i = 0; i < perimeter.length; i++) {
              var pixelCoords = planet.projection(perimeter[i]);
              if (pixelCoords) {
                if (drawnPoints === 0) {
                  context.moveTo(pixelCoords[0], pixelCoords[1]);
                } else {
                  context.lineTo(pixelCoords[0], pixelCoords[1]);
                }
                drawnPoints++;
              }
            }
            if (drawnPoints === perimeter.length) {
              context.closePath();
              // Colors it active red if matching selection lists or click states
              context.fillStyle = '#FF0000'; 
              context.fill();
              context.strokeStyle = '#004400';
              context.lineWidth = 0.5;
              context.stroke();
            }
          }
  // Draw Gibraltar
  context.beginPath();
  planet.path.context(context)(gibraltarPolygon);
  context.fillStyle = isGibraltarSelected ? '#FF0000' : '#339966';
  context.fill();
  context.strokeStyle = '#004400';
  context.lineWidth = 0.5;
  context.stroke();


  // Draw Monaco
  context.beginPath();
  planet.path.context(context)(monacoPolygon);
  context.fillStyle = isMonacoSelected ? '#FF0000' : '#339966';
  context.fill();
  context.strokeStyle = '#004400'; 
  context.lineWidth = 0.5;
  context.stroke();

  // Draw Guam
  context.beginPath();
  planet.path.context(context)(guamPolygon);
  context.fillStyle = isGuamSelected ? '#FF0000' : '#339966';
  context.fill();
  context.strokeStyle = '#004400';
  context.lineWidth = 0.5;
  context.stroke();

}); // End withSavedContext
  }); // End onDraw
}); // End globe.loadPlugin


// =========================================================================
// 3. HIGH-PRECISION CLICK INTERCEPTOR (Pure Text-Label Toggling Loop)
// =========================================================================
canvas.addEventListener('click', function(event) {
  var rect = canvas.getBoundingClientRect();
  var x = event.clientX - rect.left;
  var y = event.clientY - rect.top;
  var pos = globe.projection.invert([x, y]);
  if (!pos || isNaN(pos[0])) return;
  
  var nearestId = null;
  var bestMatchDistance = Infinity;
      // Dictionary matching regional IDs to their human-readable country names
      var virtualNames = {
        292: "Gibraltar",
        316: "Guam",
        784: "United Arab Emirates",
        512: "Oman",
        891: "Kosovo",
        807: "North Macedonia", // FIXED: Direct mapping link
        688: "Serbia",          // FIXED: Direct mapping link
        499: "Montenegro",      // FIXED: Direct mapping link
        8:   "Albania"          // FIXED: Direct mapping link
      };
      
      // --- STEP A: CHECK VIRTUAL STATES & MANUAL OVERRIDES FIRST ---
      var virtualHits = [
	{ id: 292, coords: [-5.35, 36.14] },
        { id: 784, coords: [51.80, 23.90] }, 
        { id: 512, coords: [55.97, 21.47] }, 
        { id: 316, coords: [144.74, 13.44] },
        { id: 891, coords: [20.8025, 42.5425] }, // Kosovo
        { id: 807, coords: [21.7000, 41.6000] }, // North Macedonia
        { id: 688, coords: [21.0000, 44.0000] }, // Serbia
        { id: 499, coords: [19.3000, 42.7000] }, // Montenegro
        { id: 8,   coords: [20.1000, 41.1000] }  // Albania
      ];
      
      virtualHits.forEach(function(vh) {
        var dist = d3.geo.distance(pos, vh.coords);
        
        // Define exact visual boundary radiuses for each localized territory
        var hitZone = 0.07; // Standard default fallback radius
	if (vh.id === 292) hitZone = 0.015; // Ultra-precise click zone for Gibralta
        if (vh.id === 891) hitZone = 0.035; // Ultra-tight boundary for Kosovo
        if (vh.id === 807) hitZone = 0.035; // Tight boundary for North Macedonia
        if (vh.id === 499) hitZone = 0.028; // Micro-boundary for Montenegro
        if (vh.id === 784 || vh.id === 316) hitZone = 0.12;
        
        if (dist < hitZone) {
          if (dist < bestMatchDistance) {
            bestMatchDistance = dist;
            nearestId = vh.id;
          }
        }
      });

      // =========================================================================
      // CRITICAL LEAKAGE FIX: Release lock if mouse is outside Kosovo's real border
      // =========================================================================
      if (nearestId === 891 && bestMatchDistance > 0.038) {
        nearestId = null; 
        bestMatchDistance = Infinity;
      }
  
  // --- STEP B: ONLY IF NO VIRTUAL MATCH, CHECK STANDARD COUNTRIES ---
  if (nearestId === null) {
    countries.forEach(function(feature) {
      if (!feature.id) return;
      var featureId = parseInt(feature.id, 10);
      
      // FIXED: Ignore the native map file IDs for Kosovo so they don't block the interceptor
if (featureId === 784 || featureId === 512 || featureId === 196 || featureId === 292 || featureId === -99) return;
      
      var centroid = d3.geo.centroid(feature);
      // Mainland Overrides
      if (featureId === 250) centroid = [2.2, 46.2];
      if (featureId === 840) centroid = [-98, 38];
      
      var dist = d3.geo.distance(pos, centroid);
      if (dist < 0.15 && dist < bestMatchDistance) {
        bestMatchDistance = dist;
        nearestId = featureId;
      }
    });
  }
  
  // --- STEP C: PURE LABEL SELECTION FOR CANVAS RENDERING (NO DELETIONS) ---
  if (clickedCountryId === nearestId) {
    clickedCountryId = null;
    var labelIds = ['country-name', 'country-label', 'name-display', 'label', 'title', 'active-country-name'];
    labelIds.forEach(function(elId) {
      var el = document.getElementById(elId);
      if (el) el.textContent = "";
    });
  } else {
    clickedCountryId = nearestId;
    if (clickedCountryId !== null) {
      var selectedName = virtualNames[clickedCountryId];
      if (!selectedName && typeof countries !== 'undefined') {
        var foundFeature = countries.find(f => parseInt(f.id, 10) === clickedCountryId);
        if (foundFeature && foundFeature.properties) selectedName = foundFeature.properties.name;
      }
      var labelIds = ['country-name', 'country-label', 'name-display', 'label', 'title', 'active-country-name'];
      labelIds.forEach(function(elId) {
        var el = document.getElementById(elId);
        if (el) el.textContent = selectedName || "";
      });
    }
  }
  console.log("Active Label Target ID:", clickedCountryId);
  
  if (typeof planet !== 'undefined' && typeof planet.redraw === 'function') {
    planet.redraw();
  } else if (typeof globe !== 'undefined' && typeof globe.redraw === 'function') {
    globe.redraw();
  }
});

// 4. Labels Plugin - High-Precision with Null-Safety & 13px Custom Font Styling
globe.loadPlugin(function(planet) {
  planet.onDraw(function() {
    // 1. Exit if nothing is clicked
    if (!clickedCountryId) return;
    
    planet.withSavedContext(function(context) {
      var countryName = null;
      
      // HARD INTERCEPT FOR OVERRIDE STATES: Fix missing records in backend datasets
      if (clickedCountryId === 891) {
        countryName = "Kosovo"; // Hardcoded intercept text string link
      } else if (clickedCountryId === 292) {
        countryName = "Gibraltar";
      } else if (clickedCountryId === 316) {
        countryName = "Guam";
      } else if (typeof countriesForLabels !== 'undefined') {
        // 2. Find the country entry in your PHP/JS list [['Name', ID], ...]
        var countryEntry = countriesForLabels.find(function(c) {
          return parseInt(c[1]) === clickedCountryId;
        });
        if (countryEntry) countryName = countryEntry[0];
      }
      
      // If we still can't find a valid name string, terminate rendering
      if (!countryName) return;
      
      var geoCenter = null;
      
      // 3. DEFINE COORDINATES (Prioritize Manual Overrides for 2026 Precision)
      var manualCoords = {
        891: [20.8025, 42.5425], // Kosovo placement center
	292: [-5.35, 36.14],     // Gibraltar center projection mapping point
        316: [144.74, 13.44],    // Guam center projection mapping point
        784: [53.2087, 23.67891], // United Arab Emirates center
        48: [50.55, 26.25],       // Bahrain center
        462: [73.53, 4.19],       // Maldives center
        634: [51.53, 25.28],      // Qatar center
        702: [103.82, 1.35],      // Singapore center
        776: [-175.19, -21.13],   // Tonga center
        270: [-15.31, 13.44]      // The Gambia center
      };
      
      if (manualCoords[clickedCountryId]) {
        geoCenter = manualCoords[clickedCountryId];
      } else if (typeof countries !== 'undefined') {
        // Fallback to standard map geometry for non-manual countries
        var feature = countries.find(f => parseInt(f.id) === clickedCountryId);
        if (feature) {
          geoCenter = d3.geo.centroid(feature);
        }
      }
      
      // 4. ALIGNMENT OVERRIDES (For large countries with off-center centroids)
      if (geoCenter) {
        if (clickedCountryId === 250) geoCenter = [2.2, 46.2];   // France
        if (clickedCountryId === 756) geoCenter = [8.2, 46.8];   // Switzerland
        if (clickedCountryId === 724) geoCenter = [-3.7, 40.4];  // Spain
        if (clickedCountryId === 840) geoCenter = [-98, 38];     // USA
        if (clickedCountryId === 124) geoCenter = [-106, 56];    // Canada
        
        // 5. DRAW LOGIC WITH VISIBILITY CHECK
        var rotation = planet.projection.rotate();
        var distance = d3.geo.distance(geoCenter, [-rotation[0], -rotation[1]]);
        
        // Distance < 1.57 rad means it's on the visible side of the globe
        if (distance < 1.57) {
          var pixelPos = planet.projection(geoCenter);
          
          // CRITICAL FIX: Check if pixelPos exists before accessing coordinates
          if (pixelPos && Array.isArray(pixelPos) && !isNaN(pixelPos[0])) {
            
            // Apply Device Pixel Ratio calculation check if used globally, otherwise keeps base position
            var sx = (typeof dpr !== 'undefined') ? pixelPos[0] / dpr : pixelPos[0];
            var sy = (typeof dpr !== 'undefined') ? pixelPos[1] / dpr : pixelPos[1];
            
            // Separate manual microstate/island offset variables
            var xOffset = 12;
            var yOffset = manualCoords[clickedCountryId] ? -12 : 5;
            
            // --- YOUR FONT LOGIC APPLIED DIRECTLY ---
            context.font = '18px Arial';
            context.fillStyle = '#FFFFFF';
            context.shadowBlur = 3;
            context.shadowColor = 'black';
            context.textAlign = "left"; // Changed from center to align with your sx + 12 style offset
            
            context.fillText(countryName, sx + xOffset, sy + yOffset);
          }
        }
      }
    }); // End withSavedContext safely (Internal context.restore is handled automatically by planetary.js)
  }); // End onDraw
}); // End globe.loadPlugin

    globe.loadPlugin(autorotate(3));
    globe.projection.scale(200).translate([canvas.width / 2, canvas.height / 2]).rotate([92 , 0, 0]).clipAngle(90); //centered on US

// =========================================================================
// 5. INITIALIZE VIEWPORT & CORE LAYERS 
// =========================================================================
globe.loadPlugin(autorotate(3));
globe.projection.scale(200).translate([canvas.width / 2, canvas.height / 2]).rotate([92, 0, 0]).clipAngle(90);

// Draw all native map layers cleanly to the canvas
globe.draw(canvas);

console.log("Drawing width:", canvas.width);
console.log("Drawing height:", canvas.height);
}); // Cleanly seals your primary d3.json world data loading callback loop

// =========================================================================
// 6. GLOBAL ROTATION CONTROLLER
// =========================================================================
function autorotate(degPerSec) {
  return function(planet) {
    var lastTick = new Date();
    var paused = false;
    planet.plugins.autorotate = {
      pause: function() { paused = true; },
      resume: function() { paused = false; }
    };
    planet.onDraw(function() {
      if (!paused) {
        var now = new Date();
        var delta = now - lastTick;
        var rotation = planet.projection.rotate();
        rotation[0] += degPerSec * delta / 1000;
        planet.projection.rotate(rotation);
        lastTick = now;
      } else { 
        lastTick = new Date(); 
      }
    });
  };
}
})();