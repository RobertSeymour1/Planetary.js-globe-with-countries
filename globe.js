(function() {
  var canvas = document.getElementById('rotatingGlobe');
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
    var id = parseInt(countryEntry); // Get ID from your [['Name', ID]] list
    var name = countryEntry;
    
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
console.log("----------------------------------");

    globe.loadPlugin(planetaryjs.plugins.topojson({ world: worldData }));

    // 1. Core Plugins
    globe.loadPlugin(planetaryjs.plugins.zoom({ scaleExtent: [100, 1000] }));
    globe.loadPlugin(planetaryjs.plugins.drag({
      onDragStart: function() { this.plugins.autorotate.pause(); },
      onDragEnd: function() { this.plugins.autorotate.resume(); }
    }));

// 2. Color Plugin - 2026 Master Visual Interceptor
globe.loadPlugin(function(planet) {
  planet.onDraw(function() {
    planet.withSavedContext(function(context) {
      
      // A. DRAW OCEAN BACKGROUND
      // Fills the entire globe sphere with deep blue before drawing land
      context.beginPath();
      planet.path.context(context)({type: "Sphere"});
      context.fillStyle = '#000080'; 
      context.fill();

      // B. DRAW STANDARD COUNTRIES (FROM JSON)
      countries.forEach(function(feature) {
        // Skip unclickable white artifacts that lack IDs in 110m data
        if (!feature.id) return; 

        var featureId = parseInt(feature.id);
        var isSelected = typeof redCountryIds !== 'undefined' && redCountryIds.some(id => parseInt(id) === featureId);

        // --- FRANCE / FRENCH GUIANA SPLITTER ---
        // Splits the MultiPolygon so only mainland France turns red
        if (featureId === 250 && isSelected && feature.geometry.type === "MultiPolygon") {
          feature.geometry.coordinates.forEach(function(coords) {
            var subFeature = { type: "Polygon", coordinates: coords };
            var subCentroid = d3.geo.centroid(subFeature);
            context.beginPath();
            planet.path.context(context)(subFeature);
            // West of -20 longitude is considered French Guiana
            context.fillStyle = (subCentroid[0] < -20) ? '#339966' : '#FF0000';
            context.fill();
            context.strokeStyle = '#004400';
            context.lineWidth = 0.5;
            context.stroke();
          });
        } else {
          // Standard rendering for all other countries in the JSON file
          context.beginPath();
          planet.path.context(context)(feature);
          context.fillStyle = isSelected ? '#FF0000' : '#339966';
          context.fill();
          context.strokeStyle = '#004400';
          context.lineWidth = 0.5;
          context.stroke();
        }
      });

      // C. DRAW VIRTUAL LANDMASSES (Microstates)
      // Manually draws definitive polygons for nations missing from 110m resolution
      var virtualLands = [
        { id: 462, center: [73.53, 4.19] },   // Maldives
        { id: 702, center: [103.82, 1.35] },  // Singapore
        { id: 480, center: [57.55, -20.34] }  // Mauritius
      ];

      var rotate = planet.projection.rotate();
      virtualLands.forEach(function(land) {
        var isSelected = typeof redCountryIds !== 'undefined' && redCountryIds.some(id => parseInt(id) === land.id);
        var dist = d3.geo.distance(land.center, [-rotate[0], -rotate[1]]);

        // Only draw if the point is on the visible front face of the globe
        if (dist < 1.57) { 
          var base = land.center;
          // Offset of 0.45 degrees creates a visible/fillable diamond landmass
          var offsets = [[0, -0.45], [0.45, 0], [0, 0.45], [-0.45, 0]]; 
          
          context.beginPath();
          offsets.forEach(function(off, i) {
            var p = planet.projection([base[0] + off[0], base[1] + off[1]]);
            if (p) {
              if (i === 0) context.moveTo(p[0], p[1]);
              else context.lineTo(p[0], p[1]);
            }
          });
          context.closePath();

          context.fillStyle = isSelected ? '#FF0000' : '#339966';
          context.fill();
          context.strokeStyle = '#004400';
          context.lineWidth = 0.5;
          context.stroke();
        }
      });

    }); // End withSavedContext
  }); // End onDraw
}); // End globe.loadPlugin
// 3. FIXED: High-Precision Click Detection (Prioritizing Microstates & Western UAE)
canvas.addEventListener('click', function(event) {
    var rect = canvas.getBoundingClientRect();
    var x = event.clientX - rect.left;
    var y = event.clientY - rect.top;

    var pos = globe.projection.invert([x, y]);
    if (!pos || isNaN(pos[0])) return; 

    var nearestId = null;
    var bestMatchDistance = Infinity;

    // --- STEP A: CHECK VIRTUAL STATES & MANUAL OVERRIDES FIRST ---
    var virtualHits = [
        { id: 784, coords: [51.80, 23.90] },  // UAE (Forced West to Al Dhafra)
        { id: 512, coords: [55.97, 21.47] },  // Oman (Forced West to central
        { id: 462, coords: [73.53, 4.19] },   // Maldives
        { id: 702, coords: [103.82, 1.35] },  // Singapore
        { id: 480, coords: [57.55, -20.34] }  // Mauritius
    ];

    virtualHits.forEach(function(vh) {
        var dist = d3.geo.distance(pos, vh.coords);
        // UAE has a larger landmass than Qatar, so we allow a slightly wider hit-zone
        var hitZone = (vh.id === 784) ? 0.12 : 0.07; 
        
        if (dist < hitZone) { 
            if (dist < bestMatchDistance) {
                bestMatchDistance = dist;
                nearestId = vh.id;
            }
        }
    });

    // --- STEP B: ONLY IF NO VIRTUAL MATCH, CHECK STANDARD COUNTRIES ---
    if (nearestId === null) {
        countries.forEach(function(feature) {
            if (!feature.id) return;
            var featureId = parseInt(feature.id);
            
            // Skip if it's UAE, we already handled it in Step A with high precision
            if (featureId === 784) return;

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

    clickedCountryId = nearestId;
    console.log("Detected ID:", clickedCountryId);
});

// 4. Labels Plugin - High-Precision with Null-Safety Fixes
globe.loadPlugin(function(planet) {
  planet.onDraw(function() {
    // 1. Exit if nothing is clicked or the label list is missing
    if (!clickedCountryId || typeof countriesForLabels === 'undefined') return;
    
    planet.withSavedContext(function(context) {
      // 2. Find the country entry in your PHP/JS list [['Name', ID], ...]
      var countryEntry = countriesForLabels.find(function(c) {
        return parseInt(c[1]) === clickedCountryId;
      });
      
      if (!countryEntry) return;
      var countryName = countryEntry[0];
      var geoCenter = null;

      // 3. DEFINE COORDINATES (Prioritize Manual Overrides for 2026 Precision)
      var manualCoords = {
        784: [53.2087, 23.67891], // United Arab Emirates center
        48:  [50.55, 26.25],    // Bahrain center
        462: [73.53, 4.19],     // Maldives center
        634: [51.53, 25.28],    // Qatar center
        702: [103.82, 1.35],    // Singapore center
        776: [-175.19, -21.13], // Tonga center
        480: [57.55, -20.34],   // Mauritius center
        270: [-15.31, 13.44]    // The Gambia center
      };

      if (manualCoords[clickedCountryId]) {
        geoCenter = manualCoords[clickedCountryId];
      } else {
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

          // CRITICAL FIX: Check if pixelPos exists before accessing index [0]
          if (pixelPos && Array.isArray(pixelPos) && !isNaN(pixelPos[0])) {
            context.fillStyle = "white";
            context.font = "14px Arial bold";
            context.textAlign = "center";
            context.shadowBlur = 8;
            context.shadowColor = "black";

            // If it's a manual microstate/island, draw text slightly above the point
            var yOffset = manualCoords[clickedCountryId] ? -12 : 0;
            context.fillText(countryName, pixelPos[0], pixelPos[1] + yOffset);
          }
        }
      }
    });
  });
});     

    globe.loadPlugin(autorotate(3));
    globe.projection.scale(300).translate([canvas.width / 2, canvas.height / 2]);
    globe.draw(canvas);
  });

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
        } else { lastTick = new Date(); }
      });
    };
  }
})();