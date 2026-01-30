globe.js is a high-precision implementation of Planetary.js and D3.js, specifically optimized for handling complex geopolitical boundaries and user interactivity.

Functional summary of your globe.js:

1. Dynamic Data Integration

PHP Bridge: The script consumes real-time country data (ID 250 for France, etc.) from countryIDs.php.

JSON Mapping: It loads a 110m resolution world map, converting TopoJSON data into interactive SVG paths.

2. The "Splitter" Color Logic (Section 2)

Multi-Polygon Handling: This is the most critical fix. For countries like France (ID 250), the script manually breaks the geometry into separate pieces.

Geographic Filtering: It calculates the center of each piece. If a piece is in the Western Hemisphere (Longitude < -20), it forces it to Green (French Guiana), while keeping the European piece Red.

Depth & Layering: It draws a deep blue sphere (#000080) first to create the ocean before layering country colors on top.

3. Dynamic Click Precision (Section 3)

Intelligent Hit-Zones: Instead of a fixed "click area," the script calculates a hitRadius based on the country's actual size (bounding box).

Manual Centroid Overrides: For fragmented countries (USA, France, Canada, Norway), the script ignores the "mathematical center" and snaps the click-detection to the mainland landmass.

Coordinate Inversion: It converts 2D mouse pixels back into 3D global coordinates (lon/lat) to identify the exact feature under the cursor.

4. Smart Label Placement (Section 4)

Visibility Logic: Labels only appear if the country is on the side of the globe currently facing the user.

Visual Correction: Uses the same mainland overrides as the click logic to ensure text appears centered over the actual country rather than drifting into the ocean.

5. Interaction & Animation

Autorotate: The globe spins at a steady 3 degrees per second but pauses automatically when a user starts to drag or zoom.

Responsive Drag: Features integrated drag and zoom plugins to allow users to inspect different regions of the world seamlessly.

This setup ensures that even with low-resolution map data, the globe behaves with high-resolution accuracy for both visual display and user interaction.