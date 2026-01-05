const recordBtn = document.getElementById("recordBtn");
const textArea = document.getElementById("text");
const copyBtn = document.getElementById("copyBtn");
const clearBtn = document.getElementById("clearBtn");

// 🔐 ADD YOUR DEEPGRAM API KEY HERE
const DEEPGRAM_API_KEY = "YOUR_API_KEY_HERE";

let mediaRecorder;
let audioChunks = [];
let isRecording = false;

recordBtn.addEventListener("click", async () => {
  if (!isRecording) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder = new MediaRecorder(stream);
      audioChunks = [];

      mediaRecorder.ondataavailable = (e) => {
        audioChunks.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunks, { type: "audio/webm" });
        textArea.value = "Transcribing... ⏳";

        await sendToDeepgram(audioBlob);
      };

      mediaRecorder.start();
      isRecording = true;
      recordBtn.textContent = "⏹ Stop Recording";
    } catch (err) {
      alert("Microphone permission denied");
    }
  } else {
    mediaRecorder.stop();
    isRecording = false;
    recordBtn.textContent = "🎙 Start Recording";
  }
});

// 🔊 Send audio to Deepgram
async function sendToDeepgram(audioBlob) {
  try {
    const response = await fetch(
      "https://api.deepgram.com/v1/listen?model=nova-2&language=en",
      {
        method: "POST",
        headers: {
          "Authorization": `Token ${DEEPGRAM_API_KEY}`,
          "Content-Type": "audio/webm"
        },
        body: audioBlob
      }
    );

    const data = await response.json();

    const transcript =
      data.results?.channels[0]?.alternatives[0]?.transcript;

    textArea.value = transcript || "No speech detected ❌";
  } catch (error) {
    textArea.value = "Error transcribing audio";
    console.error(error);
  }
}

// 📋 Copy
copyBtn.addEventListener("click", () => {
  if (!textArea.value) return alert("Nothing to copy");
  navigator.clipboard.writeText(textArea.value);
  alert("Copied!");
});

// 🧹 Clear
clearBtn.addEventListener("click", () => {
  textArea.value = "";
});
