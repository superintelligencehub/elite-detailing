#!/bin/sh
# страница руководителя собирается из ../index.html: те же файлы, другой вход
cd "$(dirname "$0")" && sed -e 's#href="manifest.webmanifest"#href="MF"#' -e 's#\(href\|src\)="\(icon-\|app\.\|lang\.\|lang2\.\|doc\.\|office\.\|invoice\.\|desk\.\)#\1="../\2#g' -e 's#href="MF"#href="manifest.webmanifest"#' -e 's#<title>.*</title>#<title>Elite Detailing · Vadītāja birojs</title>#' -e 's#<script src="../lang.js">#<script>window.DESK = true;</script>\n<script src="../lang.js">#' ../index.html > index.html
