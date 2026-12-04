#!/bin/bash
set -e
cd /tmp/promo
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
BG=color=c=0x0b0e1a:s=1280x720:d=3.2:r=30
frames=(01-map 02-cinematic 03-gameplay 04-walk 05-operations 07-astro 08-learn 09-challenges)
caps=("20-mission campaign" "Story-driven missions" "Explore a 3D habitat" "" "Manage life support" "Astro-AI co-pilot" "Learn real space science" "Daily challenges and leaderboards")

inputs=(-f lavfi -i "$BG")
for fr in "${frames[@]}"; do inputs+=(-loop 1 -t 3.2 -i "$fr.png"); done
inputs+=(-f lavfi -i "$BG")
inputs+=(-i menu.wav)

# segment labels: 0=title, 1..8 frames, 9=end
fc=""
fc+="[0:v]drawtext=fontfile=$F:text='SPACE HACKERZ':fontcolor=white:fontsize=72:x=(w-text_w)/2:y=(h-text_h)/2-40,drawtext=fontfile=$F:text='A space colony survival adventure':fontcolor=0x9aa4ff:fontsize=30:x=(w-text_w)/2:y=(h-text_h)/2+40,format=yuv420p[v0];"
i=1
for idx in "${!frames[@]}"; do
  cap="${caps[$idx]}"
  if [ $((idx % 2)) -eq 0 ]; then z="1+0.09*on/96"; else z="1.09-0.09*on/96"; fi
  fc+="[$i:v]scale=2560:1440,zoompan=z='$z':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=1280x720:fps=30"
  if [ -n "$cap" ]; then
    fc+=",drawtext=fontfile=$F:text='$cap':fontcolor=white:fontsize=34:x=(w-text_w)/2:y=h-90:borderw=2:bordercolor=black@0.6"
  fi
  fc+=",format=yuv420p[v$i];"
  i=$((i+1))
done
fc+="[9:v]drawtext=fontfile=$F:text='SPACE HACKERZ':fontcolor=white:fontsize=64:x=(w-text_w)/2:y=(h-text_h)/2-36,drawtext=fontfile=$F:text='Build. Survive. Learn.':fontcolor=0x9aa4ff:fontsize=32:x=(w-text_w)/2:y=(h-text_h)/2+44,format=yuv420p[v9];"

# xfade chain, 10 segments of 3.2s, fade 0.7
prev="[v0]"; off=0
for k in $(seq 1 9); do
  off=$(awk -v k=$k "BEGIN{printf \"%.2f\", 2.5*k}")
  out="[x$k]"
  fc+="${prev}[v$k]xfade=transition=fade:duration=0.7:offset=$off$out;"
  prev="$out"
done
fc+="${prev}format=yuv420p[v];"
fc+="[10:a]afade=t=out:st=23:duration=2.5,aresample=44100[a]"

ffmpeg -y "${inputs[@]}" -filter_complex "$fc" -map "[v]" -map "[a]" -c:v libx264 -crf 23 -preset medium -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart promo.mp4 2>/tmp/ffmpeg-promo.log || { tail -30 /tmp/ffmpeg-promo.log; exit 1; }
