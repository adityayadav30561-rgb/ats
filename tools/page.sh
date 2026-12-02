# usage: page <file> <<'JS' ... JS   (wraps a screen script in the standard MAVRO ATS page)
page() {
  { printf '<!doctype html>\n<html lang="en">\n<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>MAVRO ATS</title><link rel="stylesheet" href="../assets/css/erp.css"><link rel="stylesheet" href="../assets/css/ats.css"></head>\n<body>\n<script src="../assets/js/data.js"></script>\n<script src="../assets/js/ats.js"></script>\n<script>\n(function () {\n  var D = AD;\n'
    cat
    printf '})();\n</script>\n</body>\n</html>\n'; } > "screens/$1"
}
