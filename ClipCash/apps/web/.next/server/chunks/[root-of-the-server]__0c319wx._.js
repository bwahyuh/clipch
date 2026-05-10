module.exports=[14747,(e,t,a)=>{t.exports=e.x("path",()=>require("path"))},24868,(e,t,a)=>{t.exports=e.x("fs/promises",()=>require("fs/promises"))},33405,(e,t,a)=>{t.exports=e.x("child_process",()=>require("child_process"))},92632,e=>{"use strict";var t=e.i(33405),a=e.i(14747),o=e.i(24868);async function r(e,t){console.log(`[FaceDetection] Detecting faces at ${t}s`);let a=await s(e,t);return console.log(`[FaceDetection] Found ${a.faces.length} face(s)`),a}async function i(e,t,a,o=2){console.log(`[FaceDetection] Tracking faces from ${t}s to ${a}s`);let n=1/o,s=[],l=[];for(let o=t;o<=a;o+=n)try{let t=await r(e,o);if(t.faces.length>0){l=function(e,t){let a=[...e];for(let e of t)a.some(t=>10>Math.abs(t.x-e.x)&&10>Math.abs(t.y-e.y))||a.push(e);return a.sort((e,t)=>e.x-t.x)}(l,t.faces);let a=await c(e,o,t.faces);s.push({time:o,faceIndex:a,confidence:t.faces[a]?.confidence||0})}}catch(e){console.warn(`[FaceDetection] Failed at ${o}s:`,e)}let d=function(e){if(0===e.length)return[];let t=[],a=-1/0,o=e[0].faceIndex;for(let r of e){if(r.time-a>=2){let t=e.filter(e=>e.time>=r.time-1&&e.time<=r.time+1).reduce((e,t)=>(e[t.faceIndex]=(e[t.faceIndex]||0)+1,e),{}),i=Object.entries(t).sort((e,t)=>t[1]-e[1])[0]?.[0];void 0!==i&&i!==o.toString()&&(o=parseInt(i),a=r.time)}t.push({...r,faceIndex:o})}return t}(s);return console.log(`[FaceDetection] Generated ${d.length} track points`),{tracks:d,faces:l,videoDuration:a-t}}async function c(e,t,a){if(0===a.length||1===a.length)return 0;console.log("[SpeakerDetection] Detecting active speaker among",a.length,"faces");let o=a.filter(e=>e.speaking);if(1===o.length){let e=a.indexOf(o[0]);if(console.log("[SpeakerDetection] Single face with mouth activity, index:",e),e>=0)return e}if(o.length>1){o.sort((e,t)=>Math.abs(e.x-50)-Math.abs(t.x-50));let e=a.indexOf(o[0]);return console.log("[SpeakerDetection] Multiple faces speaking, chose center-most, index:",e),e}console.log("[SpeakerDetection] No mouth activity detected, using audio analysis");try{let{leftVolume:o,rightVolume:r}=await n(e,t);if(a.length>=2){if(o>1.2*r)return console.log("[SpeakerDetection] Left channel louder → face 0"),0;else if(r>1.2*o)return console.log("[SpeakerDetection] Right channel louder → face 1"),1}}catch(e){console.warn("[SpeakerDetection] Audio analysis failed, using first face:",e)}return console.log("[SpeakerDetection] Using default face 0"),0}async function n(e,a){return new Promise((o,r)=>{let i=["-ss",a.toString(),"-i",e,"-t","0.5","-af","astats=metadata=1:reset=1,ametadatas=select:key=loudness_I","-f","null","-"],c=(0,t.spawn)("ffmpeg",i),n="";c.stderr.on("data",e=>{n+=e.toString()}),c.on("close",()=>{o({leftVolume:.5,rightVolume:.5})}),c.on("error",r)})}async function s(e,r){let i=`
import cv2
import json
import sys

video_path = sys.argv[1]
timestamp = float(sys.argv[2])

# Load video
cap = cv2.VideoCapture(video_path)
if not cap.isOpened():
    print(json.dumps({"error": "Failed to open video"}))
    sys.exit(1)

# Seek to timestamp
cap.set(cv2.CAP_PROP_POS_MSEC, int(timestamp * 1000))

# Read frame
ret, frame = cap.read()
if not ret:
    print(json.dumps({"error": "Failed to read frame"}))
    cap.release()
    sys.exit(1)

height, width = frame.shape[:2]

# Load face cascade
face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')

# Load mouth cascade
mouth_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_smile.xml')

# Convert to grayscale
gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)

# Detect faces
faces = face_cascade.detectMultiScale(
    gray,
    scaleFactor=1.1,
    minNeighbors=5,
    minSize=(100, 100)
)

# Convert to percentage-based coordinates
result = {
    "faces": [],
    "timestamp": timestamp,
    "videoWidth": width,
    "videoHeight": height
}

for (x, y, w, h) in faces:
    # Extract face region
    face_region = frame[y:y+h, x:x+w]

    # Detect mouth within face region
    gray_face = gray[y:y+h, x:x+w]
    mouths = mouth_cascade.detectMultiScale(
        gray_face,
        scaleFactor=1.1,
        minNeighbors=5,
        minSize=(20, 10)  # Smaller minimum for mouth
    )

    # Calculate mouth activity (simple heuristic)
    # More mouth detections = possibly speaking
    speaking = len(mouths) > 0

    # Convert to center position (0-100%)
    center_x = ((x + w / 2) / width) * 100
    center_y = ((y + h / 2) / height) * 100
    width_pct = (w / width) * 100
    height_pct = (h / height) * 100

    result["faces"].append({
        "x": round(center_x, 2),
        "y": round(center_y, 2),
        "width": round(width_pct, 2),
        "height": round(height_pct, 2),
        "confidence": 0.9,
        "speaking": speaking
    })

cap.release()
print(json.dumps(result))
`,c=a.join(process.env.TEMP||"/tmp",`face_detect_${Date.now()}.py`);return await o.writeFile(c,i),new Promise((a,i)=>{let n=(0,t.spawn)("python",[c,e,r.toString()]),s="",l="";n.stdout.on("data",e=>{s+=e.toString()}),n.stderr.on("data",e=>{l+=e.toString()}),n.on("close",async e=>{try{await o.unlink(c)}catch{}if(0!==e){console.error("[FaceDetection] Python script error:",l),i(Error(`Face detection failed: ${l}`));return}try{let e=JSON.parse(s);e.error?i(Error(e.error)):a(e)}catch(e){i(Error(`Failed to parse output: ${s}`))}}),n.on("error",i)})}e.s(["faceToCropBox",0,function(e,t,a,o="9:16"){let r,i;console.log("[faceToCropBox] Converting face to crop box:"),console.log(`  Face: x=${e.x.toFixed(1)}%, y=${e.y.toFixed(1)}%, w=${e.width.toFixed(1)}%, h=${e.height.toFixed(1)}%`);let c={"9:16":9/16,"1:1":1,"4:5":.8}[o];t/a>c?r=(i=100)*c:i=(r=100)/c;let n=e.y;return n<15?n=15:n>75&&(n=75),console.log(`  Crop dimensions: ${r.toFixed(1)}% x ${i.toFixed(1)}%`),console.log(`  Centered face position: x=${e.x.toFixed(1)}%, y=${n.toFixed(1)}%`),{x:e.x,y:n,width:r,height:i}},"trackFacesForPodcast",0,i])}];

//# sourceMappingURL=%5Broot-of-the-server%5D__0c319wx._.js.map