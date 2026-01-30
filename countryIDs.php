<?php

// 1. Tell the browser this is a JavaScript file

header("Content-Type: application/javascript");

$myListFile = 'my_country_ids.txt';
$jsLabels = [];
$jsRedIds = [];

// Check if file exists
if (!file_exists($myListFile)) {
    echo "// ERROR: File '$myListFile' not found\n";
    exit;
}

if (is_readable($myListFile)) {
    $lines = file($myListFile, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    
    foreach ($lines as $line) {
        // Matches 'Country Name' => 170,
        if (preg_match("/['\"](.+?)['\"]\s*=>\s*(\d+)/", $line, $matches)) {
            $name = addslashes($matches[1]);
            $numericId = (int)$matches[2]; 
            
            if ($numericId > 0) {
                $jsLabels[] = "['$name', $numericId]";
                $jsRedIds[] = $numericId;
            }
        }
    }
}

// 2. Output the raw JavaScript variables (NO <script> tags)

echo "var redCountryIds = [" . implode(',', $jsRedIds) . "];" . PHP_EOL;
echo "var countriesForLabels = [" . implode(',', $jsLabels) . "];" . PHP_EOL;

// 3. Add the console log (using // for comments instead of HTML comments)
echo "console.log('Success! Loaded ' + redCountryIds.length + ' countries.');";
?>