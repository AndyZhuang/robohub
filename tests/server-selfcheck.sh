#!/bin/bash
# Run the full path check against the LOCAL nginx on the server itself.
# This bypasses the (unstable) CN→US network path and proves nginx serves everything.
PATHS="/en/ /zh/ /ja/ /ko/ /en/products/ /en/qa/ /en/wiki/ /en/projects/ /en/community/ /en/ai/ \
/en/products/unitree-g1-humanoid-robot-basic/ /en/qa/0stSKfi1CnRnQQqIxN02N/ /en/wiki/unitree-g1/ \
/en/brands/unitree-robotics/ /en/categories/humanoid/ /robots.txt /sitemap.xml /llms.txt /llms-full.txt \
/feed.xml /og.png /manifest.json /icon.svg"

echo "=== nginx local check (Host: sslip.io) ==="
FAIL=0
for p in $PATHS; do
  code=$(curl -s -o /dev/null -w '%{http_code}' -H 'Host: 207-148-66-81.sslip.io' "http://127.0.0.1$p")
  [ "$code" = "200" ] || FAIL=$((FAIL+1))
  printf '%s  %s\n' "$code" "$p"
done
echo "--- failures: $FAIL ---"

echo ""
echo "=== content assertions ==="
HTML=$(curl -s -H 'Host: 207-148-66-81.sslip.io' http://127.0.0.1/en/products/unitree-g1-humanoid-robot-basic/)
echo "$HTML" | grep -o 'rel="canonical" href="[^"]*"' | head -1
echo "$HTML" | grep -o 'property="og:url" content="[^"]*"' | head -1
echo "$HTML" | grep -c 'application/ld+json' | sed 's/^/JSON-LD blocks: /'
echo "$HTML" | grep -o '"@type":"[A-Za-z]*"' | sort -u | tr '\n' ' '; echo

echo ""
echo "=== GEO assets ==="
for f in robots.txt sitemap.xml llms.txt llms-full.txt feed.xml; do
  printf '%-16s %s bytes\n' "$f" "$(curl -s -H 'Host: 207-148-66-81.sslip.io' http://127.0.0.1/$f | wc -c)"
done
echo "sitemap URLs: $(curl -s -H 'Host: 207-148-66-81.sslip.io' http://127.0.0.1/sitemap.xml | grep -c '<url>')"
echo "robots AI bots: $(curl -s -H 'Host: 207-148-66-81.sslip.io' http://127.0.0.1/robots.txt | grep -c 'User-agent: \(GPTBot\|ClaudeBot\|PerplexityBot\|Google-Extended\)')"

echo ""
echo "=== 4 languages ==="
for l in en zh ja ko; do
  T=$(curl -s -H 'Host: 207-148-66-81.sslip.io' http://127.0.0.1/$l/ | grep -o '<title>[^<]*' | head -1)
  printf '%s  %s\n' "$l" "$T"
done
