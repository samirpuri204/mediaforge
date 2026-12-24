#!/usr/bin/env bash
# Generates the 7 Nepali clips for mediaforge-mobile-ne-energetic.yaml with ElevenLabs (Kaanchi, eleven_v4).
# Needs ~611 characters of ElevenLabs quota. Run from anywhere.
set -euo pipefail
D="$(cd "$(dirname "$0")" && pwd)/audio-ne-energetic"
mkdir -p "$D"; cd "$D"
V=BTUIboFmihb87sfmikzP
gen(){ elevenlabs text-to-speech convert --voice-id "$V" --model-id eleven_v4 --output-format mp3_44100_128 --text "$2" -o "$1" -q; echo "$1 $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1")s"; }
gen seg1.mp3 "MediaForge — कुनै पनि social media बाट video download गर्न मिल्ने सजिलो र free tool।"
gen seg2.mp3 "Facebook, Instagram Reels, YouTube, TikTok — जुनसुकै platform को link paste गर्नुहोस्। MediaForge ले साँचो quality, size अनि format देखाउँछ।"
gen seg3.mp3 "यस्तै एउटा Reel हेर्नुहोस् — 1920p video, audio only, वा MP3। जे चाहिन्छ त्यही छान्नुहोस्, बाँकी काम FFmpeg ले गर्छ।"
gen seg4.mp3 "सत्र platform, एउटै ठाउँ। Signup छैन, watermark छैन, सित्तैं छ।"
gen seg5.mp3 "हरेक platform को छुट्टै guide छ — steps, limits अनि FAQ, ताकि paste गर्नु अघि नै थाहा होस्।"
gen seg6.mp3 "यो tool मैले, Samir Puri ले बनाएको हुँ।"
gen seg7.mp3 "mediaforge.bond — link paste गर्नुहोस्, format छान्नुहोस्, download गर्नुहोस्।"
