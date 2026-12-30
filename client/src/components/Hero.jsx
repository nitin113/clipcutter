import { useState, useRef } from 'react'
import axios from 'axios'

function Hero() {

  // Selected video ka naam store karenge
  const [videoName, setVideoName] = useState("")

  // Video ka preview URL store karenge
  const [videoURL, setVideoURL] = useState("")
  // Video upload ka status store karenge
const [uploadStatus, setUploadStatus] = useState("")
// Backend par uploaded video ka filename store karenge
const [uploadedFilename, setUploadedFilename] = useState("")
// Created clip ka filename store karenge
// User ki created clips ki list store karenge
const [createdClips, setCreatedClips] = useState([])

// User ne kaunsi clip select ki hai
const [selectedClip, setSelectedClip] = useState("")

  // Video trimming ke liye Start aur End Time
  const [startTime, setStartTime] = useState(0)
  const [endTime, setEndTime] = useState(0)

  // Video player ko access karne ke liye useRef
  const videoRef = useRef(null)
  // Selected video ko backend par upload karenge
const uploadVideo = async (file) => {

  try {
    // Upload status update karna
    setUploadStatus("Uploading video...")

    // FormData object create karna
    const formData = new FormData()

    // Video file ko video naam se add karna
    formData.append("video", file)

    // Local Storage se JWT token lena
    const token = localStorage.getItem("token")

    // Backend API ko video send karna
    const response = await axios.post(
      "http://localhost:5000/api/videos/upload",
      formData,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    // Upload successful hone par
    setUploadStatus("Video uploaded successfully! ✅")
    // Backend se mila unique filename save karna
setUploadedFilename(response.data.video.filename)

    console.log("Upload Response:", response.data)

  } catch (error) {

    // Upload fail hone par
    console.log("Upload Error:", error)

    setUploadStatus(
      error.response?.data?.message || "Video upload failed!"
    )
  }
}

  // Current video position ko Start Time set karenge
  const setStart = () => {
    if (!videoRef.current) {
      alert("Please upload a video first!")
      return
    }

    const currentTime = Math.floor(videoRef.current.currentTime)
    setStartTime(currentTime)
  }

  // Current video position ko End Time set karenge
  const setEnd = () => {
    if (!videoRef.current) {
      alert("Please upload a video first!")
      return
    }

    const currentTime = Math.floor(videoRef.current.currentTime)
    setEndTime(currentTime)
  }

  // Start aur End Time se clip duration calculate karna
  const clipDuration = Math.max(0, endTime - startTime)

  // Create Clip button ka function
  // ======================================
// CREATE VIDEO CLIP USING FFMPEG
// ======================================

const handleCreateClip = async () => {

  // Check karo video upload hui hai ya nahi
  if (!uploadedFilename) {
    alert("Please upload a video first!")
    return
  }

  // Check karo Start aur End Time valid hain ya nahi
  if (endTime <= startTime || startTime < 0) {
    alert("Please enter valid Start and End Time!")
    return
  }

  try {

    // Local Storage se JWT token lena
    const token = localStorage.getItem("token")

    // Processing status show karna
    setUploadStatus("Creating your clip... Please wait 🎬")

    // Backend trimming API ko request bhejna
    const response = await axios.post(
      "http://localhost:5000/api/videos/trim",
      {
        filename: uploadedFilename,
        startTime: startTime,
        endTime: endTime
      },
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    // Success message
    setUploadStatus("Your clip has been created successfully! ✅")
  // Nayi clip ko list mein add karna
setCreatedClips((previousClips) => [
  ...previousClips,
  response.data.clip
])

// Nayi created clip ko automatically select karna
setSelectedClip(response.data.clip.filename)

    // Generated clip details console mein show karna
    console.log("Generated Clip:", response.data)

    alert("Your video clip has been created successfully!")

  } catch (error) {

    // Error handle karna
    console.log("Clip Creation Error:", error)

    setUploadStatus(
      error.response?.data?.message || "Clip creation failed!"
    )

  }
}
// ======================================
// DOWNLOAD CREATED VIDEO CLIP
// ======================================

const handleDownloadClip = async () => {
  try {
    const token = localStorage.getItem("token")

    // Backend se clip download karna
    const response = await axios.get(
      `http://localhost:5000/api/videos/download/${selectedClip}`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        },
        responseType: "blob"
      }
    )

    // Download ke liye temporary URL banana
    const url = window.URL.createObjectURL(
      new Blob([response.data])
    )

    // Download link create karna
    const link = document.createElement("a")
    link.href = url
    link.download = selectedClip

    // Download start karna
    document.body.appendChild(link)
    link.click()

    // Temporary resources clean karna
    link.remove()
    window.URL.revokeObjectURL(url)

  } catch (error) {
    console.log("Download Error:", error)
    alert("Video download failed!")
  }
}

  return (
    <section className="flex flex-col items-center text-center py-20 px-6 text-white">

      {/* Main Heading */}
      <h1 className="text-5xl font-bold mb-6">
        Turn Long Videos Into
        <span className="text-purple-500"> Short Clips</span>
      </h1>

      {/* Description */}
      <p className="text-gray-400 text-lg max-w-2xl mb-10">
        Create engaging short videos from your favourite content
        with ClipCutter.
      </p>

      {/* Video Upload Box */}
      <div className="border-2 border-dashed border-purple-500 rounded-2xl p-12 w-full max-w-3xl bg-gray-900">

        <h2 className="text-2xl font-semibold mb-4">
          Upload Your Video
        </h2>

        <p className="text-gray-400 mb-6">
          Select a video from your computer
        </p>

        {/* Video File Input */}
        <input
          type="file"
          accept="video/*"
          className="block w-full text-sm text-gray-300"
          onChange={(event) => {

  // Selected video file lena
  const file = event.target.files[0]

  if (file) {

    // Video ka naam show karna
    setVideoName(file.name)
    // Purani uploaded video ka filename reset karna
setUploadedFilename("")

    // Video ka preview URL banana
    const url = URL.createObjectURL(file)

    setVideoURL(url)

    // Trimming time reset karna
    setStartTime(0)
    setEndTime(0)

    // Backend par video upload karna
    uploadVideo(file)
  }
}}
          
        />

        {/* Selected Video Name */}
        {videoName && (
          <p className="text-green-400 mt-4">
            Selected: {videoName}
          </p>
        )}
        {/* Video Upload Status */}
{uploadStatus && (
  <p className="text-green-400 mt-3">
    {uploadStatus}
  </p>
)}

        {/* Video Preview */}
        {videoURL && (
          <div className="mt-6 w-full">

            <video
              ref={videoRef}
              src={videoURL}
              controls
              className="w-full max-w-xl mx-auto rounded-xl"
            />

            {/* Video Trimming Section */}
            <div className="mt-8 w-full">

              <h2 className="text-2xl font-bold mb-8">
                Trim Your Video ✂️
              </h2>

              {/* Start Time and End Time Columns */}
              <div className="grid grid-cols-2 gap-6 max-w-md mx-auto">

                {/* Start Time Column */}
                <div className="flex flex-col items-center gap-4">

                  <label className="text-gray-300">
                    Start Time (Seconds)
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={startTime}
                    onChange={(event) =>
                      setStartTime(Number(event.target.value))
                    }
                    className="w-full p-3 rounded-lg bg-gray-800 border border-purple-500 text-white"
                  />

                  {/* Set Start Time Button */}
                  <button
                    onClick={setStart}
                    className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition"
                  >
                    Set Start Time
                  </button>

                </div>

                {/* End Time Column */}
                <div className="flex flex-col items-center gap-4">

                  <label className="text-gray-300">
                    End Time (Seconds)
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={endTime}
                    onChange={(event) =>
                      setEndTime(Number(event.target.value))
                    }
                    className="w-full p-3 rounded-lg bg-gray-800 border border-purple-500 text-white"
                  />

                  {/* Set End Time Button */}
                  <button
                    onClick={setEnd}
                    className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition"
                  >
                    Set End Time
                  </button>

                </div>

              </div>

              {/* Clip Duration and Create Clip */}
              <div className="flex flex-col items-center gap-5 mt-10">

                {/* Clip Duration */}
                <p className="text-gray-300 text-lg text-center">
                  Clip Duration:{" "}
                  <span className="text-green-400 font-bold">
                    {clipDuration} seconds
                  </span>
                </p>

                {/* Create Clip Button */}
                <button
                  onClick={handleCreateClip}
                  className="px-10 py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-lg transition"
                >
                  Create Clip
                </button>
                {/* ================================== */}
{/* CREATED CLIPS LIST */}
{/* ================================== */}

{createdClips.length > 0 && (

  <div className="mt-6 w-full max-w-md mx-auto bg-gray-900 p-5 rounded-xl border border-gray-700">

    <h2 className="text-xl font-bold text-white mb-4">
      Your Created Clips 🎬
    </h2>

    {createdClips.map((clip, index) => (

      <div
        key={clip.filename}
        className="flex items-center justify-between gap-3 p-3 mb-3 bg-gray-800 rounded-lg"
      >

        <label className="flex items-center gap-3 text-white cursor-pointer">

          <input
            type="radio"
            name="selectedClip"
            value={clip.filename}
            checked={selectedClip === clip.filename}
            onChange={() => setSelectedClip(clip.filename)}
          />

          <span>
            Clip {index + 1}
          </span>

        </label>

        <span className="text-sm text-gray-400">
          {clip.duration} sec
        </span>

      </div>

    ))}

    <button
      onClick={handleDownloadClip}
      disabled={!selectedClip}
      className="w-full mt-2 px-5 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white font-semibold rounded-lg"
    >
      Download Selected Clip ⬇️
    </button>

  </div>

)}
  

              </div>

            </div>

          </div>
        )}

      </div>

    </section>
  )
}

export default Hero