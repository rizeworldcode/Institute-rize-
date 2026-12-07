<?php
header("Content-Type: application/xml; charset=utf-8");
header("Cache-Control: public, max-age=60");

$staticFile = __DIR__ . "/sitemap-static.xml";
$cacheFile = __DIR__ . "/sitemap-blogs-cache.xml";
$backendUrl = "https://institute-rize-ryuk.onrender.com/sitemap-blogs.xml";

$staticXml = file_exists($staticFile)
  ? file_get_contents($staticFile)
  : '<?xml version="1.0" encoding="UTF-8"?>' . "\n" . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"></urlset>';

$dynamicUrlsXml = "";

// Fetch live published blogs XML from backend (only https://rizeworldinstitute.in/blog/... URLs)
$ctx = stream_context_create([
  "http" => [
    "method" => "GET",
    "timeout" => 5,
    "header" => "Accept: application/xml\r\n"
  ]
]);
$remoteXml = @file_get_contents($backendUrl, false, $ctx);
if (!$remoteXml && function_exists("curl_init")) {
  $ch = curl_init($backendUrl);
  curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
  curl_setopt($ch, CURLOPT_TIMEOUT, 5);
  curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 3);
  $remoteXml = curl_exec($ch);
  curl_close($ch);
}

if ($remoteXml && strpos($remoteXml, "<urlset") !== false) {
  if (preg_match_all("/<url\b[^>]*>.*?<\/url>/is", $remoteXml, $matches)) {
    $dynamicUrlsXml = implode("\n", $matches[0]);
    @file_put_contents($cacheFile, $dynamicUrlsXml);
  }
} elseif (file_exists($cacheFile)) {
  $dynamicUrlsXml = file_get_contents($cacheFile);
}

// Avoid duplicate <loc> entries if a slug exists in both static and database
if ($dynamicUrlsXml !== "") {
  preg_match_all("/<loc>(.*?)<\/loc>/i", $staticXml, $staticLocs);
  $existingLocs = isset($staticLocs[1]) ? array_flip($staticLocs[1]) : [];
  if (preg_match_all("/<url\b[^>]*>.*?<\/url>/is", $dynamicUrlsXml, $dynUrls)) {
    $uniqueDyn = [];
    foreach ($dynUrls[0] as $block) {
      if (preg_match("/<loc>(.*?)<\/loc>/i", $block, $m)) {
        if (!isset($existingLocs[$m[1]])) {
          $uniqueDyn[] = $block;
          $existingLocs[$m[1]] = true;
        }
      }
    }
    $dynamicUrlsXml = implode("\n", $uniqueDyn);
  }
}

$scope = isset($_GET["scope"]) ? $_GET["scope"] : "all";

if ($scope === "blogs") {
  $blogBlocks = [];
  $seenLocs = [];
  $allBlocks = [];

  if ($dynamicUrlsXml !== "" && preg_match_all("/<url\b[^>]*>.*?<\/url>/is", $dynamicUrlsXml, $dynMatches)) {
    $allBlocks = array_merge($allBlocks, $dynMatches[0]);
  }
  if (preg_match_all("/<url\b[^>]*>.*?<\/url>/is", $staticXml, $staticMatches)) {
    $allBlocks = array_merge($allBlocks, $staticMatches[0]);
  }

  foreach ($allBlocks as $block) {
    if (preg_match("/<loc>(.*?)<\/loc>/i", $block, $m)) {
      $loc = $m[1];
      if (strpos($loc, "/blog/") !== false && !isset($seenLocs[$loc])) {
        $seenLocs[$loc] = true;
        $blogBlocks[] = $block;
      }
    }
  }

  echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n"
    . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"' . "\n"
    . '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' . "\n"
    . implode("\n", $blogBlocks) . "\n"
    . "</urlset>";
} elseif ($dynamicUrlsXml !== "" && strpos($staticXml, "</urlset>") !== false) {
  echo str_replace("</urlset>", $dynamicUrlsXml . "\n</urlset>", $staticXml);
} else {
  echo $staticXml;
}
