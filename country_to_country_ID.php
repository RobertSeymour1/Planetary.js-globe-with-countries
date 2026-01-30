<?php

//Runs in crontab nighty to convert your country to country and country ID format;
//Angola,024

$idMapFile = 'countryIDs.txt';     
$myListFile = 'countries.txt';    
$outputFile = 'my_country_ids.txt';

$isoLookup = array();

// Helper to remove ALL hidden characters, spaces, and punctuation for matching
function deepClean($str) {
    // Keep only letters and numbers, then lowercase
    return strtolower(preg_replace('/[^A-Za-z0-9]/', '', $str));
}

if (file_exists($idMapFile)) {
    $lines = file($idMapFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        $data = explode(',', $line);
        if (count($data) >= 2) {
            // Index the ID by a "deep cleaned" version of the name
            $isoLookup[deepClean($data[0])] = trim($data[1]);
        }
    }
}

if (file_exists($myListFile)) {
    $myCountries = file($myListFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    $finalOutput = "";

    foreach ($myCountries as $name) {
        $cleanName = trim($name);
        $lookupKey = deepClean($cleanName);
        
        // Find ID or default to 000
        $id = isset($isoLookup[$lookupKey]) ? $isoLookup[$lookupKey] : "000";
        $finalOutput .= $cleanName . "," . $id . "\n";
    }

    file_put_contents($outputFile, $finalOutput);
    echo "Successfully created $outputFile. If you still see 000, check if country names in both files match (e.g. 'United States' vs 'USA').";
}
?>