Globe with country names:

This solution works by layering three distinct systems—Spherical Geometry, Animation Lifecycle, and Manual Overrides—to overcome the limitations of low-resolution map data.

1. The "Snap-to-Country" Click Logic:
Standard click detection often fails on 3D globes because a 2D pixel coordinate (X, Y) doesn't exist in 3D space.

Inversion: globe.projection.invert([x, y]) translates your flat screen click into a 3D coordinate (Longitude/Latitude).

Distance Fallback: The code calculates the Spherical Distance (d3.geo.distance) between your click and every country’s center (d3.geo.centroid).

It iterates through all countries and picks the one with the minDistance. This "snaps" your click to the nearest country even if you clicked a few pixels into the ocean.

2. The Animation Lifecycle (Smoothness)

Planetary.js uses requestAnimationFrame to rotate the globe 60 times per second.
State Management: Instead of forcing a redraw when you click, we simply update a global variable (clickedCountryId).

Passive Rendering: The Labels Plugin is hooked into the planet.onDraw event. Since the globe is already drawing itself 60 times a second to rotate, it "discovers" the new clickedCountryId on the very next frame and draws the text automatically without interrupting the rotation.

3. Large countries (USA, Canada) and fragmented ones (Philippines) have centroids that often fall in the water or move off-screen while the land is still visible.

Hard-coded Centroids: For problematic IDs like 840 (USA), we override the mathematical center with a manual coordinate (e.g., [-98, 38]) to ensure the label stays on the main landmass.
Manual Projection: We use planet.projection(geoCenter) to convert the Lat/Lon back into pixels. This is more stable for multi-part shapes than D3's built-in path centroid.

4. Back-face Culling (Visibility)
On a 3D globe, you don't want a label for China to show up "through" the planet while you are looking at the USA.

The 90-Degree Rule: The code calculates the distance between the country’s center and the Center of the View (the part of the globe facing you).

Calculus: If that distance is greater than 1.57 radians (90 degrees), the country is on the "dark side" of the globe, and the code skips drawing the label.

5. Syntax & Scope (The IIFE)
The SyntaxError was fixed by using an Immediately Invoked Function Expression (IIFE): (function() { ... })();.

This wraps your code in a private "bubble." It prevents your variables (like clickedCountryId) from clashing with other scripts on your website and satisfies the browser's requirement for valid function statements.

Summary for your notes:
Resolution: 110m (Low res, needs distance buffers).
ID Format: ISO-3166 Numeric (must be parseInt to match JSON strings).
Coordinate system: [Longitude, Latitude].

Hit Radius: 0.25 radians (approx. 1,500km) to ensure small island nations are "clickable."

Since your map is now handling the complex MultiPolygon math (for countries like the USA and Philippines) and the D3 v3 event lifecycle correctly, you have a very robust foundation.

One final tip for your future reference: if you ever decide to add more countries to your "red" list in globe.php, just ensure you use the ISO 3166-1 numeric codes (like 356 for India or 724 for Spain), as that is the "universal language" the world-110m.json file uses to identify landmasses.


Key Features of this Implementation:

Dynamic Labeling System: It uses d3.geo.centroid to automatically place country names, with clever "hard-coded corrections" for countries like the USA and Canada where the mathematical center might otherwise appear off-land or in the water.

Smart Interaction: The "Auto-rotate" plugin includes pause and resume logic, ensuring the globe doesn't spin away while a user is trying to drag or inspect a specific region.

Visual Feedback: It uses a redCountryIds array to conditionally style specific countries, making it easy to highlight data-driven locations (like offices, server status, or visited places).
Optimized Click Detection: It calculates the distance between the user's click and the geographic center of the countries to identify the "nearest" country, even on a low-resolution (110m) map.

How to use this:

To run this code, ensure you have the following libraries loaded in your HTML:
D3.js (v3)
TopoJSON
Planetary.js

Pro-Tip for Users:

If you find that clicking on very small countries is difficult, you can adjust the minDistance variable in Section 3 of the code. A larger number makes the "hit area" more generous, while a smaller number requires more precision.

Thanks again for contributing this to the developer community, Robert! This is a great resource for anyone wanting to move beyond static maps and into interactive data visualization.