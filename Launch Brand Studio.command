#!/bin/zsh
cd "${0:A:h}"
export PATH="$HOME/.local/node/bin:$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:/Applications/ChatGPT.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS:$PATH"
url="http://127.0.0.1:${BRAND_STUDIO_PORT:-4187}"
if [[ "$(curl --noproxy '*' -fsS "$url/health" 2>/dev/null)" == "brand-studio-v1" ]]; then
 open "$url"; exit 0
fi
node server.mjs &
pid=$!
trap 'kill "$pid" 2>/dev/null' EXIT
for attempt in {1..30}; do
 if [[ "$(curl --noproxy '*' -fsS "$url/health" 2>/dev/null)" == "brand-studio-v1" ]]; then
  open "$url"; echo "Leave this window open while you work. Press Control-C to quit."; wait "$pid"; exit
 fi
 sleep .2
done
echo "Studio did not start. Check that Node 22+ is installed and the port is free."
exit 1
