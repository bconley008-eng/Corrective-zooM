const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const slider = document.getElementById("slider");
const label = document.getElementById("label");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let zoom = 1.0;

// Camera access
navigator.mediaDevices.getUserMedia({
  video: { facingMode: "user" }
}).then(stream => {
  video.srcObject = stream;
});

// FaceMesh setup
const faceMesh = new FaceMesh({
  locateFile: f => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${f}`
});

faceMesh.setOptions({
  maxNumFaces: 1,
  refineLandmarks: false
});

slider.oninput = () => {
  zoom = parseFloat(slider.value);
  label.textContent = `Corrective Zoom: ${zoom.toFixed(2)}`;
};

faceMesh.onResults(results => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (!results.multiFaceLandmarks) {
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return;
  }

  const landmarks = results.multiFaceLandmarks[0];
  const nose = landmarks[1];

  const cx = nose.x * canvas.width;
  const cy = nose.y * canvas.height;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(zoom, zoom);
  ctx.translate(-cx, -cy);
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  ctx.restore();
});

// Start processing
const camera = new Camera(video, {
  onFrame: async () => {
    await faceMesh.send({ image: video });
  },
  width: canvas.width,
  height: canvas.height
});

camera.start();
